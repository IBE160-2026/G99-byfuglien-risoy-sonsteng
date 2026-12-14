/**
 * Editing an activity, F3 → F4 → F3 in the same modal (Story 2.5), with the rows
 * of the I/O matrix. The harness stands in for App: it owns the plan and the
 * open activity. App.test.tsx covers the real connection and the views behind.
 */
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { StrictMode, useRef, useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AktivitetModal } from '../../client/src/aktivitet/AktivitetModal';
import { AktivitetSkjema, useSkjemaramme } from '../../client/src/aktivitet/AktivitetSkjema';
import { useApenAktivitet } from '../../client/src/aktivitet/useApenAktivitet';
import type { Aktivitet, AktivitetInput } from '../../shared/api';
import { KLIENT_FRIST_MS } from '../../shared/grenser';
import { aktivitet, avbrytUbesvarteKall, jsonSvar, kallMed, stubFetch, tekstSvar, utenSvar, utsatt, type FetchMock } from './fakeApi';

const TEKST = {
  lagret: 'Endringene er lagret.',
  mislyktes: 'Lagringsforsøket mislyktes. Prøv igjen.',
  usikker: 'Aktiviteten kan være lagret. Kontroller planen før du prøver igjen.',
  ikkeFunnet:
    'Endringene finnes ikke i planen nå. Kontroller aktiviteten før du lagrer på nytt: et kall uten svar kan bli lagret senere.',
  uavklart: 'Det kan ikke avgjøres om endringene ble lagret. Kontroller aktiviteten i planen før du eventuelt lagrer på nytt.',
  hentingFeilet: 'Fikk ikke hentet planen. Kontroller at appen kjører, og velg «Hent planen på nytt».',
  mislyktesEtterUkjent:
    'Det siste lagringsforsøket mislyktes. Et tidligere forsøk kan likevel være lagret. Kontroller planen før du prøver igjen.',
  ikkeLagret: 'Endringene du har gjort, blir ikke lagret.',
  tidligereKanVaereLagret: 'Et tidligere lagringsforsøk kan likevel ha blitt lagret.',
  uavklartBorte: 'Det kan ikke avgjøres om endringene ble lagret.',
  borte: 'Aktiviteten finnes ikke lenger i planen og kan ikke lagres. Du kan kopiere fra feltene før du lukker skjemaet.',
  kanskjeLagret:
    'Et tidligere lagringsforsøk kan likevel være lagret. Det som står i skjemaet, forsvinner. Kontroller planen etterpå.',
};

const kurs: Aktivitet = aktivitet(1, {
  tittel: 'Førstehjelpskurs',
  startdato: '2026-03-18',
  sluttdato: '2026-03-18',
  kategori: 'U',
  ansvarsomrade: 'Fiktivt lag',
  merknader: 'Første avsnitt.\n\nAndre avsnitt.',
});
const annen: Aktivitet = aktivitet(2, { tittel: 'Månedsmøte', kategori: 'M' });
const nyttKurs: Aktivitet = { ...kurs, tittel: 'Nytt kurs' };

/** The stored fields of an activity, as a write call sends them. */
function somInput({ id: _id, ...felter }: Aktivitet): AktivitetInput {
  return felter;
}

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

const onPlanEndret = vi.fn<(liste: Aktivitet[]) => void>();

function Prove({ start }: { start: Aktivitet[] }) {
  const [aktiviteter, setAktiviteter] = useState(start);
  const modal = useApenAktivitet(aktiviteter);
  const oppdater = (liste: Aktivitet[]) => {
    setAktiviteter(liste);
    onPlanEndret(liste);
  };
  return (
    <>
      <h1 tabIndex={-1} data-fokusmaal="maned">
        Måned
      </h1>
      <button type="button" onClick={(e) => modal.apneAktivitet(kurs.id, e.currentTarget)}>
        Åpne
      </button>
      {modal.apen && (
        <AktivitetModal
          {...modal.apen}
          onVisning={modal.byttVisning}
          onLukk={modal.lukk}
          onSlettet={() => {}}
          onSlettetEtterLukking={() => {}}
          ukjenteSlettinger={new Map()}
          idag="2026-03-02"
          startmaned={{ ar: 2026, maned: 3 }}
          aktiviteter={aktiviteter}
          onPlanEndret={oppdater}
          startHenting={() => oppdater}
        />
      )}
    </>
  );
}

const dialog = () => screen.getByRole('dialog');
const dialognavn = () => dialog().querySelector('h2')!.textContent;
const knapp = (name: string) => screen.getByRole('button', { name });
const finnKnapp = (name: string) => screen.queryByRole('button', { name });
const rediger = () => knapp('Rediger');
const lagre = () => knapp('Lagre');
const avbryt = () => knapp('Avbryt');
const felt = (etikett: RegExp) => within(dialog()).getByLabelText<HTMLInputElement>(etikett);
const tittel = () => felt(/^Tittel/);
const skriv = (etikett: RegExp, verdi: string) => fireEvent.change(felt(etikett), { target: { value: verdi } });
const esc = () => fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' });
const feltene = () => [...dialog().querySelectorAll('dd')].map((el) => el.textContent);
const live = () => dialog().querySelector<HTMLElement>('.aktivitetsmodal__melding')!;
const toppmelding = () => [...(dialog().querySelector('.ny-aktivitet__melding')?.querySelectorAll('p') ?? [])].map((p) => p.textContent);
const puts = () => kallMed(fetchMock, 'PUT');
const gets = () => kallMed(fetchMock, 'GET');
const sendt = (nr = 0) => JSON.parse(String(puts()[nr]![1]?.body)) as AktivitetInput;
const planSvar = (...aktiviteter: Aktivitet[]) => jsonSvar(200, { aktiviteter });
const feilsvar = (status: number, code: string, message = 'Fra serveren.', details?: unknown) =>
  jsonSvar(status, { code, message, ...(details !== undefined && { details }) });

function apne(start: Aktivitet[] = [kurs, annen]) {
  onPlanEndret.mockReset();
  render(
    <StrictMode>
      <Prove start={start} />
    </StrictMode>,
  );
  fireEvent.click(knapp('Åpne'));
}

function apneSkjema(start?: Aktivitet[]) {
  apne(start);
  fireEvent.click(rediger());
}

/** Changes the title and chooses «Lagre». */
function lagreNyTittel() {
  skriv(/^Tittel/, 'Nytt kurs');
  fireEvent.click(lagre());
}

const erLagret = () => waitFor(() => expect(live().textContent).toBe(TEKST.lagret));

describe('F3 → «Rediger»', () => {
  it('bytter innholdet i samme modal til skjemaet med de lagrede verdiene og fokus på «Tittel», uten kall', () => {
    apne();
    const modalen = dialog();
    fireEvent.click(rediger());
    expect(screen.getAllByRole('dialog')).toHaveLength(1);
    expect(dialog()).toBe(modalen);
    expect(dialognavn()).toBe('Aktivitetsdetaljer › Rediger');
    expect(tittel().value).toBe('Førstehjelpskurs');
    expect(felt(/^Startdato/).value).toBe('18.03.2026');
    expect(felt(/^Sluttdato/).value).toBe('18.03.2026');
    expect(felt(/^Kategori/).value).toBe('U');
    expect(felt(/^Ansvarsområde/).value).toBe('Fiktivt lag');
    expect(felt(/^Merknader/).value).toBe('Første avsnitt.\n\nAndre avsnitt.');
    expect(document.activeElement).toBe(tittel());
    expect(lagre().getAttribute('aria-disabled')).toBeNull();
    expect(lagre().hasAttribute('disabled')).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('en holdt Enter på «Rediger» gjør ingenting', () => {
    apne();
    expect(fireEvent.keyDown(rediger(), { key: 'Enter', repeat: true })).toBe(false);
  });

  it('datovelgeren åpner på aktivitetens dato, og på vist måned når feltet tømmes', () => {
    apneSkjema([{ ...kurs, startdato: '2026-07-01', sluttdato: '2026-07-01' }]);
    fireEvent.click(knapp('Åpne datovelger for startdato'));
    expect(dialog().querySelector('.datovelger')!.textContent).toMatch(/juli 2026/i);
    fireEvent.click(knapp('Åpne datovelger for startdato'));
    fireEvent.change(within(dialog()).getByLabelText(/^Startdato/), { target: { value: '' } });
    fireEvent.click(knapp('Åpne datovelger for startdato'));
    expect(dialog().querySelector('.datovelger')!.textContent).toMatch(/mars 2026/i);
  });
});

describe('lagret', () => {
  it('sender PUT med AktivitetInput og viser F3 med nye verdier, «Endringene er lagret.» og fokus på «Rediger»', async () => {
    fetchMock.mockImplementationOnce(async (_url, init) => jsonSvar(200, { id: kurs.id, ...JSON.parse(String(init?.body)) }));
    apneSkjema();
    const modalen = dialog();
    const omrade = live();
    expect(omrade.getAttribute('aria-live')).toBe('polite');
    expect(omrade.textContent).toBe('');
    skriv(/^Startdato/, '25.03.2026');
    skriv(/^Sluttdato/, '25.03.2026');
    skriv(/^Merknader/, 'Flyttet en uke.');
    fireEvent.click(lagre());
    await waitFor(() => expect(finnKnapp('Rediger')).not.toBeNull());

    const ny = { ...kurs, startdato: '2026-03-25', sluttdato: '2026-03-25', merknader: 'Flyttet en uke.' };
    expect(puts()).toHaveLength(1);
    expect(puts()[0]![0]).toBe(`/api/activities/${kurs.id}`);
    expect(sendt()).toEqual(somInput(ny));
    expect(dialog()).toBe(modalen);
    expect(dialognavn()).toBe('Aktivitetsdetaljer');
    expect(feltene()).toEqual(['Førstehjelpskurs', '25.03.2026', '25.03.2026', 'U – Utdanning og trening', 'Fiktivt lag', 'Flyttet en uke.']);
    // The same live region as before the text came, so it is announced.
    expect(live()).toBe(omrade);
    expect(omrade.textContent).toBe(TEKST.lagret);
    expect(document.activeElement).toBe(rediger());
    // B21: the message stands right after the details and their buttons, not above the fields.
    expect(omrade.previousElementSibling).toBe(rediger().closest('.aktivitetsdetaljer'));
    expect(omrade.nextElementSibling).toBeNull();
    expect(rediger().compareDocumentPosition(omrade) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(dialog().querySelector('dl')!.compareDocumentPosition(omrade) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(onPlanEndret).toHaveBeenLastCalledWith([ny, annen]);
    expect(gets()).toHaveLength(0);
  });

  it('«Lagre» uten endringer sender PUT som ellers', async () => {
    fetchMock.mockResolvedValueOnce(jsonSvar(200, kurs));
    apneSkjema();
    fireEvent.click(lagre());
    await erLagret();
    expect(sendt()).toEqual(somInput(kurs));
  });

  it.each([
    ['en tømt merknad', ''],
    ['en merknad på nøyaktig 5 000 tegn', 'a'.repeat(5000)],
  ])('lagrer %s', async (_navn, merknader) => {
    fetchMock.mockResolvedValueOnce(jsonSvar(200, { ...kurs, merknader }));
    apneSkjema();
    skriv(/^Merknader/, merknader);
    fireEvent.click(lagre());
    await erLagret();
    expect(sendt().merknader).toBe(merknader);
  });

  it('meldingen forsvinner når «Rediger» velges igjen, og skjemaet har de nye verdiene', async () => {
    fetchMock.mockResolvedValueOnce(jsonSvar(200, nyttKurs));
    apneSkjema();
    lagreNyTittel();
    await erLagret();
    fireEvent.click(rediger());
    expect(live().textContent).toBe('');
    expect(tittel().value).toBe('Nytt kurs');
    // No changes compared with what is stored now.
    fireEvent.click(avbryt());
    expect(document.activeElement).toBe(rediger());
    expect(live().textContent).toBe('');
  });
});

describe('ugyldig i skjemaet', () => {
  it.each<[string, RegExp, string, string]>([
    ['tom tittel', /^Tittel/, '', 'Tittel'],
    ['tittel med bare mellomrom', /^Tittel/, '   ', 'Tittel'],
    ['ansvarsområde med bare mellomrom', /^Ansvarsområde/, '   ', 'Ansvarsområde'],
    ['sluttdato før startdato', /^Sluttdato/, '17.03.2026', 'Sluttdato'],
    ['merknad på 5 001 tegn', /^Merknader/, 'a'.repeat(5001), 'Merknader'],
  ])('%s: ingen PUT, oppsummering og fokus på feltet', (_navn, etikett, verdi, lenke) => {
    apneSkjema();
    skriv(etikett, verdi);
    fireEvent.click(lagre());
    const oppsummering = dialog().querySelector<HTMLElement>('.feiloppsummering')!;
    expect(within(oppsummering).getAllByRole('link').map((a) => a.textContent)).toEqual([lenke]);
    expect(document.activeElement).toBe(felt(etikett));
    expect(dialog().textContent).toMatch(/! (Manglende|Ugyldig|Sluttdato|Merknaden)/);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(onPlanEndret).not.toHaveBeenCalled();
  });
});

describe('lagrede verdier appen ikke kan lese', () => {
  it.each<[string, Partial<Aktivitet>, RegExp, string, string]>([
    ['datoen 2026-02-30', { startdato: '2026-02-30' }, /^Startdato/, '2026-02-30', 'Startdato'],
    ['en dato som ikke er en dato', { startdato: 'snart' }, /^Startdato/, 'snart', 'Startdato'],
    // The drop-down has no option for the code, so it shows «Velg kategori».
    ['en ukjent kategori', { kategori: 'X' }, /^Kategori/, '', 'Kategori'],
  ])('%s: «Lagre» gir feil på feltet og ingen PUT', (_navn, endring, etikett, vist, lenke) => {
    apneSkjema([{ ...kurs, ...endring }]);
    expect(felt(etikett).value).toBe(vist);
    fireEvent.click(lagre());
    const oppsummering = dialog().querySelector<HTMLElement>('.feiloppsummering')!;
    expect(within(oppsummering).getAllByRole('link').map((a) => a.textContent)).toEqual([lenke]);
    expect(document.activeElement).toBe(felt(etikett));
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('en dato lagret som dd.mm.åååå godtas og sendes som ÅÅÅÅ-MM-DD', async () => {
    fetchMock.mockResolvedValueOnce(jsonSvar(200, kurs));
    apneSkjema([{ ...kurs, startdato: '18.03.2026' }]);
    fireEvent.click(lagre());
    await erLagret();
    expect(sendt().startdato).toBe('2026-03-18');
  });
});

describe('skjemarammen', () => {
  function Ramme() {
    const ramme = useSkjemaramme();
    const [vis, setVis] = useState(true);
    const tittelRef = useRef<HTMLInputElement>(null);
    return (
      <>
        <output>{`bekrefter=${ramme.bekrefter} lagrer=${ramme.lagrer}`}</output>
        <button type="button" onClick={() => setVis(false)}>
          Fjern
        </button>
        {vis && (
          <AktivitetSkjema
            ref={ramme.skjema}
            onRamme={ramme.onRamme}
            startverdier={{ ...somInput(kurs), startdato: '18.03.2026', sluttdato: '18.03.2026' }}
            tittelRef={tittelRef}
            idag="2026-03-02"
            aktiviteter={[kurs]}
            startHenting={() => () => {}}
            kall={{ url: `/api/activities/${kurs.id}`, metode: 'PUT', forventetStatus: 200 }}
            avklar={() => ({ utfall: 'uavklart' })}
            tekster={{ ikkeFunnet: '', uavklart: '' }}
            servermeldingVed={[]}
            onBekreftet={() => {}}
            onFunnetLagret={() => {}}
            onLukk={() => {}}
          />
        )}
      </>
    );
  }

  it.each([
    [
      'bekreftelsen vises',
      'bekrefter=true lagrer=false',
      () => {
        fireEvent.change(screen.getByLabelText(/^Tittel/), { target: { value: 'Nytt kurs' } });
        fireEvent.click(avbryt());
      },
    ],
    ['lagring pågår', 'bekrefter=false lagrer=true', () => fireEvent.click(lagre())],
  ])('nullstilles når skjemaet fjernes mens %s', (_navn, forFjerning, gjor) => {
    fetchMock.mockImplementation(utenSvar);
    render(
      <StrictMode>
        <Ramme />
      </StrictMode>,
    );
    gjor();
    expect(document.querySelector('output')!.textContent).toBe(forFjerning);
    fireEvent.click(knapp('Fjern'));
    expect(document.querySelector('output')!.textContent).toBe('bekrefter=false lagrer=false');
  });
});

describe('«Avbryt» og Esc', () => {
  const MATER: [string, () => void][] = [
    ['«Avbryt»', () => fireEvent.click(avbryt())],
    ['Esc', esc],
  ];

  it.each(MATER)('%s uten endringer gir F3 direkte, med fokus på «Rediger»', (_navn, lukk) => {
    apneSkjema();
    const modalen = dialog();
    lukk();
    expect(dialog()).toBe(modalen);
    expect(dialognavn()).toBe('Aktivitetsdetaljer');
    expect(feltene()[0]).toBe('Førstehjelpskurs');
    expect(document.activeElement).toBe(rediger());
    expect(live().textContent).toBe('');
  });

  it.each(MATER)('%s med endringer spør «Forkaste endringene?»; Esc og «Fortsett redigeringen» beholder verdiene', (_navn, lukk) => {
    apneSkjema();
    skriv(/^Tittel/, 'Nytt kurs');
    lukk();
    expect(dialognavn()).toBe('Forkaste endringene?');
    expect(dialog().textContent).toContain(TEKST.ikkeLagret);
    const fortsett = knapp('Fortsett redigeringen');
    expect(document.activeElement).toBe(fortsett);
    expect(fortsett.compareDocumentPosition(knapp('Forkast endringene')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    esc();
    expect(dialognavn()).toBe('Aktivitetsdetaljer › Rediger');
    expect(tittel().value).toBe('Nytt kurs');
    lukk();
    fireEvent.click(knapp('Fortsett redigeringen'));
    expect(tittel().value).toBe('Nytt kurs');
  });

  it('forkasting gir F3 uendret, fokus på «Rediger» og ingen melding', () => {
    apneSkjema();
    skriv(/^Tittel/, 'Nytt kurs');
    fireEvent.click(avbryt());
    fireEvent.click(knapp('Forkast endringene'));
    expect(dialognavn()).toBe('Aktivitetsdetaljer');
    expect(feltene()[0]).toBe('Førstehjelpskurs');
    expect(document.activeElement).toBe(rediger());
    expect(live().textContent).toBe('');
    fireEvent.click(rediger());
    expect(dialognavn()).toBe('Aktivitetsdetaljer › Rediger');
    expect(tittel().value).toBe('Førstehjelpskurs');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('Esc i F3 etter redigering lukker modalen med fokus på utløseren', () => {
    apneSkjema();
    fireEvent.click(avbryt());
    esc();
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(knapp('Åpne'));
  });
});

describe('lagring pågår', () => {
  it('sender ingen ny PUT ved Enter eller klikk, og Esc og «Avbryt» lukker ikke', () => {
    fetchMock.mockImplementation(utenSvar);
    apneSkjema();
    lagreNyTittel();
    fireEvent.click(lagre());
    fireEvent.submit(dialog().querySelector('form')!);
    esc();
    fireEvent.click(avbryt());
    expect(dialognavn()).toBe('Aktivitetsdetaljer › Rediger');
    expect(tittel().value).toBe('Nytt kurs');
    expect(puts()).toHaveLength(1);
  });
});

describe('bekreftet feil', () => {
  it.each([
    ['STORE_WRITE_FAILED', 500, [TEKST.mislyktes]],
    ['STORE_CORRUPT', 500, [TEKST.mislyktes, 'Fra serveren.']],
  ])('%s: F4 beholdes med verdiene, med melding øverst', async (code, status, melding) => {
    fetchMock.mockResolvedValueOnce(feilsvar(status, code));
    apneSkjema();
    lagreNyTittel();
    await waitFor(() => expect(toppmelding()).toEqual(melding));
    expect(dialognavn()).toBe('Aktivitetsdetaljer › Rediger');
    expect(tittel().value).toBe('Nytt kurs');
    expect(live().textContent).toBe('');
    expect(onPlanEndret).not.toHaveBeenCalled();
    expect(gets()).toHaveLength(0);
  });
});

describe('aktiviteten finnes ikke lenger', () => {
  /** Nothing invites another attempt: no «Prøv igjen», «Lagre» is unavailable and the fields only readable. */
  function erSperret(navn = 'Lagre') {
    expect(dialog().textContent).not.toContain('Prøv igjen');
    expect(knapp(navn).getAttribute('aria-disabled')).toBe('true');
    expect(dialog().textContent).toContain(TEKST.borte);
    expect(tittel().readOnly).toBe(true);
    expect(tittel().value).toBe('Nytt kurs');
    const antall = puts().length;
    fireEvent.click(knapp(navn));
    fireEvent.submit(dialog().querySelector('form')!);
    expect(puts()).toHaveLength(antall);
  }

  it('B21: meldingen rulles til synlig område uten å flytte fokus fra «Rediger»', async () => {
    const rull = vi.fn();
    HTMLElement.prototype.scrollIntoView = rull;
    try {
      fetchMock.mockImplementationOnce(async (_url, init) => jsonSvar(200, { id: kurs.id, ...JSON.parse(String(init?.body)) }));
      apneSkjema();
      expect(rull).not.toHaveBeenCalled();
      skriv(/^Merknader/, 'Endret.');
      fireEvent.click(lagre());
      await waitFor(() => expect(live().textContent).toBe(TEKST.lagret));
      expect(rull).toHaveBeenCalledTimes(1);
      expect(rull.mock.contexts[0]).toBe(live().querySelector('p'));
      expect(rull).toHaveBeenCalledWith({ block: 'nearest' });
      expect(document.activeElement).toBe(rediger());
    } finally {
      delete (HTMLElement.prototype as { scrollIntoView?: unknown }).scrollIntoView;
    }
  });

  it('404 NOT_FOUND: serverens melding uten oppfordring til nytt forsøk, og aktiviteten ut av planen', async () => {
    fetchMock.mockResolvedValueOnce(feilsvar(404, 'NOT_FOUND'));
    apneSkjema();
    lagreNyTittel();
    await waitFor(() => expect(toppmelding()).toEqual(['Fra serveren.']));
    expect(onPlanEndret).toHaveBeenLastCalledWith([annen]);
    expect(dialognavn()).toBe('Aktivitetsdetaljer › Rediger');
    erSperret();
    fireEvent.click(avbryt());
    fireEvent.click(knapp('Forkast endringene'));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(finnKnapp('Rediger')).toBeNull();
  });

  it('borte i planen etter ukjent utfall: «Lagre» (ikke «Lagre likevel») er utilgjengelig, med synlig årsak (B22)', async () => {
    fetchMock.mockResolvedValueOnce(tekstSvar(502, '<html>'));
    fetchMock.mockResolvedValueOnce(planSvar(annen));
    apneSkjema();
    lagreNyTittel();
    await waitFor(() => expect(toppmelding()).toEqual([TEKST.uavklartBorte]));
    expect(finnKnapp('Lagre likevel')).toBeNull();
    erSperret('Lagre');
    expect(dialog().textContent).toContain(TEKST.borte);
  });
});

describe('ukjent utfall', () => {
  /** An unreadable answer to the PUT; `henting` answers the fetch of the plan. */
  async function ukjent(henting: Response) {
    fetchMock.mockResolvedValueOnce(tekstSvar(502, '<html>'));
    fetchMock.mockResolvedValueOnce(henting);
    apneSkjema();
    lagreNyTittel();
    await waitFor(() => expect(gets()).toHaveLength(1));
  }

  const ikkeFunnet = () => waitFor(() => expect(toppmelding()).toEqual([TEKST.ikkeFunnet]));

  it('lagret: den hentede planen har de innsendte verdiene, og det behandles som vellykket', async () => {
    await ukjent(planSvar(nyttKurs, annen));
    await erLagret();
    expect(feltene()[0]).toBe('Nytt kurs');
    expect(document.activeElement).toBe(rediger());
    expect(puts()).toHaveLength(1);
    expect(sendt()).toEqual(somInput(nyttKurs));
  });

  it('ikke funnet: gamle verdier og ellers uendret plan gir nytt forsøk med «Lagre»', async () => {
    await ukjent(planSvar(kurs, annen));
    await ikkeFunnet();
    expect(tittel().value).toBe('Nytt kurs');
    expect(live().textContent).toBe('');
    expect(puts()).toHaveLength(1);
    fetchMock.mockResolvedValueOnce(jsonSvar(200, nyttKurs));
    fireEvent.click(lagre());
    await erLagret();
    expect(puts()).toHaveLength(2);
  });

  it.each<[string, Aktivitet[]]>([
    ['aktiviteten er endret', [{ ...kurs, tittel: 'Endret i en annen fane' }, annen]],
    ['planen har andre endringer', [kurs]],
  ])('uavklart når %s: skjemaet står, og et nytt forsøk må bekreftes', async (_navn, etter) => {
    await ukjent(planSvar(...etter));
    await waitFor(() => expect(toppmelding()).toEqual([TEKST.uavklart]));
    expect(dialognavn()).toBe('Aktivitetsdetaljer › Rediger');
    expect(tittel().value).toBe('Nytt kurs');
    expect(finnKnapp('Lagre')).toBeNull();
    fireEvent.submit(dialog().querySelector('form')!);
    expect(puts()).toHaveLength(1);
    if (!etter.some((a) => a.id === kurs.id)) return;
    fetchMock.mockResolvedValueOnce(feilsvar(404, 'NOT_FOUND'));
    fireEvent.click(knapp('Lagre likevel'));
    await waitFor(() => expect(toppmelding()).toEqual([TEKST.tidligereKanVaereLagret, 'Fra serveren.']));
    expect(puts()).toHaveLength(2);
  });

  it('sperrer «Lagre» til planen er hentet, med «Hent planen på nytt», uten ny PUT', async () => {
    await ukjent(tekstSvar(502, '<html>'));
    await waitFor(() => expect(toppmelding()).toEqual([TEKST.usikker, TEKST.hentingFeilet]));
    expect(lagre().getAttribute('aria-disabled')).toBe('true');
    fireEvent.click(lagre());
    expect(puts()).toHaveLength(1);
    fetchMock.mockResolvedValueOnce(planSvar(nyttKurs, annen));
    fireEvent.click(knapp('Hent planen på nytt'));
    await erLagret();
    expect(puts()).toHaveLength(1);
  });

  it('uten svar innen fristen er utfallet ukjent, og kallet gjentas ikke', async () => {
    vi.useFakeTimers();
    fetchMock.mockImplementationOnce(utenSvar);
    fetchMock.mockResolvedValueOnce(planSvar(kurs, annen));
    apneSkjema();
    lagreNyTittel();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(KLIENT_FRIST_MS);
    });
    expect(toppmelding()).toEqual([TEKST.ikkeFunnet]);
    expect(puts()).toHaveLength(1);
  });

  it.each([
    ['STORE_WRITE_FAILED', 500, [TEKST.mislyktesEtterUkjent]],
    ['STORE_CORRUPT', 500, [TEKST.mislyktesEtterUkjent, 'Fra serveren.']],
  ])('en senere bekreftet feil (%s) nevner fortsatt at et tidligere forsøk kan være lagret', async (code, status, melding) => {
    await ukjent(planSvar(kurs, annen));
    await ikkeFunnet();
    fetchMock.mockResolvedValueOnce(feilsvar(status, code));
    fireEvent.click(lagre());
    await waitFor(() => expect(toppmelding()).toEqual(melding));
  });

  it('serverens feltfeil etterpå flytter fokus til første feil og beholder advarselen for skjermleser', async () => {
    await ukjent(planSvar(kurs, annen));
    await ikkeFunnet();
    fetchMock.mockResolvedValueOnce(
      feilsvar(400, 'VALIDATION_FAILED', 'Fra serveren.', { felt: { tittel: { status: 'ugyldig', arsak: 'er ikke tillatt' } } }),
    );
    fireEvent.click(lagre());
    await waitFor(() => expect(toppmelding()).toEqual([TEKST.mislyktesEtterUkjent]));
    expect(document.activeElement).toBe(tittel());
    expect(dialog().querySelector('.feiloppsummering')).not.toBeNull();
    const beskrevet = tittel().getAttribute('aria-describedby')!.split(' ').map((id) => document.getElementById(id)?.textContent);
    expect(beskrevet).toContain(TEKST.mislyktesEtterUkjent);
  });

  it('klientfeil etterpå gir feltet fokus, med advarselen for skjermleser og uten nytt skrivekall', async () => {
    await ukjent(planSvar(kurs, annen));
    await ikkeFunnet();
    skriv(/^Tittel/, '');
    fireEvent.click(lagre());
    expect(document.activeElement).toBe(tittel());
    expect(toppmelding()).toEqual([TEKST.ikkeFunnet]);
    const beskrevet = tittel().getAttribute('aria-describedby')!.split(' ').map((id) => document.getElementById(id)?.textContent);
    expect(beskrevet).toContain(TEKST.ikkeFunnet);
    expect(puts()).toHaveLength(1);
  });

  it('forkasting etterpå sier at et forsøk kan være lagret, og F3 viser planen slik den er', async () => {
    await ukjent(planSvar(kurs, annen));
    await ikkeFunnet();
    fireEvent.click(avbryt());
    expect(dialog().textContent).toContain(TEKST.kanskjeLagret);
    expect(dialog().textContent).not.toContain(TEKST.ikkeLagret);
    fireEvent.click(knapp('Forkast endringene'));
    expect(feltene()[0]).toBe('Førstehjelpskurs');
    expect(live().textContent).toBe('');
    expect(document.activeElement).toBe(rediger());
  });
});

describe('aktiviteten forsvinner fra planen mens F4 er åpen', () => {
  /** An unknown outcome after which the fetched plan lacks the activity. */
  async function borte(endring: () => void) {
    fetchMock.mockRejectedValueOnce(new TypeError('brudd'));
    fetchMock.mockResolvedValueOnce(planSvar(annen));
    apneSkjema();
    endring();
    fireEvent.click(lagre());
    await waitFor(() => expect(toppmelding()).toEqual([TEKST.uavklartBorte]));
  }

  const forventLukket = () => {
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(knapp('Åpne'));
    expect(document.querySelector('[inert]')).toBeNull();
  };

  it('modalen blir stående med brukerens verdier', async () => {
    await borte(() => skriv(/^Tittel/, 'Nytt kurs'));
    expect(dialognavn()).toBe('Aktivitetsdetaljer › Rediger');
    expect(tittel().value).toBe('Nytt kurs');
  });

  it('forkasting lukker modalen, og fokus går tilbake', async () => {
    await borte(() => skriv(/^Tittel/, 'Nytt kurs'));
    fireEvent.click(avbryt());
    expect(dialognavn()).toBe('Forkaste endringene?');
    fireEvent.click(knapp('Forkast endringene'));
    forventLukket();
  });

  it('avbrudd uten endringer lukker også modalen', async () => {
    await borte(() => {});
    fireEvent.click(avbryt());
    forventLukket();
  });
});
