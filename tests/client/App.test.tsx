import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../client/src/App';
import type { Aktivitet } from '../../shared/api';
import { KLIENT_FRIST_MS } from '../../shared/grenser';
import { KATEGORIER } from '../../shared/kategorier';
import { aktivitet, EKSEMPLER, FR13_MARS, fordelt, jsonSvar, planSvar, utsatt } from './planeksempler';

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  fetchMock.mockReset();
  fetchMock.mockImplementation(() => Promise.resolve(planSvar([])));
  // GET /api/status (demo badge, AD-10) never answers here and is kept out of
  // fetchMock, so the tests count only the plan requests (AD-18: no network).
  vi.stubGlobal('fetch', (input: RequestInfo | URL, init?: RequestInit) =>
    input === '/api/status' ? new Promise<Response>(() => {}) : fetchMock(input, init),
  );
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const FORKLARING =
  'Tallene viser unike aktiviteter som berører måneden. En aktivitet over et månedsskifte telles i begge månedene, så tallene kan ikke summeres.';
const KUNNE_IKKE_HENTES = 'Planen kunne ikke hentes. Kontroller at appen kjører, og last siden på nytt.';
const LAST_PA_NYTT = 'Last siden på nytt for å hente planen igjen.';

/** 28.11.2026 in local time. */
const NOVEMBER_2026 = () => new Date(2026, 10, 28, 12, 0);

const hjulet = () => screen.getByRole('application');
const ingenHjul = () => expect(screen.queryByRole('application')).toBeNull();
const maneder = () => within(hjulet()).getAllByRole('button');
const antall = () => maneder().map((m) => Number(m.querySelectorAll('text')[1]?.textContent));
const velger = () => screen.getByRole('navigation', { name: 'Kalenderår' });
const valgtAr = () => velger().querySelector('[aria-current="page"]')?.textContent;
const forrige = () => within(velger()).getByRole('button', { name: /^Forrige kalenderår/ });
const neste = () => within(velger()).getByRole('button', { name: /^Neste kalenderår/ });
const status = () => screen.getByRole('status');

/** Picks a year with the arrows. */
function ga(ar: number): void {
  // The picker keeps its elements across years. Looking them up once keeps long walks fast.
  const bakover = forrige();
  const framover = neste();
  const valgt = velger().querySelector('[aria-current="page"]') as Element;
  while (Number(valgt.textContent) > ar) fireEvent.click(bakover);
  while (Number(valgt.textContent) < ar) fireEvent.click(framover);
}

/** Number of activities per month: 1 in the listed months (1–12), else 0. */
const i = (...nummer: number[]) => Array.from({ length: 12 }, (_, n) => (nummer.includes(n + 1) ? 1 : 0));

async function start(aktiviteter: Aktivitet[] = EKSEMPLER, klokke: () => Date = NOVEMBER_2026) {
  fetchMock.mockImplementation(() => Promise.resolve(planSvar(aktiviteter)));
  const resultat = render(<App klokke={klokke} />);
  await screen.findByRole('application');
  return resultat;
}

/** Lets answers and expired timers reach the screen (with fake timers). */
async function vent(ms = 0): Promise<void> {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
}

describe('app shell', () => {
  it('shows the product name in the top bar', async () => {
    await start();
    const header = screen.getByRole('banner');
    // #88: the product name in smaller text above the main heading.
    const navn = header.querySelector('.app-header__product')!;
    expect([...navn.children].map((b) => b.textContent)).toEqual(['Sambandet v1', 'Årshjul']);
    expect(header.textContent).not.toMatch(/arbeidstittel/i);
  });

  it('has one main region after the top bar, so tab order is top bar → main content', async () => {
    await start();
    const header = screen.getByRole('banner');
    const main = screen.getByRole('main');
    expect(screen.getAllByRole('main')).toHaveLength(1);
    expect(header.compareDocumentPosition(main) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(header.contains(main)).toBe(false);
    expect(header.contains(velger())).toBe(true);
    expect(main.contains(hjulet())).toBe(true);
  });

  it('runs in jsdom', () => {
    expect(navigator.userAgent).toContain('jsdom');
  });
});

describe('F1: oppstart', () => {
  it('viser 2026 den 28.11.2026 og sender nøyaktig ett GET /api/activities', async () => {
    await start();
    expect(screen.getByRole('application', { name: 'Årshjul 2026' })).toBeTruthy();
    expect(valgtAr()).toBe('2026');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0]?.[0]).toBe('/api/activities');
    expect(fetchMock.mock.calls[0]?.[1]?.method ?? 'GET').toBe('GET');
  });

  // The offsets on 1 January prove that the time zone really changed. A year
  // read in UTC fails in Oslo just after midnight and in New York just before it.
  describe.each([
    ['Europe/Oslo', -60],
    ['America/New_York', 300],
  ])('TZ=%s', (tidssone, forskyvning) => {
    it.each([
      ['31.12.2026 kl. 23.30', '2026', [2026, 11, 31, 23, 30]],
      ['01.01.2027 kl. 00.30', '2027', [2027, 0, 1, 0, 30]],
    ] as const)('starter i året i lokal tid: %s gir %s', async (_navn, ar, [aar, maned, dag, time, minutt]) => {
      const forrigeTidssone = process.env.TZ;
      process.env.TZ = tidssone;
      try {
        expect(new Date(2027, 0, 1).getTimezoneOffset()).toBe(forskyvning);
        const tid = new Date(aar, maned, dag, time, minutt);
        await start(EKSEMPLER, () => tid);
        expect(valgtAr()).toBe(ar);
        expect(screen.getByRole('application', { name: `Årshjul ${ar}` })).toBeTruthy();
      } finally {
        if (forrigeTidssone === undefined) delete process.env.TZ;
        else process.env.TZ = forrigeTidssone;
      }
    });
  });

  it('bruker systemklokken uten injisert klokke', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2031, 5, 1, 12, 0));
    render(<App />);
    await vent();
    expect(valgtAr()).toBe('2031');
  });

  it('setter valgt år bare ved oppstart', async () => {
    const { rerender } = await start();
    rerender(<App klokke={() => new Date(2030, 0, 1, 12, 0)} />);
    expect(valgtAr()).toBe('2026');
  });

  it('henter planen én gang også under StrictMode, og viser hjulet når svaret kommer', async () => {
    const svar = utsatt<Response>();
    fetchMock.mockReturnValue(svar.lofte);
    render(
      <StrictMode>
        <App klokke={NOVEMBER_2026} />
      </StrictMode>,
    );
    expect(fetchMock).toHaveBeenCalledTimes(1);
    await act(async () => svar.los(planSvar(EKSEMPLER)));
    await screen.findByRole('application');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('har en frist som virker under StrictMode', async () => {
    vi.useFakeTimers();
    fetchMock.mockReturnValue(new Promise<Response>(() => {}));
    render(
      <StrictMode>
        <App klokke={NOVEMBER_2026} />
      </StrictMode>,
    );
    await vent(KLIENT_FRIST_MS);
    expect(screen.getByRole('alert').textContent).toBe(KUNNE_IKKE_HENTES);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

describe('F1: månedstall', () => {
  it('viser eksemplene fra epics.md i 2026 og 2027', async () => {
    await start();
    expect(antall()).toEqual([1, 1, 2, 1, 1, 1, 1, 1, 2, 2, 1, 2]);
    ga(2027);
    expect(antall()).toEqual([2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
  });

  it.each([
    ['månedsskifte', '2026-09-29', '2026-10-02', [[2026, i(9, 10)]]],
    [
      'årsskifte',
      '2026-12-30',
      '2027-01-02',
      [
        [2026, i(12)],
        [2027, i(1)],
      ],
    ],
    ['éndag', '2026-03-15', '2026-03-15', [[2026, i(3)]]],
    [
      'spenn over helt år',
      '2025-11-15',
      '2027-02-15',
      [
        [2025, i(11, 12)],
        [2026, i(1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12)],
        [2027, i(1, 2)],
      ],
    ],
    ['utenfor året', '2024-03-01', '2024-03-02', [[2026, i()]]],
  ] as const)('%s: %s–%s', async (_navn, startdato, sluttdato, forventet) => {
    await start([aktivitet(startdato, sluttdato)]);
    for (const [ar, tall] of forventet) {
      ga(ar);
      expect(antall()).toEqual(tall);
    }
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('bøyer entall i det tilgjengelige navnet, og viser «0» og «Ingen aktiviteter» i tomme måneder', async () => {
    await start([aktivitet('2026-03-15')]);
    expect(screen.getByRole('button', { name: 'Mars 2026, 1 aktivitet: U 1' })).toBeTruthy();
    const juli = screen.getByRole('button', { name: 'Juli 2026, 0 aktiviteter' });
    expect(juli.textContent).toContain('0');
    expect(juli.textContent).toContain('Ingen aktiviteter');
  });

  it('beholder tolv måneder i et tomt år og sier at ingenting er lagt inn', async () => {
    await start([aktivitet('2026-03-15')]);
    const omrade = status();
    expect(omrade.textContent).toBe('');
    ga(2027);
    expect(antall()).toEqual(i());
    expect(status()).toBe(omrade);
    expect(omrade.textContent).toBe('Ingen aktiviteter er lagt inn i 2027');
    ga(2026);
    expect(status()).toBe(omrade);
    expect(omrade.textContent).toBe('');
  });

  it('har overskrift og forklaring ved siden av hjulet, og bare året i sentrum', async () => {
    await start();
    const overskrift = screen.getByRole('heading', { level: 1, name: 'Årshjulet' });
    const forklaring = screen.getByText(FORKLARING);
    const kolonne = overskrift.parentElement as HTMLElement;
    expect(kolonne.contains(forklaring)).toBe(true);
    expect(kolonne.contains(hjulet())).toBe(false);
    expect(kolonne.parentElement?.contains(hjulet())).toBe(true);
    const sentrum = [...hjulet().querySelectorAll('text')].filter((t) => t.closest('[role="button"]') === null);
    expect(sentrum.map((t) => t.textContent)).toEqual(['2026']);
  });
});

describe('F1: tegnforklaring', () => {
  const forklaringen = () => screen.getByRole('complementary', { name: 'Tegnforklaring' });
  const rader = () =>
    within(forklaringen())
      .getAllByRole('listitem')
      .map((rad) => [...rad.children].map((del) => del.textContent).join(' – '));
  const ALLE = KATEGORIER.map((k) => `${k.kode} – ${k.navn}`);

  it('står ved siden av hjulet, utenfor tekstkolonnen, med alle ni kodene', async () => {
    await start();
    expect(rader()).toEqual(ALLE);
    expect(rader()).toHaveLength(9);
    const rad = hjulet().closest('.arsvisning') as HTMLElement;
    expect(rad.contains(forklaringen())).toBe(true);
    expect(forklaringen().closest('.arsvisning__tekst')).toBeNull();
    // After the wheel in reading order; it has nothing to focus, so the tab order is unchanged.
    expect(hjulet().compareDocumentPosition(forklaringen()) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(forklaringen().querySelectorAll('a, button, input, [tabindex]')).toHaveLength(0);
  });

  it('legger hjul og tegnforklaring i hver sin ramme rett i raden, der stilarket plasserer dem', async () => {
    await start();
    const rad = document.querySelector('.arsvisning') as HTMLElement;
    const hjulramme = rad.querySelector(':scope > .arsvisning__hjul') as HTMLElement;
    const tegnramme = rad.querySelector(':scope > .arsvisning__tegnforklaring') as HTMLElement;
    // The wheel component adds its own wrapper (2.1) for the text under the wheel, so the frame is the grandparent.
    expect(hjulet().closest('.arsvisning__hjul')).toBe(hjulramme);
    expect(forklaringen().parentElement).toBe(tegnramme);
  });

  it('vises mens planen hentes', async () => {
    fetchMock.mockImplementation(() => new Promise<Response>(() => {}));
    render(<App klokke={NOVEMBER_2026} />);
    ingenHjul();
    expect(rader()).toEqual(ALLE);
    // The stylesheet removes the wheel's column when its wrapper is absent.
    expect(document.querySelector('.arsvisning__hjul')).toBeNull();
  });

  it('vises når hentingen feiler', async () => {
    fetchMock.mockImplementation(() => Promise.reject(new TypeError('Failed to fetch')));
    render(<App klokke={NOVEMBER_2026} />);
    await screen.findByRole('alert');
    ingenHjul();
    expect(rader()).toEqual(ALLE);
    expect(document.querySelector('.arsvisning__hjul')).toBeNull();
  });

  it('vises i et tomt år, og er den samme i alle år', async () => {
    await start([aktivitet('2026-03-15')]);
    const element = forklaringen();
    ga(2027);
    expect(status().textContent).toBe('Ingen aktiviteter er lagt inn i 2027');
    expect(forklaringen()).toBe(element);
    expect(rader()).toEqual(ALLE);
  });

  it('er lik for samme plan i en ny økt, sammen med koder og sortering i hjulet', async () => {
    const plan = fordelt({ U: 4, M: 4, Ø: 3, F: 3, P: 2, L: 2, E: 2 });
    const navn = () => maneder().map((m) => m.getAttribute('aria-label'));
    await start(plan);
    const forste = { navn: navn(), rader: rader() };
    expect(forste.navn[2]).toBe('Mars 2026, 20 aktiviteter: U 4, M 4, Ø 3, F 3, P 2, L 2, E 2');
    cleanup();
    await start([...plan].reverse());
    expect({ navn: navn(), rader: rader() }).toEqual(forste);
  });
});

describe('F1: kalenderår', () => {
  it('bytter hjul og velger med årsknappene (‹ og ›), uten nye kall', async () => {
    await start();
    for (const [knapp, ar] of [
      [() => forrige(), '2025'],
      [() => neste(), '2026'],
      [() => neste(), '2027'],
      [() => forrige(), '2026'],
    ] as const) {
      fireEvent.click(knapp());
      expect(valgtAr()).toBe(ar);
      expect(screen.getByRole('application', { name: `Årshjul ${ar}` })).toBeTruthy();
      expect(maneder()[0]?.getAttribute('aria-label')).toContain(`Januar ${ar}`);
    }
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  // One test per end of the range: each year step renders the whole app, and both
  // walks together (128 steps) passed the 5 s limit when the suite ran in parallel.
  it.each([1999, 2100])('når og viser %i', async (ar) => {
    await start();
    ga(ar);
    expect(screen.getByRole('application', { name: `Årshjul ${ar}` })).toBeTruthy();
    expect(maneder()).toHaveLength(12);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('beholder tabulatorstoppet på sist fokuserte måned etter bytte av år', async () => {
    await start();
    act(() => (maneder()[2] as HTMLElement).focus());
    ga(2027);
    expect(maneder().map((m) => m.getAttribute('tabindex'))).toEqual(
      i(3).map((verdi) => (verdi === 1 ? '0' : '-1')),
    );
  });
});

/** The picker is shown and works whatever the state of the plan. */
function velgerenVirker(): void {
  expect(valgtAr()).toBe('2026');
  fireEvent.click(neste());
  expect(valgtAr()).toBe('2027');
}

describe('F1: mens planen hentes', () => {
  it('har status-området før teksten settes inn', () => {
    const forsteVisning = document.createElement('div');
    forsteVisning.innerHTML = renderToString(<App klokke={NOVEMBER_2026} />);
    const omrade = forsteVisning.querySelector('[role="status"]');
    expect(omrade).not.toBeNull();
    expect(omrade?.textContent).toBe('');
  });

  it('viser «Henter planen …» og intet hjul', async () => {
    vi.useFakeTimers();
    fetchMock.mockReturnValue(new Promise<Response>(() => {}));
    render(<App klokke={NOVEMBER_2026} />);
    await vent(KLIENT_FRIST_MS - 1);
    expect(status().textContent).toBe('Henter planen …');
    ingenHjul();
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.queryByText(FORKLARING)).toBeNull();
    velgerenVirker();
    expect(status().textContent).toBe('Henter planen …');
  });

  it('fjerner teksten fra det samme status-området når planen er hentet', async () => {
    vi.useFakeTimers();
    const svar = utsatt<Response>();
    fetchMock.mockReturnValue(svar.lofte);
    render(<App klokke={NOVEMBER_2026} />);
    const omrade = status();
    svar.los(planSvar(EKSEMPLER));
    await vent();
    expect(status()).toBe(omrade);
    expect(omrade.textContent).toBe('');
    expect(hjulet()).toBeTruthy();
  });
});

describe('F1: planen kunne ikke hentes', () => {
  async function startMedFeil(svar: () => Promise<Response>, ms = 0): Promise<void> {
    vi.useFakeTimers();
    fetchMock.mockImplementation(svar);
    render(<App klokke={NOVEMBER_2026} />);
    await vent(ms);
  }

  /** No wheel, no repeated call, and the picker still works. */
  async function stoppet(melding: string): Promise<void> {
    expect(screen.getByRole('alert').textContent).toBe(melding);
    ingenHjul();
    expect(status().textContent).toBe('');
    expect(screen.queryByText(FORKLARING)).toBeNull();
    velgerenVirker();
    await vent(10 * KLIENT_FRIST_MS);
    expect(screen.getByRole('alert').textContent).toBe(melding);
    ingenHjul();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  }

  it('viser bare serverens melding ved STORE_CORRUPT, som ren tekst', async () => {
    const message = 'Planen kunne ikke leses fra filen «C:\\data\\<b>plan</b>.json». Last deretter siden på nytt.';
    await startMedFeil(() => Promise.resolve(jsonSvar(500, { code: 'STORE_CORRUPT', message })));
    expect(screen.getByRole('alert').querySelector('b')).toBeNull();
    await stoppet(message);
  });

  it('legger til hva brukeren kan gjøre ved annet feilsvar med melding', async () => {
    const message = 'Noe gikk galt på serveren. Prøv igjen. Hvis feilen gjentar seg, start appen på nytt.';
    await startMedFeil(() => Promise.resolve(jsonSvar(500, { code: 'INTERNAL_ERROR', message })));
    await stoppet(`${message} ${LAST_PA_NYTT}`);
  });

  it.each([
    ['nettverksfeil', () => Promise.reject(new TypeError('Failed to fetch')), 0],
    ['uleselig svar', () => Promise.resolve(new Response('<html>', { status: 502 })), 0],
    ['uventet form', () => Promise.resolve(jsonSvar(200, { noe: 'annet' })), 0],
    ['intet svar innen 30 s', () => new Promise<Response>(() => {}), KLIENT_FRIST_MS],
  ])('viser en norsk melding med hva brukeren kan gjøre ved %s', async (_navn, svar, ms) => {
    await startMedFeil(svar, ms);
    await stoppet(KUNNE_IKKE_HENTES);
  });

  it('forkaster et svar som kommer etter fristen', async () => {
    const svar = utsatt<Response>();
    await startMedFeil(() => svar.lofte, KLIENT_FRIST_MS);
    svar.los(planSvar(EKSEMPLER));
    await vent();
    await stoppet(KUNNE_IKKE_HENTES);
  });
});

const sidetittel = () => screen.getByRole('heading', { level: 1 });
const manedsnavigasjon = () => screen.queryByRole('navigation', { name: 'Måned' });
const rutenett = () => screen.queryByRole('table');
const ukerader = () => within(rutenett()!).getAllByRole('rowheader').map((th) => th.textContent);
const maned = (nummer: number) => maneder()[nummer - 1] as HTMLElement;
const tilArsvisning = (ar: number) => fireEvent.click(screen.getByRole('button', { name: `Til årsvisning (${ar})` }));
const valgttekst = () => screen.queryByText(/^Valgt: /)?.textContent ?? null;
const tabulatorstopp = () => [...hjulet().querySelectorAll('[tabindex="0"]')];

const nyKnapp = () => within(screen.getByRole('banner')).getByRole('button', { name: 'Ny aktivitet' });
const skjemaet = () => screen.queryByRole('dialog', { name: 'Ny aktivitet' });
const stripe = () => document.querySelector('.meldingsstripe__innhold')?.textContent ?? null;
const lukkStripen = () => screen.getByRole('button', { name: 'Lukk' });
const knapp = (name: string | RegExp) => screen.getByRole('button', { name });

interface Utfylling {
  tittel?: string;
  startdato?: string;
  sluttdato?: string;
}

/** Fills in the open form and chooses «Lagre». */
function fyllOgLagre({ tittel = 'Skyteøvelse', startdato = '24.03.2026', sluttdato = '25.03.2026' }: Utfylling = {}) {
  const skriv = (etikett: RegExp, verdi: string) =>
    fireEvent.change(within(skjemaet()!).getByLabelText(etikett), { target: { value: verdi } });
  skriv(/^Tittel/, tittel);
  skriv(/^Startdato/, startdato);
  skriv(/^Sluttdato/, sluttdato);
  skriv(/^Kategori/, 'Ø');
  skriv(/^Ansvarsområde/, '2. lag');
  fireEvent.click(knapp('Lagre'));
}

/** Opens the form and saves; ready when the modal is closed and the message is shown (D2: frames later). */
async function lagreNy(utfylling?: Utfylling): Promise<void> {
  fireEvent.click(nyKnapp());
  fyllOgLagre(utfylling);
  await waitFor(() => expect(skjemaet()).toBeNull());
  await waitFor(() => expect(stripe()).toContain(`«${utfylling?.tittel ?? 'Skyteøvelse'}» er lagret`));
}

let lagretNummer = 0;

/** The server's answer to a write call: what was sent, with an id. */
function lagretSvar(init: RequestInit | undefined): Response {
  lagretNummer += 1;
  const id = `10000000-0000-4000-8000-${String(lagretNummer).padStart(12, '0')}`;
  return jsonSvar(201, { id, ...(JSON.parse(String(init?.body)) as object) });
}

const kall = (metode: 'GET' | 'POST') => fetchMock.mock.calls.filter(([, init]) => (init?.method ?? 'GET') === metode);

/** Starts with a plan, and lets the server save what is sent. */
async function startMedLagring(aktiviteter: Aktivitet[] = EKSEMPLER) {
  await start(aktiviteter);
  fetchMock.mockImplementation((_url, init) =>
    Promise.resolve(init?.method === 'POST' ? lagretSvar(init) : planSvar(aktiviteter)),
  );
}

describe('F2: åpne måneden fra årshjulet', () => {
  it.each([
    ['klikk', (m: HTMLElement) => fireEvent.click(m)],
    ['Enter', (m: HTMLElement) => fireEvent.keyDown(m, { key: 'Enter' })],
    ['mellomrom', (m: HTMLElement) => fireEvent.keyDown(m, { key: ' ' })],
  ])('%s på mars viser mars 2026 direkte, med fokus på sidetittelen', async (_navn, apne) => {
    await start();
    act(() => maned(3).focus());
    act(() => {
      apne(maned(3));
    });
    ingenHjul();
    expect(sidetittel().textContent).toBe('Mars 2026');
    expect(document.activeElement).toBe(sidetittel());
    expect(ukerader()).toEqual(['Uke 9', 'Uke 10', 'Uke 11', 'Uke 12', 'Uke 13', 'Uke 14']);
    expect(screen.getByRole('main').contains(rutenett())).toBe(true);
    expect(screen.queryByText(FORKLARING)).toBeNull();
  });

  it('har månedsnavigasjonen i stedet for årvelgeren, foran «Ny aktivitet» og hovedinnholdet', async () => {
    await start();
    expect(manedsnavigasjon()).toBeNull();
    fireEvent.click(maned(3));
    expect(screen.queryByRole('navigation', { name: 'Kalenderår' })).toBeNull();
    const header = screen.getByRole('banner');
    const rekkefolge = [...header.querySelectorAll('button')].map((b) => b.getAttribute('aria-label') ?? b.textContent);
    expect(rekkefolge).toEqual([
      'Forrige måned: Februar 2026',
      'Neste måned: April 2026',
      'Til årsvisning (2026)',
      'Ny aktivitet',
      'Last opp dokument',
    ]);
    expect(header.contains(sidetittel())).toBe(true);
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    // «Ny aktivitet» is still the only primary button.
    expect([...document.querySelectorAll('.button--primary')]).toEqual([nyKnapp()]);
  });

  it('sier når måneden er tom, og ikke når noe berører den', async () => {
    await start([aktivitet('2026-04-01')]);
    fireEvent.click(maned(3));
    expect(status().textContent).toBe('Ingen aktiviteter er lagt inn i mars 2026.');
    expect(ukerader()).toHaveLength(6);
    fireEvent.click(knapp('Neste måned: April 2026'));
    expect(status().textContent).toBe('');
  });

  it('bytter måned over årsskiftet og tilbake, med fokus på sidetittelen', async () => {
    await start();
    fireEvent.click(maned(12));
    fireEvent.click(knapp('Neste måned: Januar 2027'));
    expect(sidetittel().textContent).toBe('Januar 2027');
    expect(document.activeElement).toBe(sidetittel());
    expect(ukerader()).toEqual(['Uke 53', 'Uke 1', 'Uke 2', 'Uke 3', 'Uke 4']);
    expect(knapp('Til årsvisning (2027)')).toBeTruthy();
    fireEvent.click(knapp('Forrige måned: Desember 2026'));
    expect(sidetittel().textContent).toBe('Desember 2026');
    expect(document.activeElement).toBe(sidetittel());
  });
});

describe('F2: til årsvisningen', () => {
  /** From March 2026 to January 2027 and back to the year view. */
  async function turRetur() {
    await start();
    fireEvent.click(maned(3));
    for (let i = 0; i < 10; i++) fireEvent.click(knapp(/^Neste måned/));
    expect(sidetittel().textContent).toBe('Januar 2027');
    tilArsvisning(2027);
  }

  it('viser kalenderåret til måneden, med sist besøkte måned markert og i fokus', async () => {
    await turRetur();
    expect(rutenett()).toBeNull();
    expect(manedsnavigasjon()).toBeNull();
    expect(sidetittel().textContent).toBe('Årshjulet');
    expect(valgtAr()).toBe('2027');
    expect(screen.getByRole('application', { name: 'Årshjul 2027' })).toBeTruthy();
    expect(valgttekst()).toBe('Valgt: Januar 2027');
    expect(maned(1).getAttribute('aria-label')).toBe('Valgt: Januar 2027, 2 aktiviteter: U 2');
    expect(maned(1).querySelector('.arshjul__valgt')).not.toBeNull();
    expect(tabulatorstopp()).toEqual([maned(1)]);
    expect(document.activeElement).toBe(maned(1));
  });

  it('flytter tabulatorstoppet til sist besøkte måned, ikke den som ble åpnet', async () => {
    await start();
    fireEvent.click(maned(3));
    fireEvent.click(knapp('Neste måned: April 2026'));
    tilArsvisning(2026);
    expect(tabulatorstopp()).toEqual([maned(4)]);
    expect(document.activeElement).toBe(maned(4));
    expect(valgttekst()).toBe('Valgt: April 2026');
  });

  it('en holdt Enter fra «Til årsvisning» åpner ikke måneden igjen', async () => {
    await start();
    fireEvent.click(maned(3));
    tilArsvisning(2026);
    fireEvent.keyDown(document.activeElement!, { key: 'Enter', repeat: true });
    expect(manedsnavigasjon()).toBeNull();
    expect(document.activeElement).toBe(maned(3));
  });

  it('har ingen markering i et annet år, og den kommer tilbake i året til måneden', async () => {
    await turRetur();
    ga(2026);
    expect(valgttekst()).toBeNull();
    expect(hjulet().querySelector('.arshjul__valgt')).toBeNull();
    expect(maneder().some((m) => m.getAttribute('aria-label')?.startsWith('Valgt'))).toBe(false);
    ga(2027);
    expect(valgttekst()).toBe('Valgt: Januar 2027');
  });

  it('har ingen markering før en måned er besøkt', async () => {
    await start();
    expect(valgttekst()).toBeNull();
    expect(document.activeElement).toBe(document.body);
  });

  it('henter ikke planen på nytt når måneder åpnes, byttes og lukkes', async () => {
    await turRetur();
    fireEvent.click(maned(1));
    tilArsvisning(2027);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

/**
 * True if the status region that `handling` brings into the page gets its text
 * after it is there. Text it already has when it appears leaves no change inside it.
 */
function fyllesEtterVisning(handling: () => void): boolean {
  const endringer: MutationRecord[] = [];
  const observator = new MutationObserver((nye) => endringer.push(...nye));
  observator.observe(document.body, { childList: true, subtree: true });
  handling();
  endringer.push(...observator.takeRecords());
  observator.disconnect();
  return endringer.some((endring) => endring.target === status() && endring.addedNodes.length > 0);
}

describe('F1: status-området etter retur fra F2', () => {
  it('kommer tomt inn i siden og får teksten etterpå', async () => {
    await start([]);
    fireEvent.click(maned(3));
    expect(fyllesEtterVisning(() => tilArsvisning(2026))).toBe(true);
    expect(status().textContent).toBe('Ingen aktiviteter er lagt inn i 2026');
  });
});

describe('F2: «Ny aktivitet»', () => {
  async function apneMars(aktiviteter: Aktivitet[] = EKSEMPLER, klokke: () => Date = NOVEMBER_2026) {
    await start(aktiviteter, klokke);
    fetchMock.mockImplementation((_url, init) =>
      Promise.resolve(init?.method === 'POST' ? lagretSvar(init) : planSvar(aktiviteter)),
    );
    fireEvent.click(maned(3));
  }

  it('åpner skjemaet med «Tittel» i fokus og ingen dato utfylt; begge datovelgerne åpner på mars 2026', async () => {
    await apneMars();
    fireEvent.click(nyKnapp());
    const felt = (etikett: RegExp) => within(skjemaet()!).getByLabelText<HTMLInputElement>(etikett);
    expect(document.activeElement).toBe(felt(/^Tittel/));
    expect(felt(/^Startdato/).value).toBe('');
    expect(felt(/^Sluttdato/).value).toBe('');
    for (const navn of ['startdato', 'sluttdato']) {
      // Also when the field holds text that is not a date; a valid date decides the month instead (14.12).
      fireEvent.change(felt(new RegExp(`^${navn}`, 'i')), { target: { value: '24.13.2026' } });
      fireEvent.click(knapp(`Åpne datovelger for ${navn}`));
      const velgeren = screen.getByRole('group', { name: `Datovelger for ${navn}` });
      expect(within(velgeren).getByText('Mars 2026')).toBeTruthy();
      expect(velgeren.querySelector('[aria-selected="true"], [aria-pressed="true"]')).toBeNull();
      expect(document.activeElement?.getAttribute('aria-label')).toBe('1. mars 2026');
      fireEvent.click(knapp(`Åpne datovelger for ${navn}`));
    }
  });

  it('etter retur til årsvisningen åpner datovelgerne på måneden i dag igjen', async () => {
    await apneMars();
    tilArsvisning(2026);
    fireEvent.click(nyKnapp());
    for (const navn of ['startdato', 'sluttdato']) {
      fireEvent.click(knapp(`Åpne datovelger for ${navn}`));
      const velgeren = screen.getByRole('group', { name: `Datovelger for ${navn}` });
      expect(within(velgeren).getByText('November 2026')).toBeTruthy();
      expect(document.activeElement?.getAttribute('aria-label')).toBe('28. november 2026');
      fireEvent.click(knapp(`Åpne datovelger for ${navn}`));
    }
  });

  it('gir dagen i dag fokus i datovelgeren når den er i vist måned', async () => {
    await apneMars(EKSEMPLER, () => new Date(2026, 2, 18, 12, 0));
    fireEvent.click(nyKnapp());
    fireEvent.click(knapp('Åpne datovelger for startdato'));
    expect(document.activeElement?.getAttribute('aria-label')).toBe('18. mars 2026');
  });

  it.each([
    ['«Avbryt»', () => fireEvent.click(knapp('Avbryt'))],
    ['Esc', () => fireEvent.keyDown(document.activeElement!, { key: 'Escape' })],
  ])('%s: brukeren er fortsatt i mars 2026 med fokus på «Ny aktivitet»', async (_navn, lukk) => {
    await apneMars();
    fireEvent.click(nyKnapp());
    lukk();
    expect(sidetittel().textContent).toBe('Mars 2026');
    expect(document.activeElement).toBe(nyKnapp());
    expect(stripe()).toBeNull();
  });

  it.each([
    ['24.03.2026', '25.03.2026'],
    ['31.03.2026', '02.04.2026'],
  ])('lagret %s–%s: brukeren blir i mars, med melding uten lenke', async (startdato, sluttdato) => {
    await apneMars();
    await lagreNy({ startdato, sluttdato });
    expect(sidetittel().textContent).toBe('Mars 2026');
    expect(document.activeElement).toBe(nyKnapp());
    expect(stripe()).toBe(`Aktiviteten «Skyteøvelse» er lagret (${startdato}–${sluttdato}).`);
  });

  it.each([
    ['01.04.2026', '01.04.2026', '01.04.2026', 'Gå til april 2026 →', 'April 2026'],
    ['05.01.2027', '06.01.2027', '05.01.2027–06.01.2027', 'Gå til januar 2027 →', 'Januar 2027'],
  ])('lagret %s–%s: «Den vises ikke i mars 2026.» og lenken til startmåneden', async (startdato, sluttdato, periode, lenke, tittel) => {
    await apneMars();
    await lagreNy({ startdato, sluttdato });
    expect(sidetittel().textContent).toBe('Mars 2026');
    expect(stripe()).toBe(`Aktiviteten «Skyteøvelse» er lagret (${periode}). Den vises ikke i mars 2026. ${lenke}`);
    knapp(lenke).focus();
    fireEvent.click(knapp(lenke));
    expect(sidetittel().textContent).toBe(tittel);
    expect(document.activeElement).toBe(sidetittel());
    expect(stripe()).toBe(`Aktiviteten «Skyteøvelse» er lagret (${periode}).`);
    // The new activity is there without a new fetch.
    expect(status().textContent).toBe('');
    expect(kall('GET')).toHaveLength(1);
  });

  it('F1 i 2025: lagring over et senere årsskifte gir lenken til desember 2026', async () => {
    await startMedLagring();
    ga(2025);
    await lagreNy({ startdato: '30.12.2026', sluttdato: '02.01.2027' });
    expect(stripe()).toContain('Den vises ikke i 2025.');
    fireEvent.click(knapp('Gå til desember 2026 →'));
    expect(sidetittel().textContent).toBe('Desember 2026');
    expect(document.activeElement).toBe(sidetittel());
    tilArsvisning(2026);
    expect(valgtAr()).toBe('2026');
    expect(document.activeElement).toBe(maned(12));
  });

  it('en åpen melding blir stående når visningen byttes; tillegget og lenken følger vist periode', async () => {
    await startMedLagring();
    await lagreNy({ startdato: '01.04.2026', sluttdato: '01.04.2026' });
    const lagretTekst = 'Aktiviteten «Skyteøvelse» er lagret (01.04.2026).';
    expect(stripe()).toBe(lagretTekst);
    fireEvent.click(maned(3));
    expect(stripe()).toBe(`${lagretTekst} Den vises ikke i mars 2026. Gå til april 2026 →`);
    fireEvent.click(knapp('Neste måned: April 2026'));
    expect(stripe()).toBe(lagretTekst);
    tilArsvisning(2026);
    expect(stripe()).toBe(lagretTekst);
    ga(2027);
    expect(stripe()).toBe(`${lagretTekst} Den vises ikke i 2027. Gå til april 2026 →`);
    expect(kall('GET')).toHaveLength(1);
  });

  it('«Lukk» i meldingen virker i månedsvisningen og gir fokus til «Ny aktivitet»', async () => {
    await apneMars();
    await lagreNy();
    fireEvent.click(lukkStripen());
    expect(stripe()).toBeNull();
    expect(document.activeElement).toBe(nyKnapp());
    expect(sidetittel().textContent).toBe('Mars 2026');
  });

  it('«Lukk» med mus lukker uten å flytte fokus, så ingen skjult knapp får det', async () => {
    await apneMars();
    await lagreNy();
    // A mouse click puts the focus on the button itself, which then disappears with the strip.
    lukkStripen().focus();
    const fokus = vi.spyOn(nyKnapp(), 'focus');
    fireEvent.click(lukkStripen(), { detail: 1 });
    expect(stripe()).toBeNull();
    expect(fokus).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(document.body);
  });

  it('«Lukk» med tastatur gir fokus til «Ny aktivitet» og ruller dit', async () => {
    await apneMars();
    await lagreNy();
    const fokus = vi.spyOn(nyKnapp(), 'focus');
    fireEvent.click(lukkStripen(), { detail: 0 });
    expect(stripe()).toBeNull();
    expect(document.activeElement).toBe(nyKnapp());
    expect(fokus).toHaveBeenCalledTimes(1);
    // No preventScroll: the keyboard user must see where the focus went.
    expect(fokus.mock.calls[0]).toEqual([]);
  });
});

describe('F2: aktivitetene i rutenettet', () => {
  const blokk = (name: string | RegExp) => within(rutenett()!).getByRole('button', { name });

  async function apneMars(aktiviteter: Aktivitet[]) {
    await startMedLagring(aktiviteter);
    fireEvent.click(maned(3));
  }

  it('viser en aktivitet som lagres fra F2, uten omlasting', async () => {
    await apneMars([]);
    expect(within(rutenett()!).queryAllByRole('button')).toHaveLength(0);
    await lagreNy({ startdato: '24.03.2026', sluttdato: '24.03.2026' });
    expect(blokk('Skyteøvelse [Ø], Øvelser og oppdrag, 24.03.2026').textContent).toBe('Skyteøvelse [Ø]');
    expect(status().textContent).toBe('');
    expect(kall('GET')).toHaveLength(1);
  });

  it('teller en aktivitet med flere blokker som én i planen: blokkene hører til samme aktivitet', async () => {
    const lang = aktivitet('2026-03-02', '2026-03-13');
    await apneMars([lang]);
    const navn = `${lang.tittel} [U], Utdanning og trening, 02.03.2026–13.03.2026`;
    expect(within(rutenett()!).getAllByRole('button').map((b) => b.getAttribute('aria-label'))).toEqual([
      `${navn}, fortsetter i neste uke`,
      `${navn}, fortsetter fra forrige uke`,
    ]);
    tilArsvisning(2026);
    expect(antall()).toEqual(i(3));
  });

  it.each([
    ['blokken', /^Fiktiv aktivitet/],
    ['raden i dagsoversikten', /^Fiktiv aktivitet/],
  ])('setter fokus på %s når den velges, også uten fokus fra klikket (Safari), uten nye kall', async (hva, name) => {
    await apneMars([aktivitet('2026-03-18'), aktivitet('2026-03-19'), aktivitet('2026-03-18'), aktivitet('2026-03-18')]);
    if (hva !== 'blokken') fireEvent.click(blokk('+1 flere aktivitet onsdag 18. mars 2026'));
    const knappen = within(hva === 'blokken' ? rutenett()! : dagsoversikten()!).getAllByRole('button', { name })[0]!;
    fireEvent.click(knappen);
    fireEvent.click(lukkDetaljene());
    // Focus was put on the button before the modal opened, so it can come back.
    expect(document.activeElement).toBe(knappen);
    expect(sidetittel().textContent).toBe('Mars 2026');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

const detaljene = () => screen.queryByRole('dialog', { name: 'Aktivitetsdetaljer' });
const lukkDetaljene = () => within(detaljene()!).getByRole('button', { name: 'Lukk' });
const feltene = () => [...detaljene()!.querySelectorAll('dd')].map((el) => el.textContent);

const LUKKEMATER: [string, () => void][] = [
  ['«Lukk»', () => fireEvent.click(lukkDetaljene())],
  ['Esc', () => fireEvent.keyDown(document.activeElement!, { key: 'Escape' })],
];

describe('F3: aktivitetsdetaljer', () => {
  const vinterovelse: Aktivitet = {
    ...aktivitet('2026-03-02', '2026-03-13'),
    tittel: 'Vinterøvelse',
    kategori: 'Ø',
    merknader: 'Første avsnitt.\n\nAndre avsnitt.\nNy linje.',
  };
  const blokkene = () => [...rutenett()!.querySelectorAll<HTMLElement>('.aktivitetsblokk')];

  async function apneMars(aktiviteter: Aktivitet[]) {
    await startMedLagring(aktiviteter);
    fireEvent.click(maned(3));
  }

  it.each([
    ['første', 0],
    ['andre', 1],
  ])('åpnes fra blokken i %s ukerad med alle feltene og hele perioden, over en sperret månedsvisning', async (_navn, nr) => {
    await apneMars([vinterovelse]);
    const blokken = blokkene()[nr]!;
    expect(blokken.tagName).toBe('BUTTON');
    // A native button gives click from Enter and space; nothing may stop that.
    expect(fireEvent.keyDown(blokken, { key: 'Enter' })).toBe(true);
    expect(fireEvent.keyDown(blokken, { key: ' ' })).toBe(true);
    fireEvent.click(blokken);
    expect(screen.getAllByRole('dialog')).toHaveLength(1);
    expect(document.activeElement).toBe(detaljene());
    expect(feltene()).toEqual([
      'Vinterøvelse',
      '02.03.2026',
      '13.03.2026',
      'Ø – Øvelser og oppdrag',
      'Fiktivt lag',
      'Første avsnitt.\n\nAndre avsnitt.\nNy linje.',
    ]);
    expect(rutenett()!.closest('[inert]')).not.toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it.each(LUKKEMATER)('%s gir samme månedsvisning med fokus på blokken som åpnet', async (_navn, lukk) => {
    await apneMars([vinterovelse]);
    const blokken = blokkene()[1]!;
    fireEvent.click(blokken);
    lukk();
    expect(detaljene()).toBeNull();
    expect(sidetittel().textContent).toBe('Mars 2026');
    expect(document.activeElement).toBe(blokken);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it.each(LUKKEMATER)('fra en rad: dagsoversikten ligger bak, og %s gir fokus tilbake til raden', async (_navn, lukk) => {
    await apneMars(FR13_MARS);
    fireEvent.click(document.querySelector<HTMLElement>('button[aria-label="+3 flere aktiviteter onsdag 18. mars 2026"]')!);
    const rad = within(dagsoversikten()!).getByRole('button', { name: /^Koordineringsmøte,/ });
    fireEvent.click(rad);
    expect(feltene()[0]).toBe('Koordineringsmøte');
    expect(dagsoversikten()!.closest('[inert]')).not.toBeNull();
    lukk();
    expect(detaljene()).toBeNull();
    expect(dagsoverskriften()!.textContent).toBe('Onsdag 18. mars 2026 – 5 aktiviteter');
    expect(document.activeElement).toBe(rad);
    expect(sidetittel().textContent).toBe('Mars 2026');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('stopper en holdt Enter på blokken etter «Lukk», og detaljene er lukket med fokus på blokken', async () => {
    await apneMars([vinterovelse]);
    const blokken = blokkene()[0]!;
    fireEvent.click(blokken);
    fireEvent.click(lukkDetaljene());
    expect(detaljene()).toBeNull();
    expect(document.activeElement).toBe(blokken);
    // jsdom does not turn a key into a click, so only the stopped key press is observable here.
    expect(fireEvent.keyDown(blokken, { key: 'Enter', repeat: true })).toBe(false);
    expect(detaljene()).toBeNull();
    expect(document.activeElement).toBe(blokken);
  });

  it.each([
    ['en blokk', false, () => sidetittel()],
    ['en rad, mens dagen fortsatt har aktiviteter', true, () => dagsoverskriften()!],
    ['en rad, når dagen blir tom', true, () => sidetittel(), 4],
  ])('lukkes når et sent svar fjerner aktiviteten åpnet fra %s, med fokus på et varig element', async (_navn, fraRad, mal, borte = 1) => {
    const samme = ['Alfa', 'Bravo', 'Charlie', 'Delta'].map((tittel) => ({ ...aktivitet('2026-03-18'), tittel }));
    await startMedLagring(samme);
    // A save with unknown outcome in a form that is then closed: its fetch answers late and replaces the plan.
    const sen = utsatt<Response>();
    fetchMock.mockRejectedValueOnce(new TypeError('brudd'));
    fetchMock.mockReturnValueOnce(sen.lofte);
    fireEvent.click(maned(3));
    fireEvent.click(nyKnapp());
    fyllOgLagre({ tittel: 'Usikker øvelse' });
    await waitFor(() => expect(kall('GET')).toHaveLength(2));
    fireEvent.click(knapp('Avbryt'));
    fireEvent.click(knapp('Forkast endringene'));
    if (fraRad) fireEvent.click(document.querySelector<HTMLElement>('.manedsrutenett__flere')!);
    const valgt = fraRad
      ? within(dagsoversikten()!).getByRole('button', { name: /^Delta,/ })
      : within(rutenett()!).getByRole('button', { name: /^Alfa \[.\],/ });
    fireEvent.click(valgt);
    // The chosen activity is gone, alone or with the rest of the day.
    await act(async () => sen.los(planSvar(!fraRad ? samme.slice(1) : borte === 1 ? samme.slice(0, 3) : [])));
    expect(detaljene()).toBeNull();
    expect(valgt.isConnected).toBe(false);
    expect(document.activeElement).toBe(mal());
  });
});

const dagsoversikten = () => document.querySelector<HTMLElement>('.dagsoversikt');
const dagsoverskriften = () => document.querySelector<HTMLElement>('[data-fokusmaal="dagsoversikt"]');

describe('F2: dagsoversikten', () => {
  const FLERE_12 = '+1 flere aktivitet torsdag 12. mars 2026';
  const FLERE_18 = '+3 flere aktiviteter onsdag 18. mars 2026';

  async function apneListen() {
    await startMedLagring(FR13_MARS);
    fireEvent.click(maned(3));
    fireEvent.click(flereKnapp(FLERE_18));
  }

  /** «+N flere» by its name. Looked up directly: a role query over the full month is slow. */
  const flereKnapp = (name: string) => document.querySelector<HTMLElement>(`button[aria-label="${name}"]`)!;
  const lukkListen = () => fireEvent.click(within(dagsoversikten()!).getByRole('button', { name: 'Lukk' }));

  it('åpnes fra «+N flere», og Esc og «Lukk» gir fokus tilbake dit, uten nye kall', async () => {
    await apneListen();
    expect(dagsoverskriften()!.textContent).toBe('Onsdag 18. mars 2026 – 5 aktiviteter');
    expect(document.activeElement).toBe(dagsoverskriften());
    expect(screen.getByRole('main').contains(dagsoversikten())).toBe(true);
    fireEvent.keyDown(document.activeElement!, { key: 'Escape' });
    expect(dagsoversikten()).toBeNull();
    expect(document.activeElement).toBe(flereKnapp(FLERE_18));
    fireEvent.click(flereKnapp(FLERE_18));
    fireEvent.click(flereKnapp(FLERE_12));
    lukkListen();
    expect(document.activeElement).toBe(flereKnapp(FLERE_12));
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['‹', 'Forrige måned: Februar 2026', 'Neste måned: Mars 2026'],
    ['›', 'Neste måned: April 2026', 'Forrige måned: Mars 2026'],
  ])('er lukket etter %s, også når man går tilbake', async (_navn, bort, tilbake) => {
    await apneListen();
    const bortKnapp = knapp(bort);
    act(() => bortKnapp.focus());
    fireEvent.click(bortKnapp);
    expect(dagsoversikten()).toBeNull();
    // P03: a change made with a button leaves the focus on that button.
    expect(document.activeElement).toBe(bortKnapp);
    fireEvent.click(knapp(tilbake));
    expect(sidetittel().textContent).toBe('Mars 2026');
    expect(dagsoversikten()).toBeNull();
  });

  it('er lukket etter «Til årsvisning» og retur til måneden', async () => {
    await apneListen();
    tilArsvisning(2026);
    expect(dagsoversikten()).toBeNull();
    expect(document.activeElement).toBe(maned(3));
    fireEvent.click(maned(3));
    expect(dagsoversikten()).toBeNull();
  });

  it('består bak «Ny aktivitet», der Esc bare lukker skjemaet', async () => {
    await apneListen();
    fireEvent.click(nyKnapp());
    expect(dagsoversikten()!.closest('[inert]')).not.toBeNull();
    fireEvent.keyDown(document.activeElement!, { key: 'Escape' });
    expect(skjemaet()).toBeNull();
    fireEvent.keyDown(document.activeElement!, { key: 'Escape', repeat: true });
    expect(dagsoversikten()).not.toBeNull();
    expect(document.activeElement).toBe(nyKnapp());
  });

  it('får med en aktivitet som lagres mens den er åpen', async () => {
    await apneListen();
    await lagreNy({ startdato: '18.03.2026', sluttdato: '18.03.2026' });
    expect(dagsoverskriften()!.textContent).toBe('Onsdag 18. mars 2026 – 6 aktiviteter');
    expect(within(dagsoversikten()!).getByRole('button', { name: /^Skyteøvelse,/ })).toBeTruthy();
  });

  it('FR-13: fra F1 finnes hver av 20 aktiviteter i mars 2026 som blokk eller som rad', async () => {
    await start(FR13_MARS);
    fireEvent.click(maned(3));
    const navn = (knapper: Iterable<Element>) => [...knapper].map((k) => k.getAttribute('aria-label')!);
    const blokker = navn(rutenett()!.querySelectorAll('.aktivitetsblokk'));
    const flere = within(rutenett()!).getAllByRole('button', { name: /^\+\d+ flere/ });
    expect(navn(flere)).toEqual([FLERE_12, FLERE_18]);

    const rader: string[] = [];
    for (const knappen of flere) {
      fireEvent.click(knappen);
      rader.push(...navn(within(within(dagsoversikten()!).getByRole('list')).getAllByRole('button')));
    }

    const finnes = (liste: string[], { tittel }: Aktivitet) => liste.some((n) => n.startsWith(`${tittel}, `) || n.startsWith(`${tittel} [`));
    expect(FR13_MARS).toHaveLength(20);
    expect(FR13_MARS.filter((a) => finnes(blokker, a))).toHaveLength(16);
    const utenBlokk = FR13_MARS.filter((a) => !finnes(blokker, a));
    expect(utenBlokk).toHaveLength(4);
    expect(utenBlokk.filter((a) => !finnes(rader, a))).toEqual([]);
    expect(rader).toHaveLength(3 + 5);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

describe('F2 uten hentet plan (åpnet fra meldingen)', () => {
  /** Saves while the first fetch is unanswered, so is the one after it, and opens the month from the message. */
  async function apneUtenPlan() {
    const oppstart = utsatt<Response>();
    const etterpa = utsatt<Response>();
    const hentinger = [oppstart.lofte, etterpa.lofte];
    fetchMock.mockImplementation((_url, init) =>
      init?.method === 'POST' ? Promise.resolve(lagretSvar(init)) : hentinger.shift()!,
    );
    render(<App klokke={NOVEMBER_2026} />);
    await lagreNy({ startdato: '12.01.2027', sluttdato: '12.01.2027' });
    fireEvent.click(knapp('Gå til januar 2027 →'));
    return { etterpa };
  }

  it('viser «Henter planen …» uten rutenett og tom-melding, og rutenettet når planen kommer', async () => {
    const { etterpa } = await apneUtenPlan();
    expect(sidetittel().textContent).toBe('Januar 2027');
    expect(rutenett()).toBeNull();
    expect(status().textContent).toBe('Henter planen …');
    await act(async () => etterpa.los(planSvar([aktivitet('2027-01-12')])));
    expect(ukerader()).toHaveLength(5);
    expect(status().textContent).toBe('');
    expect(document.activeElement).toBe(sidetittel());
  });

  /** Saves after the first fetch has failed, as every later one does. */
  async function lagreEtterFeil() {
    fetchMock.mockImplementation((_url, init) =>
      init?.method === 'POST' ? Promise.resolve(lagretSvar(init)) : Promise.reject(new TypeError('Failed to fetch')),
    );
    render(<App klokke={NOVEMBER_2026} />);
    await screen.findByRole('alert');
    await lagreNy({ startdato: '12.01.2027', sluttdato: '12.01.2027' });
  }

  it('viser feilmeldingen når planen ikke kunne hentes', async () => {
    await lagreEtterFeil();
    fireEvent.click(knapp('Gå til januar 2027 →'));
    expect(rutenett()).toBeNull();
    expect(screen.getByRole('alert').textContent).toBe(KUNNE_IKKE_HENTES);
  });

  it('har status-området tomt når visningen kommer inn, og setter «Henter planen …» inn etterpå', async () => {
    fetchMock.mockImplementation((_url, init) =>
      init?.method === 'POST' ? Promise.resolve(lagretSvar(init)) : new Promise<Response>(() => {}),
    );
    render(<App klokke={NOVEMBER_2026} />);
    await lagreNy({ startdato: '12.01.2027', sluttdato: '12.01.2027' });
    expect(fyllesEtterVisning(() => fireEvent.click(knapp('Gå til januar 2027 →')))).toBe(true);
    expect(status().textContent).toBe('Henter planen …');
  });

  it('gir fokus til «Ny aktivitet» ved retur uten hjul også når hentingen har feilet', async () => {
    await lagreEtterFeil();
    fireEvent.click(knapp('Gå til januar 2027 →'));
    tilArsvisning(2027);
    ingenHjul();
    expect(screen.getByRole('alert').textContent).toBe(KUNNE_IKKE_HENTES);
    expect(document.activeElement).toBe(nyKnapp());
  });

  it('gir fokus til «Ny aktivitet» ved retur uten hjul, og et hjul som kommer senere tar ikke fokus', async () => {
    const { etterpa } = await apneUtenPlan();
    tilArsvisning(2027);
    ingenHjul();
    expect(document.activeElement).toBe(nyKnapp());
    const lukk = lukkStripen();
    act(() => lukk.focus());
    await act(async () => etterpa.los(planSvar([])));
    expect(hjulet()).toBeTruthy();
    expect(document.activeElement).toBe(lukk);
    expect(valgttekst()).toBe('Valgt: Januar 2027');
  });
});

describe('F1: «Ny aktivitet»', () => {
  it('er primærknappen etter årvelgeren i toppfeltet, og den eneste i flaten', async () => {
    await start();
    expect(velger().compareDocumentPosition(nyKnapp()) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(velger().contains(nyKnapp())).toBe(false);
    expect(nyKnapp().getAttribute('type')).toBe('button');
    expect([...document.querySelectorAll('.button--primary')]).toEqual([nyKnapp()]);
    expect(nyKnapp().tabIndex).toBe(0);
  });

  it('åpner skjemaet med fokus i «Tittel» over en sperret bakgrunn; bare én modal', async () => {
    await start();
    expect(skjemaet()).toBeNull();
    fireEvent.click(nyKnapp());
    expect(document.activeElement).toBe(within(skjemaet()!).getByLabelText(/^Tittel/));
    expect(nyKnapp().closest('[inert]')).not.toBeNull();
    fireEvent.click(nyKnapp());
    expect(screen.getAllByRole('dialog')).toHaveLength(1);
  });

  it('åpner ikke skjemaet når en holdt Enter har flyttet fokus til knappen', async () => {
    await start();
    // The default action of Enter on a button is a click; repeats must not give one.
    expect(fireEvent.keyDown(nyKnapp(), { key: 'Enter', repeat: true })).toBe(false);
    expect(fireEvent.keyDown(nyKnapp(), { key: 'Enter' })).toBe(true);
  });

  it.each([
    ['«Avbryt»', () => fireEvent.click(knapp('Avbryt'))],
    ['Esc', () => fireEvent.keyDown(document.activeElement!, { key: 'Escape' })],
  ])('%s lukker uten kall og melding, med uendret plan og fokus på «Ny aktivitet»', async (_navn, lukk) => {
    await start();
    const forTall = antall();
    // Also when the press itself did not give the button focus.
    fireEvent.click(nyKnapp());
    lukk();
    expect(skjemaet()).toBeNull();
    expect(document.activeElement).toBe(nyKnapp());
    expect(stripe()).toBeNull();
    expect(antall()).toEqual(forTall);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['«Avbryt»', () => fireEvent.click(knapp('Avbryt'))],
    ['Esc', () => fireEvent.keyDown(document.activeElement!, { key: 'Escape' })],
  ])('%s i et utfylt skjema og «Forkast endringene» gir fokus til «Ny aktivitet» i toppfeltet', async (_navn, lukk) => {
    await start();
    fireEvent.click(nyKnapp());
    fireEvent.change(within(skjemaet()!).getByLabelText(/^Tittel/), { target: { value: 'Skyteøvelse' } });
    lukk();
    fireEvent.click(knapp('Forkast endringene'));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(nyKnapp());
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('gir datovelgeren «i dag» fra klokken, uansett valgt år', async () => {
    await start();
    ga(2030);
    fireEvent.click(nyKnapp());
    fireEvent.click(knapp('Åpne datovelger for startdato'));
    expect(screen.getByText('November 2026')).toBeTruthy();
    expect(knapp('28. november 2026').getAttribute('aria-current')).toBe('date');
  });
});

describe('F1: etter lagring', () => {
  // D2 (manual check 2026-12-05): Narrator did not read the strip. A live region
  // that leaves an inert subtree and gets its text in the same frame is new to
  // the accessibility tree, so its text counts as initial content, not a change.
  it('setter meldingen inn i en senere ramme enn den bakgrunnen blir aktiv igjen i (D2)', async () => {
    await startMedLagring();
    const levende = document.querySelector('[aria-live="polite"]')!;
    let ramme = 0;
    let teller = true;
    const tell = () => {
      ramme += 1;
      if (teller) requestAnimationFrame(tell);
    };
    requestAnimationFrame(tell);
    let aktivIgjen: number | null = null;
    let innsatt: number | null = null;
    let inertVedInnsetting: boolean | null = null;
    const observator = new MutationObserver((poster) => {
      for (const post of poster) {
        if (post.type === 'attributes' && !(post.target as Element).hasAttribute('inert')) aktivIgjen ??= ramme;
        if (post.type === 'childList' && levende.contains(post.target) && levende.textContent !== '') {
          innsatt ??= ramme;
          inertVedInnsetting ??= levende.closest('[inert]') !== null;
        }
      }
    });
    observator.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['inert'] });
    try {
      await lagreNy();
      await waitFor(() => expect(stripe()).toContain('er lagret'));
    } finally {
      observator.disconnect();
      teller = false;
    }
    expect(aktivIgjen).not.toBeNull();
    expect(inertVedInnsetting).toBe(false);
    expect(innsatt!).toBeGreaterThan(aktivIgjen!);
    // Focus return and wording are unchanged.
    expect(document.activeElement).toBe(nyKnapp());
    expect(stripe()).toBe('Aktiviteten «Skyteøvelse» er lagret (24.03.2026–25.03.2026).');
  });

  it('blir i samme år med melding under toppfeltet, fokus på «Ny aktivitet» og mars +1 uten ny henting', async () => {
    await startMedLagring();
    const levende = document.querySelector('[aria-live="polite"]')!;
    expect(levende.textContent).toBe('');
    expect(antall()[2]).toBe(2);
    await lagreNy();

    expect(valgtAr()).toBe('2026');
    expect(stripe()).toBe('Aktiviteten «Skyteøvelse» er lagret (24.03.2026–25.03.2026).');
    // The same live region as before the message, between the top bar and main.
    expect(document.querySelector('.meldingsstripe')?.parentElement).toBe(levende);
    expect(screen.getByRole('banner').compareDocumentPosition(levende)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(levende.compareDocumentPosition(screen.getByRole('main'))).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(levende.closest('[inert]')).toBeNull();
    expect(document.activeElement).toBe(nyKnapp());
    expect(antall()[2]).toBe(3);
    expect(kall('GET')).toHaveLength(1);
    expect(kall('POST')).toHaveLength(1);
  });

  it('annet år: «Gå til januar 2027 →» åpner månedsvisningen med fokus på sidetittelen', async () => {
    await startMedLagring();
    const forTall = antall();
    await lagreNy({ tittel: 'Vinterøvelse 2027', startdato: '12.01.2027', sluttdato: '15.01.2027' });
    expect(antall()).toEqual(forTall);
    expect(stripe()).toContain('(12.01.2027–15.01.2027). Den vises ikke i 2026.');

    const lenke = knapp('Gå til januar 2027 →');
    lenke.focus();
    fireEvent.click(lenke);
    ingenHjul();
    expect(sidetittel().textContent).toBe('Januar 2027');
    expect(document.activeElement).toBe(sidetittel());
    expect(screen.queryByRole('button', { name: /^Gå til januar/ })).toBeNull();
    // The message stays until «Lukk» or a new save.
    expect(stripe()).toBe('Aktiviteten «Vinterøvelse 2027» er lagret (12.01.2027–15.01.2027).');
    expect(fetchMock).toHaveBeenCalledTimes(2);
    tilArsvisning(2027);
    expect(antall()[0]).toBe(3);
  });

  it('«Lukk» fjerner meldingen og gir fokus til «Ny aktivitet»', async () => {
    await startMedLagring();
    await lagreNy();
    lukkStripen().focus();
    fireEvent.click(lukkStripen());
    expect(stripe()).toBeNull();
    expect(document.activeElement).toBe(nyKnapp());
  });

  it('meldingen står til en ny lagring erstatter den', async () => {
    await startMedLagring();
    await lagreNy();
    const forste = stripe();
    ga(2027);
    ga(2026);
    fireEvent.click(nyKnapp());
    fireEvent.click(knapp('Avbryt'));
    expect(stripe()).toBe(forste);
    await lagreNy({ tittel: 'Skytedag', sluttdato: '24.03.2026' });
    expect(document.querySelectorAll('.meldingsstripe')).toHaveLength(1);
    expect(stripe()).toBe('Aktiviteten «Skytedag» er lagret (24.03.2026).');
    expect(antall()[2]).toBe(4);
  });

  it('gir hjulet plassen som er igjen når meldingsstripen vises, endrer høyde og lukkes', async () => {
    let stripehoyde = 78;
    vi.stubGlobal('innerHeight', 1000);
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      const over = 93 + (document.querySelector('.meldingsstripe') ? stripehoyde : 0);
      return { top: this.classList.contains('arshjul') ? over : 0 } as DOMRect;
    });
    const diameter = () => Number(hjulet().querySelector('.arshjul__omriss')?.getAttribute('r')) * 2 + 2;
    await startMedLagring();
    expect(diameter()).toBe(875);
    await lagreNy({ tittel: 'Vinterøvelse 2027', startdato: '12.01.2027', sluttdato: '15.01.2027' });
    expect(diameter()).toBe(797);
    // Without the link the strip gets lower. The link opens the month; the wheel comes back after it.
    stripehoyde = 60;
    fireEvent.click(knapp('Gå til januar 2027 →'));
    tilArsvisning(2027);
    expect(diameter()).toBe(815);
    // A narrower window wraps the text.
    stripehoyde = 120;
    act(() => {
      window.dispatchEvent(new Event('resize'));
    });
    expect(diameter()).toBe(755);
    fireEvent.click(lukkStripen());
    expect(diameter()).toBe(875);
  });
});

describe('F4: redigering fra visningene (Story 2.5)', () => {
  const kurs: Aktivitet = { ...aktivitet('2026-03-18'), tittel: 'Førstehjelpskurs' };

  /** Starts with a plan; the server saves a PUT with the id from the address. */
  async function startMedRedigering(aktiviteter: Aktivitet[]) {
    await start(aktiviteter);
    fetchMock.mockImplementation((url, init) =>
      Promise.resolve(
        init?.method === 'PUT'
          ? jsonSvar(200, { id: String(url).split('/').at(-1), ...(JSON.parse(String(init.body)) as object) })
          : planSvar(aktiviteter),
      ),
    );
  }

  const blokker = (tittel: string) =>
    [...(rutenett()?.querySelectorAll<HTMLElement>('.aktivitetsblokk') ?? [])].filter((b) => b.textContent?.includes(tittel));
  const datoFor = (blokk: HTMLElement) => blokk.closest('td')!.querySelector('time')!.getAttribute('datetime');
  const modalen = () => screen.getByRole('dialog');
  const hentinger = () => fetchMock.mock.calls.filter(([, init]) => (init?.method ?? 'GET') === 'GET');

  /** «Rediger», new dates and «Lagre»; ready when F3 is back. */
  async function flytt(startdato: string, sluttdato: string = startdato) {
    fireEvent.click(knapp('Rediger'));
    const skriv = (etikett: RegExp, verdi: string) =>
      fireEvent.change(within(modalen()).getByLabelText(etikett), { target: { value: verdi } });
    skriv(/^Startdato/, startdato);
    skriv(/^Sluttdato/, sluttdato);
    fireEvent.click(knapp('Lagre'));
    await waitFor(() => expect(detaljene()).not.toBeNull());
    expect(detaljene()!.textContent).toContain('Endringene er lagret.');
    expect(document.activeElement).toBe(knapp('Rediger'));
  }

  it('flyttet en uke: F2 og F1 er oppdatert uten GET, og «Lukk» gir fokus til blokken på den nye dagen', async () => {
    await startMedRedigering([kurs]);
    fireEvent.click(maned(3));
    fireEvent.click(blokker('Førstehjelpskurs')[0]!);
    await flytt('25.03.2026');
    fireEvent.click(lukkDetaljene());
    const [ny, ...flere] = blokker('Førstehjelpskurs');
    expect(flere).toHaveLength(0);
    expect(datoFor(ny!)).toBe('2026-03-25');
    expect(document.activeElement).toBe(ny);
    tilArsvisning(2026);
    expect(antall()).toEqual(i(3));
    expect(hentinger()).toHaveLength(1);
  });

  it('flyttet ut av vist måned: «Lukk» gir fokus til månedsoverskriften, og tallene i F1 flytter seg', async () => {
    await startMedRedigering([kurs]);
    fireEvent.click(maned(3));
    fireEvent.click(blokker('Førstehjelpskurs')[0]!);
    await flytt('15.05.2026');
    fireEvent.click(lukkDetaljene());
    expect(blokker('Førstehjelpskurs')).toHaveLength(0);
    expect(document.activeElement).toBe(sidetittel());
    tilArsvisning(2026);
    expect(antall()).toEqual(i(5));
  });

  it('flyttet ut av vist dag fra en rad: «Lukk» gir fokus til dagsoversiktens overskrift', async () => {
    const samme = [kurs, ...['Bravo', 'Charlie'].map((tittel) => ({ ...aktivitet('2026-03-18'), tittel }))];
    await startMedRedigering(samme);
    fireEvent.click(maned(3));
    fireEvent.click(document.querySelector<HTMLElement>('.manedsrutenett__flere')!);
    fireEvent.click(within(dagsoversikten()!).getByRole('button', { name: /^Førstehjelpskurs,/ }));
    await flytt('25.03.2026');
    fireEvent.click(lukkDetaljene());
    expect(dagsoverskriften()!.textContent).toBe('Onsdag 18. mars 2026 – 2 aktiviteter');
    expect(document.activeElement).toBe(dagsoverskriften());
  });

  /** The PUT gets no answer; the fetch after it shows `etter`. */
  function bruddMedPlan(etter: Aktivitet[]) {
    fetchMock.mockRejectedValueOnce(new TypeError('brudd'));
    fetchMock.mockResolvedValueOnce(planSvar(etter));
  }

  it('ukjent utfall: den hentede planen viser flyttingen i F3 og F2, med nøyaktig én ny GET', async () => {
    await startMedRedigering([kurs]);
    fireEvent.click(maned(3));
    fireEvent.click(blokker('Førstehjelpskurs')[0]!);
    bruddMedPlan([{ ...kurs, startdato: '2026-03-25', sluttdato: '2026-03-25' }]);
    await flytt('25.03.2026');
    expect(feltene().slice(0, 3)).toEqual(['Førstehjelpskurs', '25.03.2026', '25.03.2026']);
    expect(blokker('Førstehjelpskurs').map(datoFor)).toEqual(['2026-03-25']);
    expect(hentinger()).toHaveLength(2);
  });

  it('dagen blir tom mens aktiviteten fra en rad redigeres: dagsoversikten lukkes, og «Lukk» gir fokus til månedsoverskriften', async () => {
    const samme = [kurs, ...['Bravo', 'Charlie'].map((tittel) => ({ ...aktivitet('2026-03-18'), tittel }))];
    await startMedRedigering(samme);
    fireEvent.click(maned(3));
    fireEvent.click(document.querySelector<HTMLElement>('.manedsrutenett__flere')!);
    fireEvent.click(within(dagsoversikten()!).getByRole('button', { name: /^Førstehjelpskurs,/ }));
    // The others are gone from the fetched plan too, for example deleted in another tab.
    bruddMedPlan([{ ...kurs, startdato: '2026-05-15', sluttdato: '2026-05-15' }]);
    await flytt('15.05.2026');
    expect(dagsoversikten()).toBeNull();
    fireEvent.click(lukkDetaljene());
    expect(document.activeElement).toBe(sidetittel());
  });

  it('eneste aktivitet flyttes ut av måneden fra blokken: Esc gir fokus til månedsoverskriften', async () => {
    await startMedRedigering([kurs]);
    fireEvent.click(maned(3));
    fireEvent.click(blokker('Førstehjelpskurs')[0]!);
    await flytt('15.05.2026');
    fireEvent.keyDown(document.activeElement!, { key: 'Escape' });
    expect(document.activeElement).toBe(sidetittel());
  });

  it('meldingen om en ny aktivitet følger redigeringen av den, også lenken', async () => {
    await startMedLagring([]);
    fireEvent.click(maned(3));
    await lagreNy();
    expect(stripe()).toBe('Aktiviteten «Skyteøvelse» er lagret (24.03.2026–25.03.2026).');
    fetchMock.mockImplementationOnce((url, init) =>
      Promise.resolve(jsonSvar(200, { id: String(url).split('/').at(-1), ...(JSON.parse(String(init?.body)) as object) })),
    );
    fireEvent.click(blokker('Skyteøvelse')[0]!);
    await flytt('15.05.2026');
    fireEvent.click(lukkDetaljene());
    expect(stripe()).toBe('Aktiviteten «Skyteøvelse» er lagret (15.05.2026). Den vises ikke i mars 2026. Gå til mai 2026 →');
  });

  it('FR-11: sluttdatoen flyttes til 31.12.2026 fra januar 2027; borte i januar 2027, beholdt i desember 2026', async () => {
    const vinter: Aktivitet = { ...aktivitet('2026-12-30', '2027-01-02'), tittel: 'Vinterøvelse' };
    await startMedRedigering([vinter]);
    ga(2027);
    fireEvent.click(maned(1));
    fireEvent.click(blokker('Vinterøvelse')[0]!);
    await flytt('30.12.2026', '31.12.2026');
    fireEvent.click(lukkDetaljene());
    // The days of December are still in the grid of January, but the month has nothing of its own.
    expect(screen.getByText('Ingen aktiviteter er lagt inn i januar 2027.')).toBeTruthy();
    // The block that opened it is gone, and the grid of January has none for 1 or 2 January or any other day.
    expect(rutenett()!.querySelectorAll('.aktivitetsblokk')).toHaveLength(0);
    expect(document.activeElement).toBe(sidetittel());
    tilArsvisning(2027);
    expect(antall()).toEqual(i());
    ga(2026);
    expect(antall()).toEqual(i(12));
    fireEvent.click(maned(12));
    expect(blokker('Vinterøvelse').length).toBeGreaterThan(0);
    expect(hentinger()).toHaveLength(1);
  });

  it('datovelgeren i redigeringen åpner på aktivitetens dato, ikke på vist måned', async () => {
    await startMedRedigering([{ ...aktivitet('2026-02-25', '2026-03-03'), tittel: 'Over skiftet' }]);
    fireEvent.click(maned(3));
    fireEvent.click(blokker('Over skiftet')[0]!);
    fireEvent.click(knapp('Rediger'));
    fireEvent.click(knapp('Åpne datovelger for startdato'));
    expect(document.querySelector('.datovelger')!.textContent).toMatch(/februar 2026/i);
    expect(document.activeElement?.getAttribute('aria-label')).toBe('25. februar 2026');
  });
});

describe('F5: sletting fra visningene (Story 2.6)', () => {
  const FLERE = (antallet: number) =>
    `button[aria-label="+${antallet} flere ${antallet === 1 ? 'aktivitet' : 'aktiviteter'} onsdag 18. mars 2026"]`;
  const flere = (antallet: number) => document.querySelector<HTMLElement>(FLERE(antallet))!;
  const modalen = () => screen.queryByRole('dialog');
  const blokk = (tittel: string) =>
    [...(rutenett()?.querySelectorAll<HTMLElement>('.aktivitetsblokk') ?? [])].find((b) => b.textContent?.includes(tittel));
  const rad = (tittel: string) =>
    within(dagsoversikten()!).getByRole('button', { name: new RegExp(`^${tittel},`) });
  const kallene = (metode: string) => fetchMock.mock.calls.filter(([, init]) => (init?.method ?? 'GET') === metode);
  const dag = (...titler: string[]): Aktivitet[] => titler.map((tittel) => ({ ...aktivitet('2026-03-18'), tittel }));
  const ok = () => new Response(null, { status: 204 });
  const feil = (status: number, code: string) => jsonSvar(status, { code, message: 'Fra serveren.' });

  /** Starts with a plan; the server answers 204 to a DELETE and saves a POST. */
  async function startMedSletting(aktiviteter: Aktivitet[]) {
    await start(aktiviteter);
    fetchMock.mockImplementation((_url, init) =>
      Promise.resolve(init?.method === 'DELETE' ? ok() : init?.method === 'POST' ? lagretSvar(init) : planSvar(aktiviteter)),
    );
  }

  /** «Slett» and the confirmation, for the activity that is open. */
  async function slettDenApne() {
    const tidligere = stripe();
    fireEvent.click(knapp('Slett'));
    fireEvent.click(knapp('Slett aktiviteten'));
    await waitFor(() => expect(modalen()).toBeNull());
    // The message comes two animation frames after the modal has closed (D2).
    await waitFor(() => {
      expect(stripe()).not.toBe(tidligere);
      expect(stripe() ?? '').toMatch(/er slettet\.$|finnes ikke lenger/);
    });
  }

  // D2 also holds for the deletion message: F5 closes and the background stops
  // being inert in the same commit as the message would otherwise be put in.
  it('setter slettemeldingen inn i en senere ramme enn den bakgrunnen blir aktiv igjen i (D2)', async () => {
    const [mote, annen] = dag('Koordineringsmøte', 'Våpenkontroll') as [Aktivitet, Aktivitet];
    await startMedSletting([mote, annen]);
    const levende = document.querySelector('[aria-live="polite"]')!;
    fireEvent.click(maned(3));
    fireEvent.click(blokk('Koordineringsmøte')!);
    let ramme = 0;
    let teller = true;
    const tell = () => {
      ramme += 1;
      if (teller) requestAnimationFrame(tell);
    };
    requestAnimationFrame(tell);
    let aktivIgjen: number | null = null;
    let innsatt: number | null = null;
    let inertVedInnsetting: boolean | null = null;
    const observator = new MutationObserver((poster) => {
      for (const post of poster) {
        if (post.type === 'attributes' && !(post.target as Element).hasAttribute('inert')) aktivIgjen ??= ramme;
        if (post.type === 'childList' && levende.contains(post.target) && levende.textContent !== '') {
          innsatt ??= ramme;
          inertVedInnsetting ??= levende.closest('[inert]') !== null;
        }
      }
    });
    observator.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['inert'] });
    try {
      await slettDenApne();
      await waitFor(() => expect(stripe()).toBe('Koordineringsmøte er slettet.'));
    } finally {
      observator.disconnect();
      teller = false;
    }
    expect(aktivIgjen).not.toBeNull();
    expect(inertVedInnsetting).toBe(false);
    expect(innsatt!).toBeGreaterThan(aktivIgjen!);
    expect(document.activeElement).toBe(sidetittel());
  });

  it('fra rutenettet: samme måned uten aktiviteten, meldingen i stripen og fokus på månedsoverskriften', async () => {
    const [mote, annen] = dag('Koordineringsmøte', 'Våpenkontroll') as [Aktivitet, Aktivitet];
    await startMedSletting([mote, annen]);
    const levende = document.querySelector('[aria-live="polite"]')!;
    fireEvent.click(maned(3));
    fireEvent.click(blokk('Koordineringsmøte')!);
    await slettDenApne();

    expect(sidetittel().textContent).toBe('Mars 2026');
    expect(blokk('Koordineringsmøte')).toBeUndefined();
    expect(blokk('Våpenkontroll')).toBeTruthy();
    expect(stripe()).toBe('Koordineringsmøte er slettet.');
    expect(document.querySelector('.meldingsstripe')?.parentElement).toBe(levende);
    // Only «Lukk»: there is no undo.
    expect([...document.querySelectorAll('.meldingsstripe button')].map((b) => b.textContent)).toEqual(['Lukk']);
    expect(document.activeElement).toBe(sidetittel());
    expect(document.querySelector('[inert]')).toBeNull();
    expect(kallene('DELETE').map(([url]) => url)).toEqual([`/api/activities/${mote.id}`]);
    expect(kallene('GET')).toHaveLength(1);
    tilArsvisning(2026);
    expect(antall()).toEqual([0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
  });

  it('fra rutenettet mens dagsoversikten er åpen: fokus på månedsoverskriften', async () => {
    await startMedSletting(dag('Alfa', 'Bravo', 'Charlie', 'Delta'));
    fireEvent.click(maned(3));
    fireEvent.click(flere(2));
    fireEvent.click(blokk('Alfa')!);
    await slettDenApne();
    expect(dagsoverskriften()!.textContent).toBe('Onsdag 18. mars 2026 – 3 aktiviteter');
    expect(document.activeElement).toBe(sidetittel());
  });

  it('fra dagsoversikten: oversikten oppdateres med fokus på overskriften, til dagen er tom', async () => {
    await startMedSletting(FR13_MARS);
    fireEvent.click(maned(3));
    fireEvent.click(flere(3));
    expect(dagsoverskriften()!.textContent).toBe('Onsdag 18. mars 2026 – 5 aktiviteter');
    for (const [tittel, igjen] of [
      ['Koordineringsmøte', 4],
      ['Våpenkontroll', 3],
      ['Frist: øvelsesrapport', 2],
      ['Samtaler lagførere', 1],
    ] as const) {
      fireEvent.click(rad(tittel));
      await slettDenApne();
      expect(dagsoverskriften()!.textContent).toBe(`Onsdag 18. mars 2026 – ${igjen} ${igjen === 1 ? 'aktivitet' : 'aktiviteter'}`);
      expect(document.activeElement).toBe(dagsoverskriften());
      expect(stripe()).toBe(`${tittel} er slettet.`);
    }
    fireEvent.click(rad('Førstehjelpskurs'));
    await slettDenApne();
    expect(dagsoversikten()).toBeNull();
    expect(document.activeElement).toBe(sidetittel());
    expect(stripe()).toBe('Førstehjelpskurs er slettet.');
    expect(document.querySelectorAll('.meldingsstripe')).toHaveLength(1);
  });

  it.each([
    ['Esc', () => fireEvent.keyDown(document.activeElement!, { key: 'Escape' })],
    ['«Lukk»', () => fireEvent.click(within(dagsoversikten()!).getByRole('button', { name: 'Lukk' }))],
  ])('%s i oversikten når «+N flere» er borte gir fokus til månedsoverskriften', async (_navn, lukk) => {
    await startMedSletting(dag('Alfa', 'Bravo', 'Charlie'));
    fireEvent.click(maned(3));
    fireEvent.click(flere(1));
    fireEvent.click(rad('Charlie'));
    await slettDenApne();
    expect(document.activeElement).toBe(dagsoverskriften());
    expect(flere(1)).toBeNull();
    lukk();
    expect(dagsoversikten()).toBeNull();
    expect(document.activeElement).toBe(sidetittel());
  });

  it('FR-11: en aktivitet over årsskiftet slettet fra januar 2027 er borte i begge periodene og årene', async () => {
    const over: Aktivitet = { ...aktivitet('2026-12-30', '2027-01-02'), tittel: 'Nyttårsvakt' };
    await startMedSletting([over, aktivitet('2026-12-10'), aktivitet('2027-01-20')]);
    expect(antall()[11]).toBe(2);
    ga(2027);
    expect(antall()[0]).toBe(2);
    fireEvent.click(maned(1));
    fireEvent.click(blokk('Nyttårsvakt')!);
    expect(screen.getByRole('dialog').textContent).toContain('30.12.2026');
    await slettDenApne();
    expect(blokk('Nyttårsvakt')).toBeUndefined();
    fireEvent.click(knapp('Forrige måned: Desember 2026'));
    expect(blokk('Nyttårsvakt')).toBeUndefined();
    tilArsvisning(2026);
    expect(antall()[11]).toBe(1);
    ga(2027);
    expect(antall()[0]).toBe(1);
    expect(kallene('GET')).toHaveLength(1);
  });

  it('slettemeldingen erstatter lagringsmeldingen, og en ny lagring erstatter slettemeldingen', async () => {
    await startMedSletting(dag('Alfa'));
    fireEvent.click(maned(3));
    await lagreNy({ tittel: 'Skytedag', startdato: '24.03.2026', sluttdato: '24.03.2026' });
    fireEvent.click(blokk('Skytedag')!);
    await slettDenApne();
    expect(stripe()).toBe('Skytedag er slettet.');
    expect(document.querySelectorAll('.meldingsstripe')).toHaveLength(1);
    await lagreNy({ tittel: 'Ny øvelse' });
    expect(stripe()).toContain('Aktiviteten «Ny øvelse» er lagret');
    fireEvent.click(blokk('Alfa')!);
    await slettDenApne();
    fireEvent.click(lukkStripen());
    expect(stripe()).toBeNull();
    expect(document.activeElement).toBe(nyKnapp());
  });

  it('bekreftet feil: F5 beholdes, ingen melding i stripen, og F2 og F1 viser fortsatt aktiviteten', async () => {
    await startMedSletting(dag('Alfa'));
    fireEvent.click(maned(3));
    fireEvent.click(blokk('Alfa')!);
    fetchMock.mockResolvedValueOnce(feil(500, 'STORE_WRITE_FAILED'));
    fireEvent.click(knapp('Slett'));
    fireEvent.click(knapp('Slett aktiviteten'));
    await waitFor(() => expect(modalen()!.textContent).toContain('Slettingen mislyktes.'));
    expect(stripe()).toBeNull();
    fireEvent.click(knapp('Avbryt'));
    fireEvent.click(knapp('Lukk'));
    expect(document.activeElement).toBe(blokk('Alfa'));
    tilArsvisning(2026);
    expect(antall()[2]).toBe(1);
  });

  it('NOT_FOUND: aktiviteten fjernes, og stripen sier at den ikke finnes lenger', async () => {
    await startMedSletting(dag('Alfa'));
    fireEvent.click(maned(3));
    fireEvent.click(blokk('Alfa')!);
    fetchMock.mockResolvedValueOnce(feil(404, 'NOT_FOUND'));
    await slettDenApne();
    expect(stripe()).toBe('Aktiviteten finnes ikke lenger i planen.');
    expect(blokk('Alfa')).toBeUndefined();
    expect(document.activeElement).toBe(sidetittel());
  });

  it('ukjent utfall som viser seg utført, fra dagsoversikten: samme retur som ved sletting', async () => {
    const plan = dag('Alfa', 'Bravo', 'Charlie');
    await startMedSletting(plan);
    fireEvent.click(maned(3));
    fireEvent.click(flere(1));
    fireEvent.click(rad('Charlie'));
    fetchMock.mockRejectedValueOnce(new TypeError('brudd'));
    fetchMock.mockResolvedValueOnce(planSvar(plan.slice(0, 2)));
    await slettDenApne();
    expect(stripe()).toBe('Charlie er slettet.');
    expect(dagsoverskriften()!.textContent).toBe('Onsdag 18. mars 2026 – 2 aktiviteter');
    expect(document.activeElement).toBe(dagsoverskriften());
    expect(kallene('DELETE')).toHaveLength(1);
  });

  it('vanlig lukking etter en sletting gir igjen fokus til utløseren', async () => {
    await startMedSletting(dag('Alfa', 'Bravo'));
    fireEvent.click(maned(3));
    fireEvent.click(blokk('Alfa')!);
    await slettDenApne();
    const bravo = blokk('Bravo')!;
    fireEvent.click(bravo);
    fireEvent.click(lukkDetaljene());
    expect(document.activeElement).toBe(bravo);
  });

  it('«Avbryt» under hentingen: slettemeldingen erstatter «er lagret» når planen viser at aktiviteten er borte', async () => {
    await startMedSletting([]);
    fireEvent.click(maned(3));
    await lagreNy({ tittel: 'Skytedag', startdato: '24.03.2026', sluttdato: '24.03.2026' });
    expect(stripe()).toContain('er lagret');
    const henting = utsatt<Response>();
    fetchMock.mockRejectedValueOnce(new TypeError('brudd'));
    fetchMock.mockReturnValueOnce(henting.lofte);
    fireEvent.click(blokk('Skytedag')!);
    fireEvent.click(knapp('Slett'));
    fireEvent.click(knapp('Slett aktiviteten'));
    await waitFor(() => expect(kallene('GET')).toHaveLength(2));
    fireEvent.click(knapp('Avbryt'));
    await act(async () => henting.los(planSvar([])));
    expect(modalen()).toBeNull();
    // The message comes two animation frames later (D2).
    await waitFor(() => expect(stripe()).toBe('Skytedag er slettet.'));
    expect(blokk('Skytedag')).toBeUndefined();
    expect(document.activeElement).toBe(sidetittel());
  });

  // D2 for the late answer: the message is not put into a region that is inert behind another modal.
  it('et sent svar om sletting mens en annen aktivitets modal er åpen: meldingen venter til bakgrunnen er aktiv (D2)', async () => {
    const [alfa, bravo] = dag('Alfa', 'Bravo') as [Aktivitet, Aktivitet];
    await startMedSletting([alfa, bravo]);
    const levende = document.querySelector('[aria-live="polite"]')!;
    fireEvent.click(maned(3));
    fireEvent.click(blokk('Alfa')!);
    const henting = utsatt<Response>();
    fetchMock.mockRejectedValueOnce(new TypeError('brudd'));
    fetchMock.mockReturnValueOnce(henting.lofte);
    fireEvent.click(knapp('Slett'));
    fireEvent.click(knapp('Slett aktiviteten'));
    await waitFor(() => expect(kallene('GET')).toHaveLength(2));
    fireEvent.click(knapp('Avbryt'));
    fireEvent.click(lukkDetaljene());
    fireEvent.click(blokk('Bravo')!);
    expect(modalen()).not.toBeNull();
    const inertVed: boolean[] = [];
    const observator = new MutationObserver(() => {
      if (levende.textContent !== '') inertVed.push(levende.closest('[inert]') !== null);
    });
    observator.observe(levende, { subtree: true, childList: true, characterData: true });
    try {
      await act(async () => henting.los(planSvar([bravo])));
      // The activity is gone, but its modal is not the open one and the background is inert.
      expect(modalen()).not.toBeNull();
      await act(async () => new Promise((los) => setTimeout(los, 50)));
      expect(stripe()).toBeNull();
      fireEvent.click(lukkDetaljene());
      await waitFor(() => expect(stripe()).toBe('Alfa er slettet.'));
    } finally {
      observator.disconnect();
    }
    expect(inertVed).not.toContain(true);
    expect(inertVed.length).toBeGreaterThan(0);
  });

  it('App husker ukjent sletteutfall: et nytt F5 hevder ikke at aktiviteten ikke er slettet', async () => {
    const plan = dag('Alfa');
    await startMedSletting(plan);
    fireEvent.click(maned(3));
    fireEvent.click(blokk('Alfa')!);
    fetchMock.mockRejectedValueOnce(new TypeError('brudd'));
    fetchMock.mockResolvedValueOnce(planSvar(plan));
    fireEvent.click(knapp('Slett'));
    fireEvent.click(knapp('Slett aktiviteten'));
    await waitFor(() => expect(knapp('Prøv igjen')).toBeTruthy());
    expect(stripe()).toBeNull();
    fireEvent.click(knapp('Avbryt'));
    fireEvent.click(knapp('Lukk'));
    tilArsvisning(2026);
    fireEvent.click(maned(3));
    fireEvent.click(blokk('Alfa')!);
    // The new F5 starts by fetching the plan.
    fireEvent.click(knapp('Slett'));
    await waitFor(() => expect(knapp('Prøv igjen')).toBeTruthy());
    fetchMock.mockResolvedValueOnce(feil(500, 'STORE_WRITE_FAILED'));
    fireEvent.click(knapp('Prøv igjen'));
    await waitFor(() => expect(modalen()!.textContent).toContain('Det siste sletteforsøket mislyktes.'));
    expect(kallene('DELETE')).toHaveLength(2);
    expect(modalen()!.textContent).not.toContain('Aktiviteten er ikke slettet');
  });
});

describe('F1: «Ny aktivitet» uten hentet plan', () => {
  const NY = [aktivitet('2026-03-24', '2026-03-25')];

  /** The first GET is `oppstart`; the next ones are the answers in `senere`. */
  function server(oppstart: Promise<Response>, ...senere: Promise<Response>[]) {
    const hentinger = [oppstart, ...senere];
    fetchMock.mockImplementation((_url, init) =>
      init?.method === 'POST' ? Promise.resolve(lagretSvar(init)) : hentinger.shift()!,
    );
    return render(<App klokke={NOVEMBER_2026} />);
  }

  it('virker mens planen hentes; planen hentes etter lagringen, og et eldre svar erstatter den ikke', async () => {
    const oppstart = utsatt<Response>();
    const etterpa = utsatt<Response>();
    server(oppstart.lofte, etterpa.lofte);
    await lagreNy();
    expect(stripe()).toContain('er lagret');
    expect(document.activeElement).toBe(nyKnapp());
    ingenHjul();
    expect(kall('GET')).toHaveLength(2);
    await act(async () => etterpa.los(planSvar(NY)));
    await waitFor(() => expect(antall()).toEqual(i(3)));
    await act(async () => oppstart.los(planSvar([])));
    expect(antall()).toEqual(i(3));
  });

  it('virker når hentingen har feilet; en vellykket henting etter lagringen viser hjulet', async () => {
    server(Promise.reject(new TypeError('Failed to fetch')), Promise.resolve(planSvar(NY)));
    await screen.findByRole('alert');
    await lagreNy();
    await screen.findByRole('application');
    expect(antall()).toEqual(i(3));
    expect(screen.queryByRole('alert')).toBeNull();
    expect(kall('GET')).toHaveLength(2);
  });

  it('beholder feiltilstanden når også hentingen etter lagringen feiler', async () => {
    vi.useFakeTimers();
    server(Promise.reject(new TypeError('Failed to fetch')), Promise.resolve(new Response('<html>', { status: 502 })));
    await vent();
    fireEvent.click(nyKnapp());
    fyllOgLagre();
    await vent();
    expect(skjemaet()).toBeNull();
    // The message comes two animation frames after the form has closed (D2).
    await vent(50);
    expect(stripe()).toContain('er lagret');
    expect(screen.getByRole('alert').textContent).toBe(KUNNE_IKKE_HENTES);
    ingenHjul();
    expect(kall('GET')).toHaveLength(2);
  });
});

describe('F1: eldre hentinger', () => {
  /** Saves with an unknown outcome; the following GET is answered by the test. */
  async function ukjentUtfall(henting: Promise<Response>) {
    fetchMock.mockRejectedValueOnce(new TypeError('brudd'));
    fetchMock.mockReturnValueOnce(henting);
    fireEvent.click(nyKnapp());
    fyllOgLagre({ tittel: 'Usikker øvelse' });
    await waitFor(() => expect(kall('GET')).toHaveLength(2));
  }

  it('en henting fra en lukket modal som svarer etter en nyere lagring, erstatter ikke planen', async () => {
    await startMedLagring([]);
    const gammelHenting = utsatt<Response>();
    await ukjentUtfall(gammelHenting.lofte);
    fireEvent.click(knapp('Avbryt'));
    fireEvent.click(knapp('Forkast endringene'));
    await lagreNy();
    expect(antall()).toEqual(i(3));
    await act(async () => gammelHenting.los(planSvar([])));
    expect(antall()).toEqual(i(3));
  });

  it('en henting fra en lukket modal brukes når ingenting nyere har skjedd', async () => {
    await startMedLagring([]);
    const henting = utsatt<Response>();
    await ukjentUtfall(henting.lofte);
    fireEvent.click(knapp('Avbryt'));
    fireEvent.click(knapp('Forkast endringene'));
    await act(async () => henting.los(planSvar([aktivitet('2026-07-01')])));
    expect(antall()).toEqual(i(7));
    expect(stripe()).toBeNull();
  });

  it('en henting startet etter siste lagring brukes', async () => {
    await startMedLagring([]);
    await lagreNy();
    await ukjentUtfall(Promise.resolve(planSvar([aktivitet('2026-07-01')])));
    await waitFor(() => expect(antall()).toEqual(i(7)));
  });
});

describe('F1: stil', () => {
  const css = readFileSync(path.resolve(import.meta.dirname, '../../client/src/App.css'), 'utf8').replace(
    /\/\*[\s\S]*?\*\//g,
    '',
  );

  it('holder av plass til rullefeltet, så hjulets måling ikke kan veksle uten ende', () => {
    // Without it, a narrow window with the message strip can loop: the vertical scrollbar narrows
    // the page, the strip wraps, the wheel shrinks, the scrollbar goes, and so on until React stops.
    const globale = readFileSync(path.resolve(import.meta.dirname, '../../client/src/styles/global.css'), 'utf8');
    expect(/^html\s*\{([^}]*)\}/m.exec(globale)?.[1]).toContain('scrollbar-gutter: stable');
  });

  it('har den margen rundt hovedinnholdet som hjulstørrelsen regner med', () => {
    expect(/\.app-main\s*\{([^}]*)\}/.exec(css)?.[1]).toContain('padding: var(--space-3) var(--space-4)');
  });

  it('holder tekstkolonnen lesbar ved siden av hjulet også i smale vinduer', () => {
    const rad = /\.arsvisning\s*\{([^}]*)\}/.exec(css)?.[1] ?? '';
    // «safe»: a row wider than the window is never clipped off the left edge.
    expect(rad).toContain('justify-content: safe center');
    expect(rad).not.toMatch(/flex-wrap|flex-direction/);
    expect(/\.arsvisning__tekst\s*\{([^}]*)\}/.exec(css)?.[1]).toContain('min-width: 12em');
  });

  it('har hjulet i egen kolonne, med tegnforklaringen under teksten eller til høyre for hjulet', () => {
    expect(/\.arsvisning\s*\{([^}]*)\}/.exec(css)?.[1]).toContain('grid-template-columns: minmax(12em, 20em) auto');
    // The wheel spans the rows of the text and the key.
    expect(/\.arsvisning__hjul\s*\{([^}]*)\}/.exec(css)?.[1]).toContain('grid-area: 1 / 2 / span 2');
    // Narrow: under the text in the first column. Wide: a third column, beside the wheel.
    expect(/\.arsvisning__tegnforklaring\s*\{([^}]*)\}/.exec(css)?.[1]).toContain('grid-area: 2 / 1');
    // The condition and the rules of the media query, and nothing after it.
    const [, vilkar = '', bred = ''] = /@media([^{]*)\{((?:[^{}]*\{[^{}]*\})*)\s*\}/.exec(css) ?? [];
    expect(vilkar.trim()).toBe('(min-width: 1580px), (min-width: 1440px) and (max-height: 900px)');
    expect(/\.arsvisning\s*\{([^}]*)\}/.exec(bred)?.[1]).toContain('grid-template-columns: minmax(12em, 20em) auto auto');
    expect(/\.arsvisning__tegnforklaring\s*\{([^}]*)\}/.exec(bred)?.[1]).toContain('grid-area: 1 / 3');
  });

  it('fjerner hjulets kolonne uten hjul, så teksten og tegnforklaringen står sammen', () => {
    const uten = String.raw`\.arsvisning:not\(:has\(\.arsvisning__hjul\)\)`;
    const rad = new RegExp(`${uten}\\s*\\{([^}]*)\\}`).exec(css)?.[1];
    expect(rad?.trim()).toBe('grid-template-columns: minmax(12em, 20em);');
    const forklaring = new RegExp(`${uten}\\s+\\.arsvisning__tegnforklaring\\s*\\{([^}]*)\\}`).exec(css)?.[1];
    expect(forklaring?.trim()).toBe('grid-area: 2 / 1;');
  });

  it('bruker bare farger fra global.css og aldri fokusfargen', () => {
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\brgba?\(|\bhsla?\(/i);
    expect(css).not.toContain('--color-focus');
  });
});
