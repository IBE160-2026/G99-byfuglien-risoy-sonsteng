/**
 * Story 3.3b: F6 «Last opp dokument» and the way into F7 (F7 itself: Gjennomgang.test.tsx, Story 3.4).
 * Fake /api answers, no network (AD-18).
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../client/src/App';
import { FILNAVN_HEADER, type Aktivitetsforslag } from '../../shared/api';
import { ANALYSEMELDINGER } from '../../shared/feilkoder';
import { MAX_FILE_BYTES } from '../../shared/grenser';
import {
  MELDING_INGEN_FORBINDELSE,
  MELDING_UGYLDIG_SVAR,
} from '../../client/src/analyse/analyser';
import { visDato, visKategori } from '../../client/src/felles/feltverdi';
import { behandleSvar } from '../../server/core/forslag';
import { EKSEMPLER, jsonSvar, planSvar, utsatt } from './planeksempler';

const fetchMock = vi.fn<typeof fetch>();
const apiKall = (metode?: string) =>
  fetchMock.mock.calls.filter(([url, init]) => url === '/api/analyze' && (metode === undefined || init?.method === metode));

beforeEach(() => {
  fetchMock.mockReset();
  fetchMock.mockImplementation(() => Promise.resolve(planSvar(EKSEMPLER)));
  vi.stubGlobal('fetch', (input: RequestInfo | URL, init?: RequestInit) =>
    input === '/api/status' ? new Promise<Response>(() => {}) : fetchMock(input, init),
  );
});

afterEach(() => {
  cleanup();
  document.body.replaceChildren();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const KLOKKE = () => new Date(2026, 10, 28, 12, 0);

/** The h1 of F7, «Gjennomgang – ‹filnavn›» (Story 3.4). */
const F7_OVERSKRIFT = /^Gjennomgang – /;
/** The accessible names of the buttons in the suggestion overview, in order. */
const listeknappnavn = () =>
  within(screen.getByRole('list', { name: /^Forslag \(\d+\)$/ }))
    .getAllByRole('button')
    .map((k) => k.textContent);

function forslag(id: number, tittel: string): Aktivitetsforslag {
  const felt = (verdi: string) => ({ verdi, status: 'ok' as const });
  return {
    id,
    tittel: felt(tittel),
    ansvarsomrade: felt('1. tropp'),
    startdato: felt('2026-03-24'),
    sluttdato: felt('2026-03-25'),
    kategori: felt('Ø'),
    merknader: felt(''),
    kildeutdrag: [],
  };
}

/** Answers /api/analyze with `svar`; everything else (the plan) as before. */
function analyseSvar(svar: () => Promise<Response> | Response) {
  fetchMock.mockImplementation((url) =>
    Promise.resolve(url === '/api/analyze' ? svar() : planSvar(EKSEMPLER)),
  );
}

async function start() {
  const r = render(<App klokke={KLOKKE} />);
  await screen.findByRole('application');
  return r;
}

const lastOpp = () => screen.getByRole('button', { name: 'Last opp dokument' });
const dialog = () => screen.getByRole('dialog', { name: 'Last opp dokument' });
const velgFil = () => within(dialog()).getByRole('button', { name: 'Velg fil' });
const analyserKnapp = () => within(dialog()).getByRole('button', { name: /^(Analyser dokumentet|Prøv igjen)$/ });
const filvelger = () => document.querySelector<HTMLInputElement>('input[type="file"]')!;

function fil(navn = 'FIKTIV_ordre.docx', storrelse = 10): File {
  const f = new File(['x'], navn);
  Object.defineProperty(f, 'size', { value: storrelse });
  return f;
}

function velg(f: File) {
  fireEvent.change(filvelger(), { target: { files: [f] } });
}

const erUtilgjengelig = (el: HTMLElement) => el.getAttribute('aria-disabled') === 'true';

async function apneOgVelg(f = fil()) {
  await start();
  fireEvent.click(lastOpp());
  velg(f);
}

describe('åpning av F6', () => {
  it('knappen finnes i F1 og F2 og åpner F6 med påminnelsene og innledende fokus på «Velg fil»', async () => {
    await start();
    fireEvent.click(lastOpp());
    expect(dialog()).toBeTruthy();
    expect(within(dialog()).getByText('Bruk bare fiktive dokumenter – ikke last opp ekte dokumenter fra Forsvaret.')).toBeTruthy();
    expect(within(dialog()).getByText('Dokumentet brukes bare til analysen og lagres ikke.')).toBeTruthy();
    expect(document.activeElement).toBe(velgFil());
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(lastOpp());

    // F2: open a month.
    fireEvent.click(within(screen.getByRole('application')).getAllByRole('button')[0]!);
    expect(screen.queryByRole('application')).toBeNull();
    fireEvent.click(lastOpp());
    expect(dialog()).toBeTruthy();
    fireEvent.click(within(dialog()).getByRole('button', { name: 'Lukk' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(lastOpp());
    // The user is still in F2, where the upload started (review 2026-12-09, P3).
    expect(screen.queryByRole('application')).toBeNull();
    expect(screen.getByRole('navigation', { name: 'Måned' })).toBeTruthy();
  });

  it('en holdt Enter-tast gjentar ikke «Last opp dokument»', async () => {
    await start();
    expect(fireEvent.keyDown(lastOpp(), { key: 'Enter', repeat: true })).toBe(false);
  });

  it('har ingen dra-og-slipp: ingen drop-handler og ingen soneforklaring', async () => {
    await start();
    fireEvent.click(lastOpp());
    expect(dialog().textContent).not.toMatch(/dra og slipp|slipp filen/i);
  });

  it('«Analyser dokumentet» er utilgjengelig med synlig årsak knyttet til knappen til en fil er valgt', async () => {
    await start();
    fireEvent.click(lastOpp());
    const knapp = analyserKnapp();
    expect(erUtilgjengelig(knapp)).toBe(true);
    const arsak = document.getElementById(knapp.getAttribute('aria-describedby')!)!;
    expect(arsak.textContent).toBe('Velg en fil først.');
    fireEvent.click(knapp);
    expect(apiKall()).toHaveLength(0);

    velg(fil());
    expect(erUtilgjengelig(analyserKnapp())).toBe(false);
  });
});

describe('filvalg og størrelse', () => {
  it('avviser en fil over MAX_FILE_BYTES straks, uten kall, og knappen forblir utilgjengelig', async () => {
    await apneOgVelg(fil('stor.docx', MAX_FILE_BYTES + 1));
    expect(within(dialog()).getByText(ANALYSEMELDINGER.FILE_TOO_LARGE)).toBeTruthy();
    expect(erUtilgjengelig(analyserKnapp())).toBe(true);
    fireEvent.click(analyserKnapp());
    expect(apiKall()).toHaveLength(0);
  });

  it('avviser ikke en fil på nøyaktig MAX_FILE_BYTES', async () => {
    await apneOgVelg(fil('grense.docx', MAX_FILE_BYTES));
    expect(within(dialog()).queryByText(ANALYSEMELDINGER.FILE_TOO_LARGE)).toBeNull();
    expect(erUtilgjengelig(analyserKnapp())).toBe(false);
  });

  it('en ny, gyldig fil etter en for stor fil fjerner meldingen', async () => {
    await apneOgVelg(fil('stor.docx', MAX_FILE_BYTES + 1));
    velg(fil('liten.docx'));
    expect(within(dialog()).queryByText(ANALYSEMELDINGER.FILE_TOO_LARGE)).toBeNull();
    expect(erUtilgjengelig(analyserKnapp())).toBe(false);
  });
});

describe('analyse', () => {
  it('sender rå bytes med kodet filnavn, viser fremdrift i aria-live og sperrer lukking og Esc', async () => {
    const svar = utsatt<Response>();
    analyseSvar(() => svar.lofte);
    const f = fil('Øvelse – FIKTIV ordre.docx');
    await apneOgVelg(f);
    fireEvent.click(analyserKnapp());

    const kall = apiKall('POST');
    expect(kall).toHaveLength(1);
    const init = kall[0]![1]!;
    expect(init.body).toBe(f);
    expect((init.headers as Record<string, string>)[FILNAVN_HEADER]).toBe(encodeURIComponent(f.name));

    const status = within(dialog()).getByRole('status');
    expect(status.textContent).toContain('Analyserer «Øvelse – FIKTIV ordre.docx» …');
    expect(status.textContent).toContain('Dette kan ta litt tid. Analysen avsluttes automatisk hvis den ikke gir svar.');
    expect(within(dialog()).getByRole('progressbar')).toBeTruthy();
    expect(within(dialog()).queryByRole('button', { name: /Lukk|Avbryt/ })).toBeNull();
    // NFR-7: unavailable with a visible reason tied to the controls (review 2026-12-09, P2).
    const pagar = within(dialog()).getByText('Analysen pågår. «Analyser dokumentet» er utilgjengelig til appen har svart.');
    for (const knapp of [analyserKnapp(), velgFil()]) {
      expect(erUtilgjengelig(knapp)).toBe(true);
      expect(knapp.getAttribute('aria-describedby')?.split(' ')).toContain(pagar.id);
    }

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.getByRole('dialog')).toBeTruthy();

    await act(async () => svar.los(jsonSvar(200, { demoMode: false, forslag: [] })));
  });

  it('dobbel aktivering gir ett kall', async () => {
    const svar = utsatt<Response>();
    analyseSvar(() => svar.lofte);
    await apneOgVelg();
    const knapp = analyserKnapp();
    fireEvent.click(knapp);
    fireEvent.click(knapp);
    fireEvent.click(knapp);
    expect(apiKall()).toHaveLength(1);
    await act(async () => svar.los(jsonSvar(200, { demoMode: false, forslag: [] })));
  });

  it('forslag: F6 lukkes, F7 viser overskrift med fokus og forslagene i rekkefølge, planen er uendret', async () => {
    analyseSvar(() => jsonSvar(200, { demoMode: false, forslag: [forslag(1, 'Skyteøvelse'), forslag(2, 'Kurs')] }));
    await apneOgVelg();
    fireEvent.click(analyserKnapp());

    const overskrift = await screen.findByRole('heading', { level: 1, name: 'Gjennomgang – FIKTIV_ordre.docx' });
    expect(screen.queryByRole('dialog')).toBeNull();
    await waitFor(() => expect(document.activeElement).toBe(overskrift));
    const navn = ['1. Skyteøvelse Aktiv · Ubehandlet Ingen kilde', '2. Kurs Ubehandlet Ingen kilde'];
    expect(listeknappnavn()).toEqual(navn);
    // The same as accessible names, so a screen reader hears number, title and «Aktiv».
    navn.forEach((n) => expect(screen.getByRole('button', { name: n })).toBeTruthy());
    expect(screen.queryByText(/DEMO-MODUS/)).toBeNull();
    // No upload button in F7 (its own top bar, 3.6), and no write to the plan.
    expect(screen.queryByRole('button', { name: 'Last opp dokument' })).toBeNull();
    const skriving = fetchMock.mock.calls.filter(
      ([url, init]) => url !== '/api/analyze' && ['POST', 'PUT', 'DELETE'].includes(init?.method ?? ''),
    );
    expect(skriving).toHaveLength(0);
  });

  it('forslag fra F2 gir også F7', async () => {
    analyseSvar(() => jsonSvar(200, { demoMode: false, forslag: [forslag(1, 'Kurs')] }));
    await start();
    fireEvent.click(within(screen.getByRole('application')).getAllByRole('button')[0]!);
    fireEvent.click(lastOpp());
    velg(fil());
    fireEvent.click(analyserKnapp());
    expect(await screen.findByRole('heading', { name: F7_OVERSKRIFT })).toBeTruthy();
  });

  it('demo-merket vises i F7 når svaret har demoMode true', async () => {
    analyseSvar(() => jsonSvar(200, { demoMode: true, forslag: [forslag(1, 'Kurs')] }));
    await apneOgVelg();
    fireEvent.click(analyserKnapp());
    await screen.findByRole('heading', { name: F7_OVERSKRIFT });
    expect(screen.getByText(/DEMO-MODUS/)).toBeTruthy();
  });

  it('ingen forslag: melding i aria-live, ingen gjennomgang, brukeren blir i F6', async () => {
    analyseSvar(() => jsonSvar(200, { demoMode: false, forslag: [] }));
    await apneOgVelg(fil('Orientering.docx'));
    fireEvent.click(analyserKnapp());
    const melding = await within(dialog()).findByText('Fant ingen aktiviteter i «Orientering.docx». Planen er uendret.');
    expect(melding.closest('[role="status"]')).toBeTruthy();
    expect(screen.queryByRole('heading', { name: F7_OVERSKRIFT })).toBeNull();
    expect(screen.getByRole('dialog')).toBeTruthy();
    fireEvent.click(within(dialog()).getByRole('button', { name: 'Lukk' }));
    expect(document.activeElement).toBe(lastOpp());
  });
});

describe('feil', () => {
  it.each([
    ['ANALYSIS_FAILED', 502],
    ['MODEL_NOT_CONFIGURED', 503],
    ['ANALYSIS_BUSY', 409],
    // Server deadline from Story 4.2 (#34); the client wait limit stays with 4.2-F6.
    ['ANALYSIS_TIMEOUT', 504],
  ] as const)('%s: serverens melding, «Prøv igjen» primær og «Lukk» sekundær, samme fil sendes én gang til', async (kode, status) => {
    const melding = ANALYSEMELDINGER[kode];
    analyseSvar(() => jsonSvar(status, { code: kode, message: melding }));
    const f = fil();
    await apneOgVelg(f);
    fireEvent.click(analyserKnapp());
    expect(await within(dialog()).findByText(melding)).toBeTruthy();
    const igjen = within(dialog()).getByRole('button', { name: 'Prøv igjen' });
    expect(igjen.className).toContain('button--primary');
    expect(within(dialog()).getByRole('button', { name: 'Lukk' }).className).toContain('button--secondary');
    expect(dialog().textContent).not.toContain(kode);
    expect(screen.queryByRole('heading', { name: F7_OVERSKRIFT })).toBeNull();

    fireEvent.click(igjen);
    fireEvent.click(igjen);
    await within(dialog()).findByText(melding);
    expect(apiKall()).toHaveLength(2);
    expect(apiKall().every(([, init]) => init?.body === f)).toBe(true);
  });

  it.each([
    ['FILE_TOO_LARGE', 413],
    ['TEXT_TOO_LONG', 413],
    ['UNSUPPORTED_FORMAT', 415],
    ['DOCUMENT_UNREADABLE', 422],
    ['NO_TEXT', 422],
    ['DEMO_UNKNOWN_DOCUMENT', 422],
  ] as const)('%s: en avvist fil gir meldingen, og brukeren kan velge ny fil eller «Lukk»', async (kode, status) => {
    analyseSvar(() => jsonSvar(status, { code: kode, message: ANALYSEMELDINGER[kode] }));
    await apneOgVelg();
    fireEvent.click(analyserKnapp());
    expect(await within(dialog()).findByText(ANALYSEMELDINGER[kode])).toBeTruthy();
    expect(within(dialog()).queryByRole('button', { name: 'Prøv igjen' })).toBeNull();
    expect(erUtilgjengelig(analyserKnapp())).toBe(true);
    velg(fil('ny.docx'));
    expect(erUtilgjengelig(analyserKnapp())).toBe(false);
    expect(within(dialog()).getByRole('button', { name: 'Lukk' })).toBeTruthy();
  });

  it.each([
    'Forespørselen ble avvist fordi appen er åpnet på en annen adresse. Åpne appen på adressen terminalen viser, og prøv igjen. Planen er uendret.',
    'Forespørselen ble avvist fordi den ikke kom fra appens egen side. Åpne appen direkte i nettleseren på adressen terminalen viser, og prøv igjen. Planen er uendret.',
  ])('403 VALIDATION_FAILED (%s): meldingen ordrett, «Prøv igjen» og «Lukk», ingen kode (review 2026-12-09, P1)', async (melding) => {
    analyseSvar(() => jsonSvar(403, { code: 'VALIDATION_FAILED', message: melding }));
    await apneOgVelg();
    fireEvent.click(analyserKnapp());
    expect(await within(dialog()).findByText(melding)).toBeTruthy();
    expect(within(dialog()).getByRole('button', { name: 'Prøv igjen' })).toBeTruthy();
    expect(within(dialog()).getByRole('button', { name: 'Lukk' })).toBeTruthy();
    expect(dialog().textContent).not.toContain('VALIDATION_FAILED');
    expect(dialog().textContent).not.toContain(MELDING_UGYLDIG_SVAR);
  });

  it('avvist fetch gir melding 6a og «Prøv igjen»', async () => {
    fetchMock.mockImplementation((url) =>
      url === '/api/analyze' ? Promise.reject(new TypeError('Failed to fetch')) : Promise.resolve(planSvar(EKSEMPLER)),
    );
    await apneOgVelg();
    fireEvent.click(analyserKnapp());
    expect(await within(dialog()).findByText(MELDING_INGEN_FORBINDELSE)).toBeTruthy();
    expect(within(dialog()).getByRole('button', { name: 'Prøv igjen' })).toBeTruthy();
    expect(within(dialog()).getByRole('button', { name: 'Lukk' })).toBeTruthy();
  });

  it('en forbindelse som brytes mens svaret leses, gir melding 6a', async () => {
    analyseSvar(() => ({ status: 200, ok: true, text: () => Promise.reject(new TypeError('network')) }) as unknown as Response);
    await apneOgVelg();
    fireEvent.click(analyserKnapp());
    expect(await within(dialog()).findByText(MELDING_INGEN_FORBINDELSE)).toBeTruthy();
  });

  it.each([
    ['ikke-JSON', () => new Response('ikke json', { status: 200 })],
    ['JSON som ikke passer', () => jsonSvar(200, { noe: 'annet' })],
    ['200 med feil form (feilsvar)', () => jsonSvar(200, { code: 'ANALYSIS_FAILED', message: 'Feil' })],
    ['502 med HTML', () => new Response('<html><body>Bad gateway</body></html>', { status: 502 })],
    ['feilstatus med forslagsform', () => jsonSvar(500, { demoMode: false, forslag: [] })],
    ['ukjent feilkode', () => jsonSvar(500, { code: 'NOE_ANNET', message: 'Feil' })],
  ])('%s gir melding 6b uten gjennomgang', async (_navn, svar) => {
    analyseSvar(svar);
    await apneOgVelg();
    fireEvent.click(analyserKnapp());
    expect(await within(dialog()).findByText(MELDING_UGYLDIG_SVAR)).toBeTruthy();
    expect(within(dialog()).getByRole('button', { name: 'Prøv igjen' })).toBeTruthy();
    expect(screen.queryByRole('heading', { name: F7_OVERSKRIFT })).toBeNull();
  });

  it('Esc etter avsluttet analyse lukker F6 og gir fokus til «Last opp dokument»', async () => {
    analyseSvar(() => jsonSvar(502, { code: 'ANALYSIS_FAILED', message: ANALYSEMELDINGER.ANALYSIS_FAILED }));
    await apneOgVelg();
    fireEvent.click(analyserKnapp());
    await within(dialog()).findByText(ANALYSEMELDINGER.ANALYSIS_FAILED);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(lastOpp());
  });
});

describe('ren tekst og uendret plan', () => {
  it('viser filnavn og forslagstittel med HTML som tegn', async () => {
    const ondt = '<img src=x onerror=alert(1)> <b>fet</b>';
    analyseSvar(() => jsonSvar(200, { demoMode: false, forslag: [forslag(1, ondt)] }));
    await apneOgVelg(fil(`${ondt}.docx`));
    expect(dialog().querySelector('img, b')).toBeNull();
    expect(within(dialog()).getByText(`Valgt fil: ${ondt}.docx`)).toBeTruthy();
    fireEvent.click(analyserKnapp());
    await screen.findByRole('heading', { name: F7_OVERSKRIFT });
    expect(screen.getByText(`1. ${ondt}`)).toBeTruthy();
    expect(document.body.querySelector('img, b')).toBeNull();
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(`Gjennomgang – ${ondt}.docx`);
  });

  // Story 3.4 (AD-13, NFR-9): the raw TEKNISK-03 demo answer through the core's processing, as the server
  // sends it; every field, note and excerpt of every suggestion is shown in F7 as text.
  it('viser felt, merknader og kildeutdrag fra TEKNISK-03 som ren tekst i F7', async () => {
    const raa: unknown = JSON.parse(
      readFileSync(path.resolve(import.meta.dirname, '../../testdata/demo/teknisk-03-ubetrodd-innhold.json'), 'utf8'),
    );
    const utdrag = (raa as { kildeutdrag: string[] }[]).flatMap((f) => f.kildeutdrag);
    const behandlet = behandleSvar(raa, utdrag.join('\n'));
    expect(behandlet.some((f) => f.merknader.verdi.includes('<script>'))).toBe(true);
    expect(behandlet.some((f) => f.kildeutdrag.some((u) => u.tekst.includes('<script>')))).toBe(true);
    analyseSvar(() => jsonSvar(200, { demoMode: true, forslag: behandlet }));
    await apneOgVelg();
    fireEvent.click(analyserKnapp());
    await screen.findByRole('heading', { name: F7_OVERSKRIFT });
    const knapper = within(screen.getByRole('list', { name: /^Forslag/ })).getAllByRole('button');
    expect(knapper).toHaveLength(behandlet.length);
    behandlet.forEach((f, i) => {
      fireEvent.click(within(screen.getByRole('list', { name: /^Forslag/ })).getAllByRole('button')[i]!);
      const aktivt = screen.getByRole('region', { name: `Aktivt forslag ${i + 1} av ${behandlet.length}` });
      const kilder = screen.getByRole('region', { name: /^Kildeutdrag/ });
      // Story 3.5: the values stand in the F4 controls, as text.
      const verdi = (etikett: string) => (within(aktivt).getByLabelText(etikett) as HTMLInputElement).value;
      expect(verdi('Tittel (obligatorisk)')).toBe(f.tittel.verdi);
      expect(verdi('Ansvarsområde (obligatorisk)')).toBe(f.ansvarsomrade.verdi);
      expect(verdi('Merknader (valgfritt)')).toBe(f.merknader.verdi);
      // As displayed: a real date as dd.mm.åååå, anything else as it came.
      expect(verdi('Startdato (obligatorisk)')).toBe(visDato(f.startdato.verdi));
      expect(verdi('Sluttdato (obligatorisk)')).toBe(visDato(f.sluttdato.verdi));
      const kategori = within(aktivt).getByLabelText('Kategori (obligatorisk)') as HTMLSelectElement;
      expect(kategori.value).toBe(f.kategori.verdi);
      if (f.kategori.verdi !== '') expect(kategori.selectedOptions[0]!.textContent).toBe(visKategori(f.kategori.verdi));
      f.kildeutdrag.forEach((u) => expect(within(kilder).getByText(u.tekst)).toBeTruthy());
      expect(document.body.querySelector('script, img, b, i, iframe')).toBeNull();
    });
  });

  it('skriver aldri til /api/activities, uansett utfall', async () => {
    // Each outcome is awaited before the check, and the wheel is the same afterwards (review 2026-12-09, P4).
    for (const [svar, utfall] of [
      [() => jsonSvar(200, { demoMode: false, forslag: [forslag(1, 'Kurs')] }), null],
      [() => jsonSvar(200, { demoMode: false, forslag: [] }), 'Fant ingen aktiviteter i «FIKTIV_ordre.docx». Planen er uendret.'],
      [() => jsonSvar(502, { code: 'ANALYSIS_FAILED', message: ANALYSEMELDINGER.ANALYSIS_FAILED }), ANALYSEMELDINGER.ANALYSIS_FAILED],
      [() => new Response('<html>', { status: 502 }), MELDING_UGYLDIG_SVAR],
    ] as const) {
      fetchMock.mockReset();
      analyseSvar(svar);
      await start();
      const hjulFor = screen.getByRole('application').textContent;
      fireEvent.click(lastOpp());
      velg(fil());
      fireEvent.click(analyserKnapp());
      if (utfall === null) {
        await screen.findByRole('heading', { name: F7_OVERSKRIFT });
      } else {
        await within(dialog()).findByText(utfall);
        fireEvent.click(within(dialog()).getByRole('button', { name: 'Lukk' }));
        expect(screen.getByRole('application').textContent).toBe(hjulFor);
      }
      const skriving = fetchMock.mock.calls.filter(
        ([url, init]) => String(url).startsWith('/api/activities') && (init?.method ?? 'GET') !== 'GET',
      );
      expect(skriving).toHaveLength(0);
      cleanup();
      document.body.replaceChildren();
    }
  });
});
