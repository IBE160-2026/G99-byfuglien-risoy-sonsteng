/**
 * The form «Ny aktivitet» (Story 1.5 and 1.6), with the rows of the I/O matrices. The
 * harness stands in for App: it owns the plan and the chosen year, opens the
 * modal and shows the message. App.test.tsx covers the real connection.
 */
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { StrictMode, useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LagretMelding } from '../../client/src/aktivitet/LagretMelding';
import { NyAktivitetModal } from '../../client/src/aktivitet/NyAktivitetModal';
import type { Aktivitet, AktivitetInput } from '../../shared/api';
import { KLIENT_FRIST_MS } from '../../shared/grenser';
import {
  aktivitet,
  avbrytUbesvarteKall,
  innsendt,
  jsonSvar,
  kallMed,
  stubFetch,
  tekstSvar,
  utenSvar,
  utsatt,
  type FetchMock,
} from './fakeApi';

const TEKST = {
  mislyktes: 'Lagringsforsøket mislyktes. Prøv igjen.',
  lagrer: 'Lagrer … «Avbryt» og «Lagre» er utilgjengelige til appen har svart.',
  usikker: 'Aktiviteten kan være lagret. Kontroller planen før du prøver igjen.',
  sperret: 'Lagre er utilgjengelig til planen er hentet på nytt.',
  henter: 'Henter planen …',
  ikkeFunnet:
    'Aktiviteten finnes ikke i planen nå. Kontroller planen før du lagrer på nytt: et kall uten svar kan bli lagret senere.',
  uavklart: 'Det kan ikke avgjøres om aktiviteten ble lagret. Kontroller årshjulet før du eventuelt lagrer på nytt.',
  hentingFeilet: 'Fikk ikke hentet planen. Kontroller at appen kjører, og velg «Hent planen på nytt».',
  mislyktesEtterUkjent:
    'Det siste lagringsforsøket mislyktes. Et tidligere forsøk kan likevel være lagret. Kontroller planen før du prøver igjen.',
  feltsperre: 'Feltene kan ikke endres før lagringen er avklart.',
};

const gammel = aktivitet(1, { tittel: 'Månedsmøte', kategori: 'M' });

let fetchMock: FetchMock;

beforeEach(() => {
  fetchMock = stubFetch();
});

afterEach(async () => {
  cleanup();
  vi.useRealTimers();
  await avbrytUbesvarteKall();
  vi.unstubAllGlobals();
});

function spioner() {
  return { onPlanEndret: vi.fn(), onLagret: vi.fn(), onLukk: vi.fn(), onApneManed: vi.fn(), startHenting: vi.fn() };
}

interface ProveProps {
  plan: Aktivitet[] | null;
  spion: ReturnType<typeof spioner>;
}

function Prove({ plan, spion }: ProveProps) {
  const [aktiviteter, setAktiviteter] = useState(plan);
  const [apen, setApen] = useState(false);
  const [lagret, setLagret] = useState<Aktivitet | null>(null);
  const [ar, setAr] = useState(2026);
  const oppdater = (liste: Aktivitet[]) => {
    setAktiviteter(liste);
    spion.onPlanEndret(liste);
  };
  return (
    <>
      <button type="button" onClick={() => setApen(true)}>
        Ny aktivitet
      </button>
      <LagretMelding
        aktivitet={lagret}
        vist={{ ar }}
        onApneManed={(ny) => {
          setAr(ny.ar);
          spion.onApneManed(ny);
        }}
        onLukk={() => setLagret(null)}
      />
      {apen && (
        <NyAktivitetModal
          idag="2026-12-02"
          aktiviteter={aktiviteter}
          onPlanEndret={oppdater}
          startHenting={() => {
            spion.startHenting(fetchMock.mock.calls.length);
            return oppdater;
          }}
          onLagret={(ny) => {
            setApen(false);
            setLagret(ny);
            spion.onLagret(ny);
          }}
          onLukk={() => {
            setApen(false);
            spion.onLukk();
          }}
        />
      )}
    </>
  );
}

function apne(plan: Aktivitet[] | null = [gammel], { streng = false } = {}) {
  const spion = spioner();
  const prove = <Prove plan={plan} spion={spion} />;
  const resultat = render(streng ? <StrictMode>{prove}</StrictMode> : prove);
  const utloser = screen.getByRole('button', { name: 'Ny aktivitet' });
  utloser.focus();
  fireEvent.click(utloser);
  return { ...resultat, spion, utloser };
}

const dialog = () => screen.getByRole('dialog', { name: 'Ny aktivitet' });
const lukket = () => screen.queryByRole('dialog') === null;
const tekstfelt = (navn: string) => screen.getByRole<HTMLInputElement>('textbox', { name: navn });
const tittel = () => tekstfelt('Tittel (obligatorisk)');
const startdato = () => tekstfelt('Startdato (obligatorisk)');
const sluttdato = () => tekstfelt('Sluttdato (obligatorisk)');
const kategori = () => screen.getByRole<HTMLSelectElement>('combobox', { name: 'Kategori (obligatorisk)' });
const ansvar = () => tekstfelt('Ansvarsområde (obligatorisk)');
const merknader = () => tekstfelt('Merknader (valgfritt)');
const lagre = () => screen.getByRole('button', { name: 'Lagre' });
const avbryt = () => screen.getByRole('button', { name: 'Avbryt' });
const hentKnapp = () => screen.queryByRole('button', { name: 'Hent planen på nytt' });
const skjema = () => dialog().querySelector('form')!;
const stripe = () => document.querySelector('.meldingsstripe__innhold')?.textContent ?? null;
const esc = () => fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' });
const bekreftelsen = () => screen.queryByRole('dialog', { name: 'Forkaste endringene?' });
const fortsett = () => screen.getByRole('button', { name: 'Fortsett redigeringen' });
const forkast = () => fireEvent.click(screen.getByRole('button', { name: 'Forkast endringene' }));

function skriv(felt: HTMLElement, verdi: string) {
  fireEvent.change(felt, { target: { value: verdi } });
}

function fyll(endring: Partial<AktivitetInput> = {}) {
  const verdier = { ...innsendt, startdato: '24.03.2026', sluttdato: '25.03.2026', ...endring };
  skriv(tittel(), verdier.tittel);
  skriv(startdato(), verdier.startdato);
  skriv(sluttdato(), verdier.sluttdato);
  skriv(kategori(), verdier.kategori);
  skriv(ansvar(), verdier.ansvarsomrade);
  skriv(merknader(), verdier.merknader);
}

function verdier() {
  return [tittel(), startdato(), sluttdato(), kategori(), ansvar(), merknader()].map((f) => f.value);
}

const UTFYLT = ['Skyteøvelse', '24.03.2026', '25.03.2026', 'Ø', '2. lag', ''];

const sendtKropp = (nr = 0) => JSON.parse(String(kallMed(fetchMock, 'POST')[nr]![1]?.body)) as unknown;

function fyllOgLagre(endring: Partial<AktivitetInput> = {}) {
  fyll(endring);
  lagre().focus();
  fireEvent.click(lagre());
}

/** The server echoes what was sent, as an activity with an id. */
function svarLagret() {
  fetchMock.mockImplementationOnce(async (_url, init) =>
    jsonSvar(201, { id: aktivitet(9).id, ...(JSON.parse(String(init?.body)) as AktivitetInput) }),
  );
}

/** Lets released promises and the following rendering finish under fake timers. */
const gaFrem = (ms = 0) => act(() => vi.advanceTimersByTimeAsync(ms));

/** The focused message at the top of the modal. */
function toppmelding() {
  const element = dialog().querySelector<HTMLElement>('.ny-aktivitet__melding');
  return element ? [...element.children].map((barn) => barn.textContent) : [];
}

const iToppmeldingen = () => document.activeElement?.classList.contains('ny-aktivitet__melding') === true;

/** The frame of the top message: solid for a confirmed failure, dashed when the outcome is uncertain. */
const ramme = () =>
  [...dialog().querySelector('.ny-aktivitet__melding')!.classList].filter((navn) => navn.startsWith('ny-aktivitet__melding--'));
const FEILRAMME = ['ny-aktivitet__melding--feil'];
const USIKKER_RAMME = ['ny-aktivitet__melding--usikker'];

/** The reason an unavailable control points to, which must be visible text in a status region. */
function arsakFor(knapp: HTMLElement) {
  expect(knapp.getAttribute('aria-disabled')).toBe('true');
  expect(knapp.hasAttribute('disabled')).toBe(false);
  const arsak = document.getElementById(knapp.getAttribute('aria-describedby') ?? '');
  expect(arsak?.closest('[role="status"]')).toBeTruthy();
  expect(arsak?.closest('[hidden], [aria-hidden="true"]')).toBeNull();
  return arsak?.textContent;
}

function erTilgjengelig(knapp: HTMLElement) {
  expect(knapp.getAttribute('aria-disabled')).toBeNull();
  expect(knapp.getAttribute('aria-describedby')).toBeNull();
}

describe('F4 «Ny aktivitet»', () => {
  it('har de seks feltene i rekkefølge, tomme, med «Lagre» og «Avbryt» nederst og fokus i «Tittel»', () => {
    apne();
    expect([...dialog().querySelectorAll('label')].map((l) => l.textContent)).toEqual([
      'Tittel (obligatorisk)',
      'Startdato (obligatorisk)',
      'Sluttdato (obligatorisk)',
      'Kategori (obligatorisk)',
      'Ansvarsområde (obligatorisk)',
      'Merknader (valgfritt)',
    ]);
    expect(verdier()).toEqual(['', '', '', '', '', '']);
    expect(within(kategori()).getAllByRole('option')).toHaveLength(10);
    expect(lagre().classList.contains('button--primary')).toBe(true);
    expect(avbryt().classList.contains('button--secondary')).toBe(true);
    expect(dialog().querySelectorAll('.button--primary')).toHaveLength(1);
    expect(merknader().compareDocumentPosition(lagre()) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    erTilgjengelig(lagre());
    erTilgjengelig(avbryt());
    expect(hentKnapp()).toBeNull();
    expect(toppmelding()).toEqual([]);
    expect(document.activeElement).toBe(tittel());
  });

  it('har fokus i «Tittel» og lagrer også under StrictMode', async () => {
    const { spion } = apne([gammel], { streng: true });
    expect(document.activeElement).toBe(tittel());
    svarLagret();
    fyllOgLagre();
    await waitFor(() => expect(spion.onLagret).toHaveBeenCalledTimes(1));
    expect(lukket()).toBe(true);
  });

  it('åpner datovelgeren på inneværende måned og setter inn valgt dato', () => {
    apne();
    fireEvent.click(screen.getByRole('button', { name: 'Åpne datovelger for sluttdato' }));
    expect(screen.getByText('Desember 2026')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: '4. desember 2026' }));
    expect(sluttdato().value).toBe('04.12.2026');
    expect(startdato().value).toBe('');
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('tolking og validering før kallet', () => {
  it.each([
    ['24.03.2026', '2026-03-24'],
    ['29.02.2028', '2028-02-29'],
    [' 24.03.2026 ', '2026-03-24'],
  ])('«%s» sendes som %s', async (tekst, dato) => {
    const { spion } = apne();
    svarLagret();
    fyllOgLagre({ startdato: tekst, sluttdato: tekst });
    await waitFor(() => expect(spion.onLagret).toHaveBeenCalled());
    expect(sendtKropp()).toEqual({ ...innsendt, startdato: dato, sluttdato: dato });
  });

  it.each(['30.02.2026', '1.3.2026', '24.3.2026', '2026-03-14'])('«%s» gir «Ugyldig» under feltet og ingen kall', (tekst) => {
    apne();
    fyllOgLagre({ startdato: tekst });
    const melding = screen.getByText('! Ugyldig startdato – angi en gyldig dato (dd.mm.åååå).');
    expect(startdato().getAttribute('aria-describedby')).toBe(melding.id);
    expect(sluttdato().getAttribute('aria-invalid')).toBeNull();
    expect(startdato().value).toBe(tekst);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('tom dato gir «Mangler» og ingen kall', () => {
    apne();
    fyllOgLagre({ startdato: '', sluttdato: '' });
    expect(screen.getByText('! Manglende startdato – fyll inn dato.')).toBeTruthy();
    expect(screen.getByText('! Manglende sluttdato – fyll inn dato.')).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('et tomt skjema gir melding under alle obligatoriske felt', () => {
    apne();
    fireEvent.click(lagre());
    expect(screen.getAllByText(/^! (Manglende|Ugyldig)/)).toHaveLength(5);
    expect(merknader().getAttribute('aria-invalid')).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('vellykket lagring', () => {
  it('lagrer med ett POST, lukker, melder fra og oppdaterer planen uten ny henting', async () => {
    const { spion, utloser } = apne();
    svarLagret();
    fyllOgLagre();
    await waitFor(() => expect(lukket()).toBe(true));
    const ny = aktivitet(9);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0]![0]).toBe('/api/activities');
    expect(sendtKropp()).toEqual(innsendt);
    expect(spion.onPlanEndret).toHaveBeenCalledExactlyOnceWith([gammel, ny]);
    expect(spion.onLagret).toHaveBeenCalledExactlyOnceWith(ny);
    expect(spion.onLukk).not.toHaveBeenCalled();
    expect(stripe()).toBe('Aktiviteten «Skyteøvelse» er lagret (24.03.2026–25.03.2026).');
    expect(document.activeElement).toBe(utloser);
  });

  it('éndag gir én dato i meldingen', async () => {
    apne();
    svarLagret();
    fyllOgLagre({ tittel: 'Skytedag', sluttdato: '24.03.2026' });
    await waitFor(() => expect(stripe()).toBe('Aktiviteten «Skytedag» er lagret (24.03.2026).'));
  });

  it('annet år: meldingen sier at den ikke vises, og lenken går til startmåneden', async () => {
    const { spion } = apne();
    svarLagret();
    fyllOgLagre({ tittel: 'Vinterøvelse 2027', startdato: '12.01.2027', sluttdato: '15.01.2027' });
    await waitFor(() => expect(stripe()).toContain('(12.01.2027–15.01.2027). Den vises ikke i 2026.'));
    fireEvent.click(screen.getByRole('button', { name: 'Gå til januar 2027 →' }));
    expect(spion.onApneManed).toHaveBeenCalledWith({ ar: 2027, maned: 1 });
    expect(screen.queryByRole('button', { name: /Gå til/ })).toBeNull();
  });

  it('en aktivitet som berører valgt år, gir ingen lenke', async () => {
    apne();
    svarLagret();
    fyllOgLagre({ startdato: '30.12.2026', sluttdato: '02.01.2027' });
    await waitFor(() => expect(stripe()).toBe('Aktiviteten «Skyteøvelse» er lagret (30.12.2026–02.01.2027).'));
    expect(screen.queryByRole('button', { name: /Gå til/ })).toBeNull();
  });

  it('merknader med tomme linjer sendes uendret', async () => {
    const { spion } = apne();
    svarLagret();
    const tekst = 'Avsnitt 1\n\n\nAvsnitt 2\n\n';
    fyllOgLagre({ merknader: tekst });
    await waitFor(() => expect(spion.onLagret).toHaveBeenCalled());
    expect((sendtKropp() as AktivitetInput).merknader).toBe(tekst);
  });

  it('henter planen før den gis videre når den var ukjent', async () => {
    const { spion } = apne(null);
    svarLagret();
    const henting = utsatt();
    fetchMock.mockReturnValueOnce(henting.lofte);
    fyllOgLagre();
    await waitFor(() => expect(lukket()).toBe(true));
    expect(stripe()).toContain('er lagret');
    expect(spion.onPlanEndret).not.toHaveBeenCalled();
    await act(async () => henting.svar(jsonSvar(200, { aktiviteter: [gammel, aktivitet(9)] })));
    await waitFor(() => expect(spion.onPlanEndret).toHaveBeenCalledExactlyOnceWith([gammel, aktivitet(9)]));
    expect(kallMed(fetchMock, 'GET')).toHaveLength(1);
    // Marked after the POST, before the GET.
    expect(spion.startHenting).toHaveBeenCalledExactlyOnceWith(1);
  });

  it.each([
    ['før de andre', [aktivitet(9), gammel]],
    ['etter de andre', [gammel, aktivitet(9)]],
  ])('legger ikke aktiviteten inn to ganger når planen alt har dens id (%s)', async (_navn, medNy) => {
    const spion = spioner();
    const prove = (plan: Aktivitet[]) => (
      <NyAktivitetModal
        idag="2026-12-02"
        aktiviteter={plan}
        onPlanEndret={spion.onPlanEndret}
        startHenting={() => spion.onPlanEndret}
        onLagret={spion.onLagret}
        onLukk={spion.onLukk}
      />
    );
    const { rerender } = render(prove([gammel]));
    const skriving = utsatt();
    fetchMock.mockReturnValueOnce(skriving.lofte);
    fyllOgLagre();
    // A fetch brings the activity before the write call is answered.
    rerender(prove(medNy));
    await act(async () => skriving.svar(jsonSvar(201, aktivitet(9))));
    await waitFor(() => expect(spion.onLagret).toHaveBeenCalledExactlyOnceWith(aktivitet(9)));
    // Still reported as a change, so an older fetch cannot replace the plan.
    expect(spion.onPlanEndret).toHaveBeenCalledExactlyOnceWith(medNy);
  });

  it('ren tekst: skripttekst sendes uendret og vises som tekst i felt og stripe', async () => {
    const skript = '<script>alert(1)</script>';
    const { spion } = apne();
    const ventende = utsatt();
    fetchMock.mockReturnValueOnce(ventende.lofte);
    fyllOgLagre({ tittel: skript, ansvarsomrade: skript, merknader: skript });
    expect([tittel().value, ansvar().value, merknader().value]).toEqual([skript, skript, skript]);
    expect(sendtKropp()).toEqual({ ...innsendt, tittel: skript, ansvarsomrade: skript, merknader: skript });
    await act(async () => ventende.svar(jsonSvar(201, aktivitet(9, { tittel: skript, ansvarsomrade: skript, merknader: skript }))));
    await waitFor(() => expect(spion.onLagret).toHaveBeenCalled());
    expect(stripe()).toBe(`Aktiviteten «${skript}» er lagret (24.03.2026–25.03.2026).`);
    expect(document.querySelector('script')).toBeNull();
  });
});

describe('valideringsfeil fra serveren', () => {
  it('beholder verdiene og viser årsaken under hvert felt', async () => {
    const { spion } = apne();
    fetchMock.mockResolvedValueOnce(
      jsonSvar(400, {
        code: 'VALIDATION_FAILED',
        message: 'Aktiviteten ble ikke lagret.',
        details: {
          felt: {
            tittel: { status: 'ugyldig', arsak: 'serverens årsak for tittel' },
            kategori: { status: 'manglende', arsak: 'serverens årsak for kategori' },
          },
        },
      }),
    );
    fyllOgLagre();
    const forTittel = await screen.findByText('! serverens årsak for tittel');
    expect(tittel().getAttribute('aria-describedby')).toBe(forTittel.id);
    expect(kategori().getAttribute('aria-describedby')).toBe(
      screen.getByText('! serverens årsak for kategori').id,
    );
    expect(verdier()).toEqual(UTFYLT);
    expect(toppmelding()).toEqual([]);
    expect(stripe()).toBeNull();
    expect(spion.onPlanEndret).not.toHaveBeenCalled();
    erTilgjengelig(lagre());
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['uten detaljer', undefined],
    ['med bare ukjente felt', { felt: { id: { status: 'ugyldig', arsak: 'ukjent felt' } } }],
  ])('uten felttreff (%s) vises meldingen øverst med fokus', async (_navn, details) => {
    apne();
    fetchMock.mockResolvedValueOnce(
      jsonSvar(400, { code: 'VALIDATION_FAILED', message: 'Forespørselen inneholdt ugyldige data.', details }),
    );
    fyllOgLagre();
    await waitFor(() => expect(toppmelding()).toEqual(['Forespørselen inneholdt ugyldige data.']));
    expect(iToppmeldingen()).toBe(true);
    expect(screen.queryByText(/^! (Manglende|Ugyldig|Sluttdato|Merknaden)/)).toBeNull();
    expect(verdier()).toEqual(UTFYLT);
  });
});

describe('bekreftet lagringsfeil', () => {
  it.each([
    ['STORE_WRITE_FAILED', () => jsonSvar(500, { code: 'STORE_WRITE_FAILED', message: 'Skrivefeil.' }), [TEKST.mislyktes]],
    [
      'STORE_CORRUPT',
      () => jsonSvar(500, { code: 'STORE_CORRUPT', message: 'Planfilen er skadet.' }),
      [TEKST.mislyktes, 'Planfilen er skadet.'],
    ],
    ['NOT_FOUND', () => jsonSvar(404, { code: 'NOT_FOUND', message: 'Finnes ikke.' }), [TEKST.mislyktes]],
    ['413', () => jsonSvar(413, { code: 'VALIDATION_FAILED', message: 'For stor.' }), [TEKST.mislyktes]],
    ['413 uten kropp', () => tekstSvar(413, ''), [TEKST.mislyktes]],
  ])('%s: verdiene beholdes, meldingen får fokus, og «Lagre» prøver igjen', async (_navn, svar, melding) => {
    const { spion } = apne();
    fetchMock.mockResolvedValueOnce(svar());
    fyllOgLagre();
    await waitFor(() => expect(toppmelding()).toEqual(melding));
    expect(ramme()).toEqual(FEILRAMME);
    expect(iToppmeldingen()).toBe(true);
    expect(document.activeElement?.closest('[role="status"]')).toBeTruthy();
    expect(verdier()).toEqual(UTFYLT);
    expect(stripe()).toBeNull();
    expect(spion.onLagret).not.toHaveBeenCalled();
    expect(fetchMock).toHaveBeenCalledTimes(1); // no GET, no automatic repeat
    erTilgjengelig(lagre());
    erTilgjengelig(avbryt());

    svarLagret();
    lagre().focus();
    fireEvent.click(lagre());
    await waitFor(() => expect(lukket()).toBe(true));
    expect(kallMed(fetchMock, 'POST')).toHaveLength(2);
  });

  it('feilmeldingen fjernes når neste «Lagre» stoppes av validering', async () => {
    apne();
    fetchMock.mockResolvedValueOnce(jsonSvar(500, { code: 'STORE_WRITE_FAILED', message: 'x' }));
    fyllOgLagre();
    await waitFor(() => expect(toppmelding()).toEqual([TEKST.mislyktes]));
    skriv(tittel(), '');
    fireEvent.click(lagre());
    expect(toppmelding()).toEqual([]);
    expect(screen.getByText('! Manglende tittel – fyll inn.')).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

/** Saves with an unknown outcome and leaves the following GET unanswered. */
async function lagreMedUkjentUtfall(plan: Aktivitet[] | null = [gammel]) {
  const oppsett = apne(plan);
  const henting = utsatt();
  fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));
  fetchMock.mockReturnValueOnce(henting.lofte);
  fyllOgLagre();
  await waitFor(() => expect(kallMed(fetchMock, 'GET')).toHaveLength(1));
  const svarPlan = async (aktiviteter: Aktivitet[]) => {
    await act(async () => henting.svar(jsonSvar(200, { aktiviteter })));
  };
  return { ...oppsett, henting, svarPlan };
}

describe('ukjent utfall', () => {
  it.each([
    ['nettverksbrudd', () => Promise.reject(new TypeError('Failed to fetch'))],
    ['INTERNAL_ERROR', () => Promise.resolve(jsonSvar(500, { code: 'INTERNAL_ERROR', message: 'Noe gikk galt.' }))],
    ['uventet status', () => Promise.resolve(jsonSvar(200, aktivitet(9)))],
    ['uleselig svar', () => Promise.resolve(tekstSvar(201, '<html>'))],
  ])('%s: usikkerhetsmelding med fokus, sperret «Lagre» og én henting', async (_navn, svar) => {
    const { spion } = apne();
    fetchMock.mockImplementationOnce(svar);
    fetchMock.mockImplementationOnce(() => new Promise(() => undefined));
    fyllOgLagre();
    await waitFor(() => expect(toppmelding()).toEqual([TEKST.usikker]));
    expect(ramme()).toEqual(USIKKER_RAMME);
    expect(iToppmeldingen()).toBe(true);
    expect(verdier()).toEqual(UTFYLT);
    expect(arsakFor(lagre())).toBe(TEKST.sperret);
    expect(arsakFor(hentKnapp()!)).toBe(TEKST.henter);
    erTilgjengelig(avbryt());
    expect(stripe()).toBeNull();
    expect(dialog().textContent).not.toContain('Ingen endringer er lagret');
    expect(spion.onLagret).not.toHaveBeenCalled();

    fireEvent.click(lagre());
    fireEvent.submit(skjema());
    expect(kallMed(fetchMock, 'POST')).toHaveLength(1);
    expect(kallMed(fetchMock, 'GET')).toHaveLength(1);
  });

  it('avklares også under StrictMode', async () => {
    apne([gammel], { streng: true });
    fetchMock.mockRejectedValueOnce(new TypeError('brudd'));
    fetchMock.mockResolvedValueOnce(jsonSvar(200, { aktiviteter: [gammel] }));
    fyllOgLagre();
    await waitFor(() => expect(toppmelding()).toEqual([TEKST.ikkeFunnet]));
    erTilgjengelig(lagre());
  });

  it('sammenligner med planen fra før skrivekallet, ikke den som er kommet siden', async () => {
    const spion = spioner();
    const prove = (plan: Aktivitet[] | null) => (
      <NyAktivitetModal
        idag="2026-12-02"
        aktiviteter={plan}
        onPlanEndret={spion.onPlanEndret}
        startHenting={() => spion.onPlanEndret}
        onLagret={spion.onLagret}
        onLukk={spion.onLukk}
      />
    );
    const { rerender } = render(prove(null));
    const skriving = utsatt();
    fetchMock.mockReturnValueOnce(skriving.lofte);
    fyllOgLagre();
    const senere = [aktivitet(5, { tittel: 'Fra annen fane' })];
    rerender(prove(senere));
    fetchMock.mockResolvedValueOnce(jsonSvar(200, { aktiviteter: senere }));
    await act(async () => skriving.brudd(new TypeError('brudd')));
    await waitFor(() => expect(toppmelding()).toEqual([TEKST.uavklart]));
    expect(screen.getByRole('button', { name: 'Lagre likevel' })).toBeTruthy();
  });

  it('henter planen først når skrivekallet er avsluttet', async () => {
    apne();
    const skriving = utsatt();
    fetchMock.mockReturnValueOnce(skriving.lofte);
    fetchMock.mockImplementationOnce(() => new Promise(() => undefined));
    fyllOgLagre();
    await act(async () => undefined);
    expect(kallMed(fetchMock, 'GET')).toHaveLength(0);
    await act(async () => skriving.brudd(new TypeError('brudd')));
    await waitFor(() => expect(kallMed(fetchMock, 'GET')).toHaveLength(1));
  });

  it('skrivekall uten svar avbrytes etter 30 s og behandles som ukjent utfall', async () => {
    vi.useFakeTimers();
    apne();
    fetchMock.mockImplementationOnce(utenSvar);
    fetchMock.mockImplementationOnce(() => new Promise(() => undefined));
    fyllOgLagre();
    await gaFrem(KLIENT_FRIST_MS - 1);
    expect(arsakFor(avbryt())).toBe(TEKST.lagrer);
    expect(kallMed(fetchMock, 'GET')).toHaveLength(0);
    await gaFrem(1);
    expect(toppmelding()).toEqual([TEKST.usikker]);
    expect(kallMed(fetchMock, 'POST')[0]![1]?.signal?.aborted).toBe(true);
    expect(kallMed(fetchMock, 'GET')).toHaveLength(1);
    erTilgjengelig(avbryt());
    expect(dialog().textContent).not.toContain('Ingen endringer er lagret');
  });

  it('henting uten svar avbrytes etter 30 s; «Lagre» forblir utilgjengelig', async () => {
    vi.useFakeTimers();
    apne();
    fetchMock.mockRejectedValueOnce(new TypeError('brudd'));
    fetchMock.mockImplementationOnce(utenSvar);
    fyllOgLagre();
    await gaFrem(KLIENT_FRIST_MS - 1);
    expect(arsakFor(hentKnapp()!)).toBe(TEKST.henter);
    await gaFrem(1);
    expect(kallMed(fetchMock, 'GET')[0]![1]?.signal?.aborted).toBe(true);
    expect(toppmelding()).toEqual([TEKST.usikker, TEKST.hentingFeilet]);
    expect(arsakFor(lagre())).toBe(TEKST.sperret);
    erTilgjengelig(hentKnapp()!);
    expect(screen.queryByText(TEKST.henter)).toBeNull();
    await gaFrem(10 * KLIENT_FRIST_MS);
    expect(fetchMock).toHaveBeenCalledTimes(2); // nothing is repeated by itself
  });

  it.each([
    ['nettverksbrudd', () => Promise.reject(new TypeError('brudd')), []],
    [
      'feilsvar med melding',
      () => Promise.resolve(jsonSvar(500, { code: 'STORE_CORRUPT', message: 'Planfilen er skadet.' })),
      ['Planfilen er skadet.'],
    ],
  ])('henting feiler (%s): tilstanden beholdes og planen kan hentes på nytt', async (_navn, svar, servermelding) => {
    const { spion } = apne();
    fetchMock.mockRejectedValueOnce(new TypeError('brudd'));
    fetchMock.mockImplementationOnce(svar);
    fyllOgLagre();
    await waitFor(() => expect(toppmelding()).toEqual([TEKST.usikker, TEKST.hentingFeilet, ...servermelding]));
    expect(ramme()).toEqual(USIKKER_RAMME);
    expect(verdier()).toEqual(UTFYLT);
    expect(arsakFor(lagre())).toBe(TEKST.sperret);
    expect(spion.onPlanEndret).not.toHaveBeenCalled();

    const henting = utsatt();
    fetchMock.mockReturnValueOnce(henting.lofte);
    hentKnapp()!.focus();
    // Several presses before the new rendering give one GET.
    act(() => {
      hentKnapp()!.click();
      hentKnapp()!.click();
    });
    fireEvent.click(hentKnapp()!);
    expect(kallMed(fetchMock, 'GET')).toHaveLength(2);
    expect(arsakFor(hentKnapp()!)).toBe(TEKST.henter);
    expect(toppmelding()).toEqual([TEKST.usikker]);

    await act(async () => henting.svar(jsonSvar(200, { aktiviteter: [gammel] })));
    await waitFor(() => expect(toppmelding()).toEqual([TEKST.ikkeFunnet]));
    // The button is gone; focus goes to the message instead of being lost.
    expect(hentKnapp()).toBeNull();
    expect(iToppmeldingen()).toBe(true);
    expect(kallMed(fetchMock, 'POST')).toHaveLength(1);
  });

  it('flytter ikke fokus når et nytt hentesvar kommer mens fokus er et annet sted', async () => {
    apne();
    fetchMock.mockRejectedValueOnce(new TypeError('brudd'));
    fetchMock.mockRejectedValueOnce(new TypeError('brudd'));
    fyllOgLagre();
    await waitFor(() => expect(toppmelding()).toEqual([TEKST.usikker, TEKST.hentingFeilet]));

    const henting = utsatt();
    fetchMock.mockReturnValueOnce(henting.lofte);
    hentKnapp()!.focus();
    fireEvent.click(hentKnapp()!);
    act(() => avbryt().focus());
    await act(async () => henting.svar(jsonSvar(200, { aktiviteter: [gammel] })));
    await waitFor(() => expect(toppmelding()).toEqual([TEKST.ikkeFunnet]));
    expect(document.activeElement).toBe(avbryt());
  });

  it('avklart lagret: som vellykket lagring', async () => {
    const { spion, utloser, svarPlan } = await lagreMedUkjentUtfall();
    expect(spion.startHenting).toHaveBeenCalledExactlyOnceWith(1);
    await svarPlan([gammel, aktivitet(9)]);
    await waitFor(() => expect(lukket()).toBe(true));
    expect(stripe()).toBe('Aktiviteten «Skyteøvelse» er lagret (24.03.2026–25.03.2026).');
    expect(spion.onPlanEndret).toHaveBeenCalledExactlyOnceWith([gammel, aktivitet(9)]);
    expect(spion.onLagret).toHaveBeenCalledExactlyOnceWith(aktivitet(9));
    expect(document.activeElement).toBe(utloser);
    expect(kallMed(fetchMock, 'POST')).toHaveLength(1);
  });

  it('avklart ikke funnet: beskjed, tilgjengelig «Lagre» og aldri «Ingen endringer er lagret»', async () => {
    const { spion, svarPlan } = await lagreMedUkjentUtfall();
    await svarPlan([gammel]);
    await waitFor(() => expect(toppmelding()).toEqual([TEKST.ikkeFunnet]));
    expect(ramme()).toEqual(USIKKER_RAMME);
    expect(iToppmeldingen()).toBe(true);
    erTilgjengelig(lagre());
    expect(hentKnapp()).toBeNull();
    expect(screen.queryByText(TEKST.sperret)).toBeNull();
    expect(dialog().textContent).not.toContain('Ingen endringer er lagret');
    expect(spion.onPlanEndret).toHaveBeenCalledExactlyOnceWith([gammel]);
    expect(verdier()).toEqual(UTFYLT);
    expect(kallMed(fetchMock, 'POST')).toHaveLength(1);

    svarLagret();
    fireEvent.click(lagre());
    await waitFor(() => expect(lukket()).toBe(true));
    expect(kallMed(fetchMock, 'POST')).toHaveLength(2);
    expect(spion.onPlanEndret).toHaveBeenLastCalledWith([gammel, aktivitet(9)]);
  });

  it.each([
    ['en annen fane har endret planen', [gammel], [gammel, aktivitet(5, { tittel: 'Fra annen fane' })]],
    ['to like nye aktiviteter', [gammel], [gammel, aktivitet(8), aktivitet(9)]],
    ['ukjent plan før kallet', null, [aktivitet(9)]],
  ])('avklart uavklart (%s): brukeren kontrollerer selv og må velge «Lagre likevel»', async (_navn, plan, etter) => {
    const { spion, svarPlan } = await lagreMedUkjentUtfall(plan);
    await svarPlan(etter);
    await waitFor(() => expect(toppmelding()).toEqual([TEKST.uavklart]));
    expect(ramme()).toEqual(USIKKER_RAMME);
    const likevel = screen.getByRole('button', { name: 'Lagre likevel' });
    erTilgjengelig(likevel);
    expect(screen.queryByRole('button', { name: 'Lagre' })).toBeNull();
    expect(hentKnapp()).toBeNull();
    expect(spion.onPlanEndret).toHaveBeenCalledExactlyOnceWith(etter);
    expect(spion.onLagret).not.toHaveBeenCalled();
    expect(dialog().textContent).not.toContain('Ingen endringer er lagret');

    // Enter in a field is not the confirmation.
    fireEvent.submit(skjema());
    expect(kallMed(fetchMock, 'POST')).toHaveLength(1);

    // A press stopped by validation keeps the warning and the confirmation.
    skriv(tittel(), '');
    fireEvent.click(likevel);
    expect(toppmelding()).toEqual([TEKST.uavklart]);
    expect(screen.getByRole('button', { name: 'Lagre likevel' })).toBeTruthy();
    skriv(tittel(), 'Skyteøvelse');

    const ventende = utsatt();
    fetchMock.mockReturnValueOnce(ventende.lofte);
    act(() => {
      likevel.click();
      likevel.click();
    });
    expect(kallMed(fetchMock, 'POST')).toHaveLength(2);
    await act(async () => ventende.svar(jsonSvar(201, aktivitet(10))));
    await waitFor(() => expect(lukket()).toBe(true));
  });
});

/** An unknown outcome followed by the comparison «ikke funnet» or «uavklart». */
async function etterUkjentUtfall(resultat: 'ikke funnet' | 'uavklart' = 'ikke funnet') {
  const oppsett = await lagreMedUkjentUtfall();
  const ikkeFunnet = resultat === 'ikke funnet';
  await oppsett.svarPlan(ikkeFunnet ? [gammel] : []);
  await waitFor(() => expect(toppmelding()).toEqual([ikkeFunnet ? TEKST.ikkeFunnet : TEKST.uavklart]));
  const nyttForsok = () => screen.getByRole('button', { name: /^Lagre( likevel)?$/ });
  return { ...oppsett, nyttForsok };
}

/** What a screen reader gets as the description of a control. */
const beskrivelse = (el: Element) =>
  (el.getAttribute('aria-describedby') ?? '')
    .split(' ')
    .map((id) => document.getElementById(id)?.textContent ?? '')
    .join(' | ');

const skrivefeil = () => jsonSvar(500, { code: 'STORE_WRITE_FAILED', message: 'Skrivefeil. Ingenting er lagret.' });

describe('bekreftet feil etter et tidligere ukjent utfall', () => {
  it.each([
    ['STORE_WRITE_FAILED', skrivefeil, []],
    ['STORE_CORRUPT', () => jsonSvar(500, { code: 'STORE_CORRUPT', message: 'Planfilen er skadet.' }), ['Planfilen er skadet.']],
    ['NOT_FOUND', () => jsonSvar(404, { code: 'NOT_FOUND', message: 'Finnes ikke.' }), []],
    ['413', () => jsonSvar(413, { code: 'VALIDATION_FAILED', message: 'For stor.' }), []],
    ['413 uten kropp', () => tekstSvar(413, ''), []],
    [
      'VALIDATION_FAILED uten felttreff',
      () => jsonSvar(400, { code: 'VALIDATION_FAILED', message: 'Forespørselen inneholdt ugyldige data.' }),
      ['Forespørselen inneholdt ugyldige data.'],
    ],
  ])('%s: sier at et tidligere forsøk kan være lagret', async (_navn, svar, servermelding) => {
    const { spion, nyttForsok } = await etterUkjentUtfall();
    fetchMock.mockResolvedValueOnce(svar());
    nyttForsok().focus();
    fireEvent.click(nyttForsok());
    await waitFor(() => expect(toppmelding()).toEqual([TEKST.mislyktesEtterUkjent, ...servermelding]));
    expect(ramme()).toEqual(FEILRAMME);
    expect(iToppmeldingen()).toBe(true);
    expect(document.activeElement?.closest('[role="status"]')).toBeTruthy();
    expect(dialog().textContent).not.toContain('Ingen endringer er lagret');
    expect(verdier()).toEqual(UTFYLT);
    expect(stripe()).toBeNull();
    expect(spion.onLagret).not.toHaveBeenCalled();
    erTilgjengelig(lagre());
    expect(kallMed(fetchMock, 'POST')).toHaveLength(2);
    expect(kallMed(fetchMock, 'GET')).toHaveLength(1);
  });

  it('VALIDATION_FAILED med felttreff: fokus til feltet, med årsaken under og advarselen i beskrivelsen', async () => {
    const { nyttForsok } = await etterUkjentUtfall('uavklart');
    fetchMock.mockResolvedValueOnce(
      jsonSvar(400, {
        code: 'VALIDATION_FAILED',
        message: 'Aktiviteten ble ikke lagret. Planen er uendret.',
        details: { felt: { tittel: { status: 'ugyldig', arsak: 'serverens årsak for tittel' } } },
      }),
    );
    fireEvent.click(nyttForsok());
    const underFeltet = await screen.findByText('! serverens årsak for tittel');
    expect(document.activeElement).toBe(tittel());
    expect(tittel().getAttribute('aria-describedby')!.split(' ')).toContain(underFeltet.id);
    expect(beskrivelse(tittel())).toBe(`${TEKST.mislyktesEtterUkjent} | ${underFeltet.textContent}`);
    expect(toppmelding()).toEqual([TEKST.mislyktesEtterUkjent]);
    expect(dialog().textContent).not.toContain('Planen er uendret');
    expect(verdier()).toEqual(UTFYLT);
  });

  it('gjelder også senere forsøk, og blir stående når validering stopper et «Lagre»', async () => {
    const { nyttForsok } = await etterUkjentUtfall('uavklart');
    fetchMock.mockResolvedValueOnce(skrivefeil());
    fireEvent.click(nyttForsok());
    await waitFor(() => expect(toppmelding()).toEqual([TEKST.mislyktesEtterUkjent]));

    skriv(tittel(), '');
    fireEvent.click(nyttForsok());
    expect(screen.getByText('! Manglende tittel – fyll inn.')).toBeTruthy();
    expect(toppmelding()).toEqual([TEKST.mislyktesEtterUkjent]);
    skriv(tittel(), 'Skyteøvelse');

    fetchMock.mockResolvedValueOnce(skrivefeil());
    fireEvent.click(nyttForsok());
    await waitFor(() => expect(kallMed(fetchMock, 'POST')).toHaveLength(3));
    await waitFor(() => expect(toppmelding()).toEqual([TEKST.mislyktesEtterUkjent]));
    expect(iToppmeldingen()).toBe(true);
    expect(dialog().textContent).not.toContain('Ingen endringer er lagret');
  });

  it('gjelder også når det tidligere kallet gikk ut på frist og hentingen først feilet', async () => {
    vi.useFakeTimers();
    apne();
    fetchMock.mockImplementationOnce(utenSvar);
    fetchMock.mockRejectedValueOnce(new TypeError('brudd'));
    fetchMock.mockResolvedValueOnce(jsonSvar(200, { aktiviteter: [gammel] }));
    fetchMock.mockResolvedValueOnce(skrivefeil());
    fyllOgLagre();
    await gaFrem(KLIENT_FRIST_MS);
    fireEvent.click(hentKnapp()!);
    await gaFrem();
    expect(toppmelding()).toEqual([TEKST.ikkeFunnet]);
    fireEvent.click(lagre());
    await gaFrem();
    expect(toppmelding()).toEqual([TEKST.mislyktesEtterUkjent]);
  });

  it('en ny åpning av skjemaet gir en melding som bare gjelder det nye forsøket', async () => {
    const { utloser } = await etterUkjentUtfall();
    esc();
    forkast();
    fireEvent.click(utloser);
    fetchMock.mockResolvedValueOnce(skrivefeil());
    fyllOgLagre();
    await waitFor(() => expect(toppmelding()).toEqual([TEKST.mislyktes]));
    // The earlier attempt may be saved: nothing may claim the opposite.
    expect(dialog().textContent).not.toMatch(/ingen endringer|ikke lagret|uendret/i);
  });
});

describe('«Lagre likevel» etter et uavklart forsøk', () => {
  const likevel = () => screen.getByRole('button', { name: 'Lagre likevel' });

  /** Only the button confirms: it is the one action, and Enter in a field sends nothing. */
  function kreverBekreftelse(antallPost: number) {
    expect(screen.queryByRole('button', { name: 'Lagre' })).toBeNull();
    expect(likevel().getAttribute('type')).toBe('button');
    fireEvent.submit(skjema());
    expect(kallMed(fetchMock, 'POST')).toHaveLength(antallPost);
  }

  it.each([
    ['bekreftet feil', skrivefeil],
    [
      'VALIDATION_FAILED med felttreff',
      () =>
        jsonSvar(400, {
          code: 'VALIDATION_FAILED',
          message: 'Må rettes.',
          details: { felt: { tittel: { status: 'ugyldig', arsak: 'x' } } },
        }),
    ],
  ])('gjelder også etter en senere %s', async (_navn, svar) => {
    await etterUkjentUtfall('uavklart');
    const ventende = utsatt();
    fetchMock.mockReturnValueOnce(ventende.lofte);
    fireEvent.click(likevel());
    // The same name while the call is under way.
    expect(arsakFor(likevel())).toBe(TEKST.lagrer);
    await act(async () => ventende.svar(svar()));
    await waitFor(() => expect(toppmelding()).toEqual([TEKST.mislyktesEtterUkjent]));
    erTilgjengelig(likevel());
    kreverBekreftelse(2);

    svarLagret();
    fireEvent.click(likevel());
    await waitFor(() => expect(lukket()).toBe(true));
    expect(kallMed(fetchMock, 'POST')).toHaveLength(3);
  });

  it('gjelder også etter et senere «ikke funnet»', async () => {
    await etterUkjentUtfall('uavklart');
    fetchMock.mockRejectedValueOnce(new TypeError('brudd'));
    // The plan is unchanged since before this attempt.
    fetchMock.mockResolvedValueOnce(jsonSvar(200, { aktiviteter: [] }));
    fireEvent.click(likevel());
    await waitFor(() => expect(toppmelding()).toEqual([TEKST.ikkeFunnet]));
    erTilgjengelig(likevel());
    kreverBekreftelse(2);
  });

  it('gjelder ikke etter bare «ikke funnet», og ikke i et nytt skjema', async () => {
    const { utloser } = await etterUkjentUtfall('uavklart');
    esc();
    forkast();
    fireEvent.click(utloser);
    erTilgjengelig(lagre());
    expect(lagre().getAttribute('type')).toBe('submit');
  });
});

const alleFelt = () => [tittel(), startdato(), sluttdato(), kategori(), ansvar(), merknader()];
const velgerknapper = () =>
  ['startdato', 'sluttdato'].map((navn) => screen.getByRole('button', { name: `Åpne datovelger for ${navn}` }));
const datovelger = () => dialog().querySelector('[role="grid"]');

/** The visible reason a locked control points to. A counter or a field message may be described first. */
function sperrearsak(kontroll: HTMLElement) {
  const beskrivelser = (kontroll.getAttribute('aria-describedby') ?? '').split(' ').map((id) => document.getElementById(id));
  expect(beskrivelser).not.toContain(null);
  const arsak = beskrivelser.at(-1);
  expect(arsak?.closest('[role="status"]')).toBeTruthy();
  expect(arsak?.closest('[hidden], [aria-hidden="true"]')).toBeNull();
  return arsak?.textContent;
}

/** Every field and date picker button is locked, and nothing changes a value. */
function erSperret() {
  const forventet = verdier();
  for (const kontroll of [...alleFelt(), ...velgerknapper()]) {
    expect(sperrearsak(kontroll)).toBe(TEKST.feltsperre);
    expect(kontroll.hasAttribute('disabled')).toBe(false);
  }
  for (const felt of [tittel(), startdato(), sluttdato(), ansvar(), merknader()]) expect(felt.readOnly).toBe(true);
  for (const kontroll of [kategori(), ...velgerknapper()]) expect(kontroll.getAttribute('aria-disabled')).toBe('true');
  for (const felt of alleFelt()) {
    felt.focus();
    expect(document.activeElement).toBe(felt);
  }
  skriv(tittel(), 'Endret');
  skriv(startdato(), '01.01.2030');
  skriv(sluttdato(), '02.01.2030');
  skriv(kategori(), 'U');
  skriv(ansvar(), 'Endret');
  skriv(merknader(), 'Endret');
  expect(verdier()).toEqual(forventet);
  expect(fireEvent.keyDown(kategori(), { key: 'ArrowDown' })).toBe(false);
  for (const knapp of velgerknapper()) fireEvent.click(knapp);
  expect(datovelger()).toBeNull();
}

function erRedigerbart() {
  for (const kontroll of [...alleFelt(), ...velgerknapper()]) expect(kontroll.getAttribute('aria-disabled')).toBeNull();
  for (const felt of [tittel(), startdato(), sluttdato(), ansvar(), merknader()]) expect(felt.readOnly).toBe(false);
  for (const knapp of velgerknapper()) expect(knapp.getAttribute('aria-describedby')).toBeNull();
  expect(screen.queryByText(TEKST.feltsperre)).toBeNull();
  skriv(ansvar(), 'Endret');
  expect(ansvar().value).toBe('Endret');
  skriv(kategori(), 'U');
  expect(kategori().value).toBe('U');
  fireEvent.click(velgerknapper()[0]!);
  expect(datovelger()).not.toBeNull();
}

describe('sperrede felt', () => {
  it('er sperret mens skrivekallet pågår, med verdiene bevart', () => {
    apne();
    fetchMock.mockReturnValueOnce(utsatt().lofte);
    fyllOgLagre();
    expect(verdier()).toEqual(UTFYLT);
    erSperret();
    expect(dialog().querySelectorAll('[role="status"]')).toHaveLength(2);
  });

  it('er sperret mens planen hentes og når hentingen har feilet', async () => {
    const { henting } = await lagreMedUkjentUtfall();
    erSperret();
    await act(async () => henting.brudd(new TypeError('brudd')));
    await waitFor(() => expect(toppmelding()).toContain(TEKST.hentingFeilet));
    erSperret();
    expect(verdier()).toEqual(UTFYLT);
  });

  it.each([
    ['ikke funnet', 'ikke funnet'],
    ['uavklart', 'uavklart'],
  ] as const)('er redigerbare igjen ved %s', async (_navn, resultat) => {
    await etterUkjentUtfall(resultat);
    expect(verdier()).toEqual(UTFYLT);
    erRedigerbart();
  });

  it.each([
    ['bekreftet feil', skrivefeil],
    [
      'VALIDATION_FAILED med felttreff',
      () =>
        jsonSvar(400, {
          code: 'VALIDATION_FAILED',
          message: 'Må rettes.',
          details: { felt: { tittel: { status: 'ugyldig', arsak: 'x' } } },
        }),
    ],
  ])('er redigerbare igjen ved %s', async (_navn, svar) => {
    apne();
    const ventende = utsatt();
    fetchMock.mockReturnValueOnce(ventende.lofte);
    fyllOgLagre();
    await act(async () => ventende.svar(svar()));
    await waitFor(() => erTilgjengelig(lagre()));
    expect(verdier()).toEqual(UTFYLT);
    erRedigerbart();
  });

  it('Tab og Esc virker fortsatt fra et sperret felt mens planen hentes', async () => {
    await lagreMedUkjentUtfall();
    kategori().focus();
    expect(fireEvent.keyDown(kategori(), { key: 'Tab' })).toBe(true);
    esc();
    expect(bekreftelsen()).not.toBeNull();
  });

  it('en åpen datovelger lukkes når sperren inntrer, uten at fokus går tapt', () => {
    apne();
    fetchMock.mockReturnValueOnce(utsatt().lofte);
    fyll();
    const knapp = velgerknapper()[1]!;
    knapp.focus();
    fireEvent.click(knapp);
    expect(dialog().contains(document.activeElement) && datovelger()?.contains(document.activeElement)).toBe(true);
    fireEvent.submit(skjema());
    expect(datovelger()).toBeNull();
    expect(document.activeElement).toBe(knapp);
    expect(knapp.getAttribute('aria-expanded')).toBe('false');
  });
});

describe('én lagring om gangen', () => {
  it('flere klikk og Enter før svar, også før ny rendring, gir ett POST', async () => {
    const { spion } = apne();
    const ventende = utsatt();
    fetchMock.mockReturnValue(ventende.lofte);
    fyll();
    const knapp = lagre();
    act(() => {
      knapp.click();
      knapp.click();
      skjema().requestSubmit();
    });
    fireEvent.click(knapp);
    fireEvent.submit(skjema());
    expect(fetchMock).toHaveBeenCalledTimes(1);
    await act(async () => ventende.svar(jsonSvar(201, aktivitet(9))));
    await waitFor(() => expect(spion.onLagret).toHaveBeenCalledTimes(1));
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

describe('«Avbryt» og Esc', () => {
  it.each([
    ['«Avbryt»', () => fireEvent.click(avbryt())],
    ['Esc', () => esc()],
  ])('%s før lagring og «Forkast endringene» lukker uten kall og melding, med fokus til utløseren', (_navn, lukk) => {
    const { spion, utloser } = apne();
    fyll();
    lukk();
    forkast();
    expect(lukket()).toBe(true);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(spion.onLukk).toHaveBeenCalledTimes(1);
    expect(spion.onPlanEndret).not.toHaveBeenCalled();
    expect(stripe()).toBeNull();
    expect(document.activeElement).toBe(utloser);
  });

  it.each([
    ['«Avbryt»', () => fireEvent.click(avbryt())],
    ['Esc', () => esc()],
  ])('%s etter bekreftet feil lukker uten nytt kall', async (_navn, lukk) => {
    const { utloser } = apne();
    fetchMock.mockResolvedValueOnce(jsonSvar(500, { code: 'STORE_WRITE_FAILED', message: 'x' }));
    fyllOgLagre();
    await waitFor(() => expect(toppmelding()).toEqual([TEKST.mislyktes]));
    lukk();
    forkast();
    expect(lukket()).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(stripe()).toBeNull();
    expect(document.activeElement).toBe(utloser);
  });

  it.each([
    ['svar', (v: ReturnType<typeof utsatt>) => v.svar(jsonSvar(500, { code: 'STORE_WRITE_FAILED', message: 'x' }))],
    ['brudd', (v: ReturnType<typeof utsatt>) => v.brudd(new TypeError('brudd'))],
  ])('gjør ingenting under lagring, med synlig årsak, til det kommer %s', async (_navn, avslutt) => {
    const { spion } = apne();
    const ventende = utsatt();
    fetchMock.mockReturnValueOnce(ventende.lofte);
    fetchMock.mockImplementationOnce(() => new Promise(() => undefined));
    const statusomrader = [...dialog().querySelectorAll('[role="status"]')];
    expect(statusomrader).toHaveLength(2);
    fyllOgLagre();
    expect(arsakFor(avbryt())).toBe(TEKST.lagrer);
    expect(arsakFor(lagre())).toBe(TEKST.lagrer);
    // The status regions exist all the time; only their content changes.
    expect([...dialog().querySelectorAll('[role="status"]')]).toEqual(statusomrader);
    expect(document.activeElement).toBe(lagre());
    avbryt().focus();
    expect(document.activeElement).toBe(avbryt());
    fireEvent.click(avbryt());
    esc();
    expect(lukket()).toBe(false);
    expect(spion.onLukk).not.toHaveBeenCalled();

    await act(async () => avslutt(ventende));
    await waitFor(() => erTilgjengelig(avbryt()));
    expect(screen.queryByText(TEKST.lagrer)).toBeNull();
    esc();
    forkast();
    expect(lukket()).toBe(true);
  });

  it('Esc og «Avbryt» rett etter «Lagre», før ny rendring, gjør ingenting', () => {
    const { spion } = apne();
    fetchMock.mockReturnValueOnce(utsatt().lofte);
    fyll();
    act(() => {
      lagre().click();
      avbryt().click();
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    });
    expect(lukket()).toBe(false);
    expect(spion.onLukk).not.toHaveBeenCalled();
  });

  it('blir tilgjengelig igjen når fristen går ut', async () => {
    vi.useFakeTimers();
    const { spion } = apne();
    fetchMock.mockImplementationOnce(utenSvar);
    fetchMock.mockImplementationOnce(utenSvar);
    fyllOgLagre();
    esc();
    expect(lukket()).toBe(false);
    await gaFrem(KLIENT_FRIST_MS);
    erTilgjengelig(avbryt());
    esc();
    forkast();
    expect(lukket()).toBe(true);
    expect(spion.onLukk).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['«Avbryt»', () => fireEvent.click(avbryt())],
    ['Esc', () => esc()],
  ])('%s mens planen hentes lukker uten melding; hentingen får gi planen videre', async (_navn, lukk) => {
    const { spion, utloser, svarPlan } = await lagreMedUkjentUtfall();
    lukk();
    forkast();
    expect(lukket()).toBe(true);
    expect(document.activeElement).toBe(utloser);
    expect(kallMed(fetchMock, 'GET')[0]![1]?.signal?.aborted).toBe(false);
    await svarPlan([gammel, aktivitet(9)]);
    await waitFor(() => expect(spion.onPlanEndret).toHaveBeenCalledExactlyOnceWith([gammel, aktivitet(9)]));
    expect(spion.onLagret).not.toHaveBeenCalled();
    expect(stripe()).toBeNull();
    expect(kallMed(fetchMock, 'POST')).toHaveLength(1);
  });

  it.each([
    ['henting feilet', () => Promise.reject(new TypeError('brudd')), TEKST.hentingFeilet],
    ['uavklart', () => Promise.resolve(jsonSvar(200, { aktiviteter: [] })), TEKST.uavklart],
    ['ikke funnet', () => Promise.resolve(jsonSvar(200, { aktiviteter: [gammel] })), TEKST.ikkeFunnet],
  ])('Esc etter ukjent utfall (%s) lukker uten nytt skrivekall og uten melding', async (_navn, svar, tekst) => {
    const { utloser } = apne();
    fetchMock.mockRejectedValueOnce(new TypeError('brudd'));
    fetchMock.mockImplementationOnce(svar);
    fyllOgLagre();
    await waitFor(() => expect(toppmelding()).toContain(tekst));
    esc();
    forkast();
    expect(lukket()).toBe(true);
    expect(document.activeElement).toBe(utloser);
    expect(stripe()).toBeNull();
    expect(kallMed(fetchMock, 'POST')).toHaveLength(1);
  });

  it('en ny åpning av skjemaet starter tomt', () => {
    const { utloser } = apne();
    fyll();
    esc();
    forkast();
    fireEvent.click(utloser);
    expect(verdier()).toEqual(['', '', '', '', '', '']);
    expect(screen.getAllByRole('dialog')).toHaveLength(1);
  });
});

describe('fokus i modalen', () => {
  it('holdes inne, og bakgrunnen nås ikke', () => {
    const { utloser } = apne();
    expect(utloser.closest('[inert]')).toBeTruthy();
    utloser.focus();
    expect(dialog().contains(document.activeElement)).toBe(true);
    avbryt().focus();
    fireEvent.keyDown(avbryt(), { key: 'Tab' });
    expect(document.activeElement).toBe(tittel());
    fireEvent.keyDown(tittel(), { key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(avbryt());
    expect(fireEvent.mouseDown(dialog().parentElement!)).toBe(false);
    expect(screen.getAllByRole('dialog')).toHaveLength(1);
  });
});

// Story 1.6

const fokuser = (element: HTMLElement) => act(() => element.focus());

/** Moves focus into the field and on to another element. */
function forlat(felt: HTMLElement, til: () => HTMLElement = avbryt) {
  fokuser(felt);
  fokuser(til());
}

/** The field message shown under a field. */
function meldingUnder(felt: HTMLElement) {
  return felt.closest('.felt-gruppe')!.querySelector('.felt-gruppe__melding')?.textContent ?? null;
}

const oppsummering = () => screen.queryByRole('group', { name: /må rettes før lagring:$/ });
const lenker = () => [...(oppsummering()?.querySelectorAll('a') ?? [])].map((a) => a.textContent);
const lenke = (navn: string) => within(oppsummering()!).getByRole('link', { name: navn });
const teller = () => dialog().querySelector('.felt-gruppe__teller')!.textContent;

/** Lets what waits for a timeout, such as the release of the mouse button, happen. */
const etterpa = () => act(() => new Promise<void>((ferdig) => setTimeout(ferdig, 0)));

const MANGLER_TITTEL = '! Manglende tittel – fyll inn.';
const BARE_MELLOMROM = (felt: string) => `! Manglende ${felt} – fyll inn tekst, ikke bare mellomrom.`;
const UGYLDIG_DATO = (felt: string) => `! Ugyldig ${felt} – angi en gyldig dato (dd.mm.åååå).`;
const FOR_SEN_START = '! Sluttdato kan ikke være før startdato.';
const forMange = (antall: string) =>
  `! Merknaden er ${antall} tegn for lang – kort ned eller fjern den. Den forkortes ikke automatisk.`;

/** Four errors: end date, category, responsibility and notes. */
const FIRE_FEIL = { startdato: '14.03.2026', sluttdato: '12.03.2026', kategori: '', ansvarsomrade: '  ', merknader: 'a'.repeat(5001) };

describe('forlatt felt', () => {
  it('tom «Tittel» får melding, ramme og knytning; ubesøkte felt får ingenting', () => {
    apne();
    expect(meldingUnder(tittel())).toBeNull();
    forlat(tittel());
    expect(meldingUnder(tittel())).toBe(MANGLER_TITTEL);
    expect(tittel().getAttribute('aria-invalid')).toBe('true');
    expect(tittel().getAttribute('aria-describedby')).toBe(screen.getByText(MANGLER_TITTEL).id);
    expect(tittel().closest('.felt-gruppe__ramme--feil')).not.toBeNull();
    expect(screen.getAllByText(/^! (Manglende|Ugyldig|Sluttdato|Merknaden)/)).toHaveLength(1);
    expect(oppsummering()).toBeNull();
    expect(document.activeElement).toBe(avbryt());
  });

  it('meldingen oppdateres ikke mens brukeren skriver, men når feltet forlates', () => {
    apne();
    forlat(tittel());
    fokuser(tittel());
    skriv(tittel(), 'Skyteøvelse');
    expect(meldingUnder(tittel())).toBe(MANGLER_TITTEL);
    fokuser(avbryt());
    expect(meldingUnder(tittel())).toBeNull();
    expect(tittel().getAttribute('aria-invalid')).toBeNull();
  });

  it.each([
    ['tittel', tittel],
    ['ansvarsområde', ansvar],
  ])('%s med bare mellomrom', (navn, felt) => {
    apne();
    skriv(felt(), '   ');
    forlat(felt());
    expect(meldingUnder(felt())).toBe(BARE_MELLOMROM(navn));
    expect(felt().value).toBe('   ');
  });

  it.each(['30.02.2026', '2026-03-14'])('datoen «%s» er ugyldig', (tekst) => {
    apne();
    skriv(startdato(), tekst);
    forlat(startdato());
    expect(meldingUnder(startdato())).toBe(UGYLDIG_DATO('startdato'));
  });

  it('datofeltet er ikke forlatt mellom tekst, datovelgerknapp og velger', () => {
    apne();
    fokuser(startdato());
    fokuser(velgerknapper()[0]!);
    fireEvent.click(velgerknapper()[0]!);
    expect(meldingUnder(startdato())).toBeNull();
    fokuser(avbryt());
    expect(meldingUnder(startdato())).toBe('! Manglende startdato – fyll inn dato.');
  });

  it('feil rekkefølge vises på sluttdato og forsvinner når startdato rettes, uten at sluttdato berøres', () => {
    apne();
    skriv(startdato(), '14.03.2026');
    skriv(sluttdato(), '12.03.2026');
    forlat(startdato());
    expect(meldingUnder(sluttdato())).toBeNull();
    forlat(sluttdato());
    expect(meldingUnder(sluttdato())).toBe(FOR_SEN_START);
    skriv(startdato(), '12.03.2026');
    forlat(startdato());
    expect(meldingUnder(sluttdato())).toBeNull();
  });

  it('ubesøkt sluttdato får ingen melding før «Lagre»', () => {
    apne();
    skriv(startdato(), '14.03.2026');
    skriv(sluttdato(), '12.03.2026');
    forlat(startdato());
    expect(meldingUnder(sluttdato())).toBeNull();
    fireEvent.click(lagre());
    expect(meldingUnder(sluttdato())).toBe(FOR_SEN_START);
  });

  it('sperrede felt som forlates, endrer ingen meldinger', async () => {
    apne();
    fetchMock.mockReturnValueOnce(utsatt().lofte);
    fyllOgLagre();
    forlat(tittel(), merknader);
    forlat(merknader());
    await etterpa();
    expect(screen.queryByText(/^! (Manglende|Ugyldig|Sluttdato|Merknaden)/)).toBeNull();
    expect(oppsummering()).toBeNull();
  });
});

describe('«Lagre» med feil og feiloppsummeringen', () => {
  function lagreMedFireFeil() {
    const oppsett = apne();
    fyllOgLagre(FIRE_FEIL);
    return oppsett;
  }

  it('sender ingenting, lister feltene i skjemarekkefølge og gir fokus til det første', () => {
    lagreMedFireFeil();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(screen.getByRole('group', { name: '! 4 felt må rettes før lagring:' })).toBe(oppsummering());
    expect(lenker()).toEqual(['Sluttdato', 'Kategori', 'Ansvarsområde', 'Merknader']);
    expect(oppsummering()!.compareDocumentPosition(skjema()) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(meldingUnder(sluttdato())).toBe(FOR_SEN_START);
    expect(meldingUnder(kategori())).toBe('! Manglende kategori – velg kategori.');
    expect(meldingUnder(ansvar())).toBe(BARE_MELLOMROM('ansvarsområde'));
    expect(meldingUnder(merknader())).toBe(forMange('1'));
    expect(screen.getAllByText(/^! (Manglende|Ugyldig|Sluttdato|Merknaden)/)).toHaveLength(4);
    expect(document.activeElement).toBe(sluttdato());
    erTilgjengelig(lagre());
  });

  it.each([
    ['Sluttdato', sluttdato],
    ['Kategori', kategori],
    ['Ansvarsområde', ansvar],
    ['Merknader', merknader],
  ])('lenken «%s» gir fokus til feltet', async (navn, felt) => {
    lagreMedFireFeil();
    fokuser(lenke(navn));
    fireEvent.click(lenke(navn));
    await etterpa();
    expect(document.activeElement).toBe(felt());
  });

  it.each([
    ['Tittel', tittel, { tittel: '' }],
    ['Startdato', startdato, { startdato: '' }],
  ])('gir første feil «%s» fokus', (navn, felt, endring) => {
    apne();
    fyllOgLagre(endring);
    expect(lenker()).toEqual([navn]);
    expect(document.activeElement).toBe(felt());
  });

  it('et rettet felt fjernes når det forlates; uten feil forsvinner oppsummeringen', () => {
    lagreMedFireFeil();
    skriv(kategori(), 'Ø');
    expect(lenker()).toHaveLength(4);
    forlat(kategori());
    expect(meldingUnder(kategori())).toBeNull();
    expect(lenker()).toEqual(['Sluttdato', 'Ansvarsområde', 'Merknader']);
    skriv(sluttdato(), '15.03.2026');
    forlat(sluttdato());
    skriv(ansvar(), '2. lag');
    forlat(ansvar());
    skriv(merknader(), '');
    forlat(merknader());
    expect(oppsummering()).toBeNull();
    expect(screen.queryByText(/^! (Manglende|Ugyldig|Sluttdato|Merknaden)/)).toBeNull();
  });

  it('nye feil legges til så lenge den vises; er den borte, kommer den først ved neste «Lagre»', () => {
    apne();
    fyllOgLagre({ tittel: '' });
    skriv(ansvar(), '');
    forlat(ansvar());
    expect(lenker()).toEqual(['Tittel', 'Ansvarsområde']);
    skriv(tittel(), 'x');
    forlat(tittel());
    skriv(ansvar(), 'x');
    forlat(ansvar());
    expect(oppsummering()).toBeNull();
    skriv(ansvar(), '');
    forlat(ansvar());
    expect(meldingUnder(ansvar())).not.toBeNull();
    expect(oppsummering()).toBeNull();
    fireEvent.click(lagre());
    expect(lenker()).toEqual(['Ansvarsområde']);
  });

  it.each([
    ['den siste lenken, så hele oppsummeringen fjernes', {}],
    ['en av flere lenker', { kategori: '' }],
  ])('beholder fokus i modalen, på feltet som ble forlatt, når fokus står på %s', async (_navn, endring) => {
    apne();
    fyllOgLagre({ tittel: '', ...endring });
    skriv(tittel(), 'Skyteøvelse');
    fokuser(lenke('Tittel'));
    await etterpa();
    expect(lenker()).not.toContain('Tittel');
    expect(document.activeElement).toBe(tittel());
  });

  it('lar fokus stå på en lenke som blir værende', async () => {
    apne();
    fyllOgLagre({ tittel: '', kategori: '' });
    skriv(tittel(), 'Skyteøvelse');
    fokuser(lenke('Kategori'));
    await etterpa();
    expect(lenker()).toEqual(['Kategori']);
    expect(document.activeElement).toBe(lenke('Kategori'));
  });

  it('et gyldig «Lagre» fjerner meldingene og oppsummeringen, også uten at de rettede feltene forlates', () => {
    lagreMedFireFeil();
    fyll();
    fetchMock.mockReturnValueOnce(utsatt().lofte);
    fireEvent.click(lagre());
    expect(kallMed(fetchMock, 'POST')).toHaveLength(1);
    expect(screen.queryByText(/^! (Manglende|Ugyldig|Sluttdato|Merknaden)/)).toBeNull();
    expect(oppsummering()).toBeNull();
  });
});

describe('klikk virker første gang', () => {
  it.each([
    ['«Lagre»', lagre],
    ['«Avbryt»', avbryt],
    ['et annet felt', ansvar],
  ])('meldingen kommer først når museknappen slippes på %s', async (_navn, mal) => {
    apne();
    fokuser(tittel());
    const element = mal();
    fireEvent.mouseDown(element, { buttons: 1 });
    fokuser(element);
    expect(meldingUnder(tittel())).toBeNull();
    fireEvent.mouseUp(element);
    // The click comes right after the release, before anything may move.
    expect(meldingUnder(tittel())).toBeNull();
    await etterpa();
    expect(meldingUnder(tittel())).toBe(MANGLER_TITTEL);
  });

  it('oppsummeringen står til museknappen slippes, også når den skal forsvinne', async () => {
    apne();
    fyllOgLagre({ tittel: '' });
    skriv(tittel(), 'Skyteøvelse');
    fireEvent.mouseDown(avbryt(), { buttons: 1 });
    fokuser(avbryt());
    expect(oppsummering()).not.toBeNull();
    fireEvent.mouseUp(avbryt());
    expect(oppsummering()).not.toBeNull();
    await etterpa();
    expect(oppsummering()).toBeNull();
    expect(document.activeElement).toBe(avbryt());
  });

  it('et museklikk på «Lagre» fra et felt beholder alle meldingene fra «Lagre»', async () => {
    apne();
    fokuser(tittel());
    fireEvent.mouseDown(lagre(), { buttons: 1 });
    fokuser(lagre());
    fireEvent.mouseUp(lagre());
    fireEvent.click(lagre());
    // The update that waited for the release runs after the click.
    await etterpa();
    expect(screen.getAllByText(/^! (Manglende|Ugyldig|Sluttdato|Merknaden)/)).toHaveLength(5);
    expect(lenker()).toEqual(['Tittel', 'Startdato', 'Sluttdato', 'Kategori', 'Ansvarsområde']);
  });

  it('en holdt Enter i et tekstfelt eller kategorilisten sender ikke skjemaet igjen, men gir linjeskift i merknader', () => {
    apne();
    for (const felt of [tittel(), startdato(), kategori(), ansvar()]) {
      expect(fireEvent.keyDown(felt, { key: 'Enter', repeat: true })).toBe(false);
      expect(fireEvent.keyDown(felt, { key: 'Enter' })).toBe(true);
    }
    expect(fireEvent.keyDown(merknader(), { key: 'Enter', repeat: true })).toBe(true);
  });
});

describe('merknadsgrensen', () => {
  it('telleren følger teksten mens brukeren skriver, uten aria-live', () => {
    apne();
    const element = dialog().querySelector('.felt-gruppe__teller')!;
    expect(element.closest('[aria-live], [role="status"]')).toBeNull();
    for (const [antall, tekst] of [
      [0, '0 tegn'],
      [5000, '5\u00a0000 tegn'],
      [5001, '1 tegn over grensen'],
      [5120, '120 tegn over grensen'],
    ] as const) {
      skriv(merknader(), 'a'.repeat(antall));
      expect(teller()).toBe(`${tekst} · maks 5\u00a0000 tegn`);
    }
    expect(meldingUnder(merknader())).toBeNull();
    forlat(merknader());
    expect(meldingUnder(merknader())).toBe(forMange('120'));
    expect(merknader().getAttribute('aria-describedby')).toBe(`${element.id} ${screen.getByText(forMange('120')).id}`);
  });

  it('6 000 tegn beholdes uendret og blokkerer lagring', () => {
    apne();
    const tekst = 'a\n'.repeat(3000);
    fyllOgLagre({ merknader: tekst });
    expect(merknader().value).toBe(tekst);
    expect(merknader().hasAttribute('maxlength')).toBe(false);
    expect(meldingUnder(merknader())).toBe(forMange('1\u00a0000'));
    expect(document.activeElement).toBe(merknader());
    expect(fetchMock).not.toHaveBeenCalled();
    erTilgjengelig(lagre());
  });

  it('beskriver sperret merknadsfelt med teller og sperreårsak', () => {
    apne();
    fetchMock.mockReturnValueOnce(utsatt().lofte);
    fyllOgLagre();
    const ider = merknader().getAttribute('aria-describedby')!.split(' ');
    expect(ider.map((id) => document.getElementById(id)?.textContent)).toEqual(['0 tegn · maks 5\u00a0000 tegn', TEKST.feltsperre]);
  });
});

/** VALIDATION_FAILED with field errors, listed in another order than the form. */
const serverfeilSvar = (...felt: string[]) =>
  jsonSvar(400, {
    code: 'VALIDATION_FAILED',
    message: 'Aktiviteten ble ikke lagret.',
    details: { felt: Object.fromEntries(felt.map((navn) => [navn, { status: 'ugyldig', arsak: `serverens ${navn}` }])) },
  });
const fraServeren = (navn: string) => `! serverens ${navn}`;

describe('serverens feltfeil', () => {
  async function lagreMedServerfeil(...felt: string[]) {
    const oppsett = apne();
    fetchMock.mockResolvedValueOnce(serverfeilSvar(...felt));
    fyllOgLagre();
    await waitFor(() => expect(oppsummering()).not.toBeNull());
    return oppsett;
  }

  it('gir meldinger og oppsummering, med fokus på første felt i skjemarekkefølge', async () => {
    await lagreMedServerfeil('ansvarsomrade', 'kategori');
    expect(lenker()).toEqual(['Kategori', 'Ansvarsområde']);
    expect(meldingUnder(kategori())).toBe(fraServeren('kategori'));
    expect(meldingUnder(ansvar())).toBe(fraServeren('ansvarsomrade'));
    expect(document.activeElement).toBe(kategori());
    expect(toppmelding()).toEqual([]);
  });

  it('står til verdien endres, også gjennom forlatt felt og et nytt «Lagre»', async () => {
    await lagreMedServerfeil('kategori');
    forlat(kategori());
    expect(meldingUnder(kategori())).toBe(fraServeren('kategori'));
    const ventende = utsatt();
    fetchMock.mockReturnValueOnce(ventende.lofte);
    fireEvent.click(lagre());
    expect(kallMed(fetchMock, 'POST')).toHaveLength(2);
    expect(meldingUnder(kategori())).toBe(fraServeren('kategori'));
    await act(async () => ventende.svar(skrivefeil()));
    skriv(kategori(), 'U');
    forlat(kategori());
    expect(meldingUnder(kategori())).toBeNull();
    expect(oppsummering()).toBeNull();
  });

  it('på sluttdato forsvinner når startdato endres', async () => {
    await lagreMedServerfeil('sluttdato');
    forlat(sluttdato());
    expect(meldingUnder(sluttdato())).toBe(fraServeren('sluttdato'));
    skriv(startdato(), '23.03.2026');
    forlat(startdato());
    expect(meldingUnder(sluttdato())).toBeNull();
    expect(oppsummering()).toBeNull();
  });

  it('etter ukjent utfall får første feilfelt fokus, med advarselen øverst, oppsummering og meldinger', async () => {
    const { nyttForsok } = await etterUkjentUtfall();
    fetchMock.mockResolvedValueOnce(serverfeilSvar('ansvarsomrade', 'kategori'));
    nyttForsok().focus();
    fireEvent.click(nyttForsok());
    await waitFor(() => expect(lenker()).toEqual(['Kategori', 'Ansvarsområde']));
    expect(document.activeElement).toBe(kategori());
    expect(meldingUnder(kategori())).toBe(fraServeren('kategori'));
    expect(toppmelding()).toEqual([TEKST.mislyktesEtterUkjent]);
    const topp = dialog().querySelector('.ny-aktivitet__melding')!;
    expect(topp.closest('[role="status"]')).toBeTruthy();
    expect(topp.compareDocumentPosition(oppsummering()!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    // Only the focused field repeats the warning for screen readers.
    expect(beskrivelse(kategori())).toContain(TEKST.mislyktesEtterUkjent);
    expect(beskrivelse(ansvar())).not.toContain(TEKST.mislyktesEtterUkjent);
  });

  it('en ny serverfeil etter ukjent utfall beholder advarselen og flytter fokus igjen', async () => {
    const { nyttForsok } = await etterUkjentUtfall();
    fetchMock.mockResolvedValueOnce(serverfeilSvar('kategori'));
    fireEvent.click(nyttForsok());
    await waitFor(() => expect(document.activeElement).toBe(kategori()));
    fetchMock.mockResolvedValueOnce(serverfeilSvar('tittel'));
    fireEvent.click(nyttForsok());
    await waitFor(() => expect(document.activeElement).toBe(tittel()));
    expect(toppmelding()).toEqual([TEKST.mislyktesEtterUkjent]);
    expect(beskrivelse(tittel())).toContain(TEKST.mislyktesEtterUkjent);
    expect(beskrivelse(kategori())).not.toContain(TEKST.mislyktesEtterUkjent);
  });

  it('advarselen følger ikke feltet videre til et neste forsøk uten feltfeil', async () => {
    const { nyttForsok } = await etterUkjentUtfall();
    fetchMock.mockResolvedValueOnce(serverfeilSvar('kategori'));
    fireEvent.click(nyttForsok());
    await waitFor(() => expect(beskrivelse(kategori())).toContain(TEKST.mislyktesEtterUkjent));
    fetchMock.mockResolvedValueOnce(skrivefeil());
    fireEvent.click(nyttForsok());
    await waitFor(() => expect(document.activeElement).not.toBe(kategori()));
    expect(toppmelding()).toEqual([TEKST.mislyktesEtterUkjent]);
    expect(beskrivelse(kategori())).not.toContain(TEKST.mislyktesEtterUkjent);
  });

  it.each([
    ['ikke funnet', 'ikke funnet', TEKST.ikkeFunnet],
    ['uavklart', 'uavklart', TEKST.uavklart],
  ] as const)('klientfeil etter ukjent utfall (%s): fokus til første felt, med advarselen i beskrivelsen', async (_navn, resultat, advarsel) => {
    const { nyttForsok } = await etterUkjentUtfall(resultat);
    skriv(kategori(), '');
    skriv(ansvar(), '');
    fireEvent.click(nyttForsok());
    expect(document.activeElement).toBe(kategori());
    expect(lenker()).toEqual(['Kategori', 'Ansvarsområde']);
    expect(toppmelding()).toEqual([advarsel]);
    expect(beskrivelse(kategori())).toContain(advarsel);
    expect(beskrivelse(ansvar())).not.toContain(advarsel);
  });

  it('klientfeil etter en bekreftet feil som fulgte et ukjent utfall gjentar den gjeldende advarselen', async () => {
    const { nyttForsok } = await etterUkjentUtfall();
    fetchMock.mockResolvedValueOnce(skrivefeil());
    fireEvent.click(nyttForsok());
    await waitFor(() => expect(toppmelding()).toEqual([TEKST.mislyktesEtterUkjent]));
    skriv(tittel(), '');
    fireEvent.click(nyttForsok());
    expect(document.activeElement).toBe(tittel());
    expect(beskrivelse(tittel())).toContain(TEKST.mislyktesEtterUkjent);
  });
});

const IKKE_LAGRET = 'Endringene du har gjort, blir ikke lagret.';
const KANSKJE_LAGRET =
  'Et tidligere lagringsforsøk kan likevel være lagret. Det som står i skjemaet, forsvinner. Kontroller planen etterpå.';

/** The explanation the confirmation shows, tied to its default choice. */
const forklaring = () => document.getElementById(fortsett().getAttribute('aria-describedby') ?? '')?.textContent;

const LUKKEMATER = [
  ['«Avbryt»', () => fireEvent.click(avbryt())],
  ['Esc', () => esc()],
] as const;

describe('«Forkaste endringene?»', () => {
  it.each(LUKKEMATER)('%s i et uendret skjema lukker direkte', (_navn, lukk) => {
    const { spion, utloser } = apne();
    skriv(tittel(), 'x');
    skriv(tittel(), '');
    forlat(tittel(), startdato);
    lukk();
    expect(lukket()).toBe(true);
    expect(spion.onLukk).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(utloser);
  });

  it.each(LUKKEMATER)('%s i et endret skjema spør i samme modal', (_navn, lukk) => {
    const { spion } = apne();
    const modal = dialog();
    skriv(merknader(), ' ');
    lukk();
    expect(screen.getAllByRole('dialog')).toEqual([modal]);
    expect(bekreftelsen()).toBe(modal);
    expect(forklaring()).toBe(IKKE_LAGRET);
    const knapper = within(modal).getAllByRole('button');
    expect(knapper.map((k) => k.textContent)).toEqual(['Fortsett redigeringen', 'Forkast endringene']);
    expect(knapper[0]!.classList.contains('button--primary')).toBe(true);
    expect(knapper[1]!.classList.contains('button--secondary')).toBe(true);
    expect(document.activeElement).toBe(fortsett());
    // The form stays, hidden, and Tab does not reach it.
    const form = modal.querySelector('form')!;
    expect(form.closest('[hidden]')).not.toBeNull();
    expect(form.closest('[hidden]')!.classList.contains('ny-aktivitet')).toBe(false);
    fireEvent.keyDown(fortsett(), { key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(knapper[1]);
    fireEvent.keyDown(knapper[1]!, { key: 'Tab' });
    expect(document.activeElement).toBe(fortsett());
    expect(spion.onLukk).not.toHaveBeenCalled();
  });

  it('uten fokusert kontroll får tittelfeltet fokus etter «Fortsett redigeringen»', () => {
    apne();
    skriv(ansvar(), '2. lag');
    (document.activeElement as HTMLElement).blur();
    esc();
    fireEvent.click(fortsett());
    expect(document.activeElement).toBe(tittel());
  });

  it.each([
    ['«Fortsett redigeringen»', () => fireEvent.click(fortsett())],
    ['Esc', () => esc()],
  ])('%s gir skjemaet tilbake med verdier, meldinger og fokus', (_navn, velg) => {
    apne();
    skriv(ansvar(), '2. lag');
    forlat(tittel(), ansvar);
    esc();
    velg();
    expect(bekreftelsen()).toBeNull();
    expect(ansvar().value).toBe('2. lag');
    expect(meldingUnder(tittel())).toBe(MANGLER_TITTEL);
    expect(document.activeElement).toBe(ansvar());
  });

  it('Esc fra et felt regnes ikke som at feltet forlates', () => {
    apne();
    skriv(ansvar(), '2. lag');
    fokuser(tittel());
    esc();
    fireEvent.click(fortsett());
    expect(document.activeElement).toBe(tittel());
    expect(screen.queryByText(/^! (Manglende|Ugyldig|Sluttdato|Merknaden)/)).toBeNull();
    fokuser(ansvar());
    expect(meldingUnder(tittel())).toBe(MANGLER_TITTEL);
  });

  it('gir fokus til «Tittel» når elementet fra før ikke finnes lenger', async () => {
    const { svarPlan } = await lagreMedUkjentUtfall();
    fokuser(hentKnapp()!);
    esc();
    await svarPlan([gammel]);
    expect(document.activeElement).toBe(fortsett());
    fireEvent.click(fortsett());
    expect(hentKnapp()).toBeNull();
    expect(toppmelding()).toEqual([TEKST.ikkeFunnet]);
    expect(document.activeElement).toBe(tittel());
  });

  it('«Forkast endringene» lukker uten kall, med fokus til utløseren', () => {
    const { spion, utloser } = apne();
    fyll();
    esc();
    forkast();
    expect(lukket()).toBe(true);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(spion.onPlanEndret).not.toHaveBeenCalled();
    expect(spion.onLukk).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(utloser);
  });

  it('en holdt Enter veksler ikke mellom «Avbryt» og bekreftelsen', () => {
    apne();
    fyll();
    expect(fireEvent.keyDown(avbryt(), { key: 'Enter', repeat: true })).toBe(false);
    fireEvent.click(avbryt());
    for (const knapp of within(bekreftelsen()!).getAllByRole('button')) {
      expect(fireEvent.keyDown(knapp, { key: 'Enter', repeat: true })).toBe(false);
      expect(fireEvent.keyDown(knapp, { key: 'Enter' })).toBe(true);
    }
  });

  it.each(['Lagre', 'Lagre likevel'])('en holdt Enter bruker ikke «%s» når fokus kommer tilbake dit', async (navn) => {
    if (navn === 'Lagre') {
      apne();
      fyll();
    } else {
      await etterUkjentUtfall('uavklart');
    }
    const knapp = screen.getByRole('button', { name: navn });
    fokuser(knapp);
    esc();
    fireEvent.click(fortsett());
    expect(document.activeElement).toBe(knapp);
    // The default action of Enter on a button is a click; repeats must not give one.
    expect(fireEvent.keyDown(knapp, { key: 'Enter', repeat: true })).toBe(false);
    expect(fireEvent.keyDown(knapp, { key: 'Enter' })).toBe(true);
  });

  it('Esc med åpen datovelger lukker bare velgeren', () => {
    apne();
    fyll();
    fireEvent.click(velgerknapper()[0]!);
    esc();
    expect(datovelger()).toBeNull();
    expect(bekreftelsen()).toBeNull();
    expect(dialog()).toBeTruthy();
  });

  it.each([
    ['mens planen hentes', async () => void (await lagreMedUkjentUtfall())],
    [
      'når hentingen har feilet',
      async () => {
        const { henting } = await lagreMedUkjentUtfall();
        await act(async () => henting.brudd(new TypeError('brudd')));
      },
    ],
    ['etter «ikke funnet»', async () => void (await etterUkjentUtfall())],
    [
      'etter en senere bekreftet feil',
      async () => {
        const { nyttForsok } = await etterUkjentUtfall();
        fetchMock.mockResolvedValueOnce(skrivefeil());
        fireEvent.click(nyttForsok());
        await waitFor(() => expect(toppmelding()).toEqual([TEKST.mislyktesEtterUkjent]));
      },
    ],
  ])('etter ukjent utfall (%s) sier spørsmålet at forsøket kan være lagret', async (_navn, oppsett) => {
    await oppsett();
    for (const [, lukk] of LUKKEMATER) {
      lukk();
      expect(forklaring()).toBe(KANSKJE_LAGRET);
      expect(bekreftelsen()!.textContent).not.toContain('blir ikke lagret');
      fireEvent.click(fortsett());
    }
  });

  it('en holdt Enter bruker ikke «Hent planen på nytt», som fokus kan gå tilbake til', async () => {
    const { henting } = await lagreMedUkjentUtfall();
    await act(async () => henting.brudd(new TypeError('brudd')));
    expect(fireEvent.keyDown(hentKnapp()!, { key: 'Enter', repeat: true })).toBe(false);
    expect(fireEvent.keyDown(hentKnapp()!, { key: 'Enter' })).toBe(true);
  });

  it('lukkes modalen som ved lagret når utfallet avklares som lagret imens', async () => {
    const { spion, utloser, svarPlan } = await lagreMedUkjentUtfall();
    esc();
    await svarPlan([gammel, aktivitet(9)]);
    await waitFor(() => expect(lukket()).toBe(true));
    expect(spion.onLagret).toHaveBeenCalledExactlyOnceWith(aktivitet(9));
    expect(spion.onLukk).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(utloser);
  });
});
