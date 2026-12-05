import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../client/src/App';
import type { Aktivitet } from '../../shared/api';
import { HENTE_FRIST_MS } from '../../shared/grenser';
import { aktivitet, EKSEMPLER, jsonSvar, planSvar, utsatt } from './planeksempler';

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
});

const FORKLARING =
  'Tallene viser unike aktiviteter som berører måneden. En aktivitet over et månedsskifte telles i begge månedene, så tallene kan ikke summeres.';
const KUNNE_IKKE_HENTES = 'Planen kunne ikke hentes. Kontroller at appen kjører, og last siden på nytt.';
const LAST_PA_NYTT = 'Last siden på nytt for å hente planen igjen.';

/** 28.11.2026 in local time. */
const NOVEMBER_2026 = () => new Date(2026, 10, 28, 12, 0);

const hjulet = () => screen.getByRole('application');
const ingenHjul = () => expect(screen.queryByRole('application')).toBeNull();
const maneder = () => within(hjulet()).getAllByRole('img');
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
    expect(within(header).getByText('Årshjul (arbeidstittel)')).toBeTruthy();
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
    await vent(HENTE_FRIST_MS);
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
    expect(screen.getByRole('img', { name: 'Mars 2026, 1 aktivitet' })).toBeTruthy();
    const juli = screen.getByRole('img', { name: 'Juli 2026, 0 aktiviteter' });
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
    const sentrum = [...hjulet().querySelectorAll('text')].filter((t) => t.closest('[role="img"]') === null);
    expect(sentrum.map((t) => t.textContent)).toEqual(['2026']);
  });
});

describe('F1: kalenderår', () => {
  it('bytter hjul og velger med ◀, ▶ og nabotallene, uten nye kall', async () => {
    await start();
    for (const [knapp, ar] of [
      [() => forrige(), '2025'],
      [() => neste(), '2026'],
      [() => within(velger()).getByRole('button', { name: '2027' }), '2027'],
      [() => within(velger()).getByRole('button', { name: '2026' }), '2026'],
    ] as const) {
      fireEvent.click(knapp());
      expect(valgtAr()).toBe(ar);
      expect(screen.getByRole('application', { name: `Årshjul ${ar}` })).toBeTruthy();
      expect(maneder()[0]?.getAttribute('aria-label')).toContain(`Januar ${ar}`);
    }
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('når og viser 1999 og 2100', async () => {
    await start();
    ga(1999);
    expect(screen.getByRole('application', { name: 'Årshjul 1999' })).toBeTruthy();
    expect(maneder()).toHaveLength(12);
    ga(2100);
    expect(screen.getByRole('application', { name: 'Årshjul 2100' })).toBeTruthy();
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

  it('har ingen knapper i hjulet; klikk, Enter og mellomrom endrer ingenting', async () => {
    await start();
    expect(within(hjulet()).queryAllByRole('button')).toHaveLength(0);
    const for_ = document.body.innerHTML;
    const mars = maneder()[2] as HTMLElement;
    fireEvent.click(mars);
    fireEvent.keyDown(mars, { key: 'Enter' });
    fireEvent.keyUp(mars, { key: 'Enter' });
    fireEvent.keyDown(mars, { key: ' ' });
    fireEvent.keyUp(mars, { key: ' ' });
    expect(document.body.innerHTML).toBe(for_);
    expect(fetchMock).toHaveBeenCalledTimes(1);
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
    await vent(HENTE_FRIST_MS - 1);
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
    await vent(10 * HENTE_FRIST_MS);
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
    ['intet svar innen 30 s', () => new Promise<Response>(() => {}), HENTE_FRIST_MS],
  ])('viser en norsk melding med hva brukeren kan gjøre ved %s', async (_navn, svar, ms) => {
    await startMedFeil(svar, ms);
    await stoppet(KUNNE_IKKE_HENTES);
  });

  it('forkaster et svar som kommer etter fristen', async () => {
    const svar = utsatt<Response>();
    await startMedFeil(() => svar.lofte, HENTE_FRIST_MS);
    svar.los(planSvar(EKSEMPLER));
    await vent();
    await stoppet(KUNNE_IKKE_HENTES);
  });
});

describe('F1: stil', () => {
  const css = readFileSync(path.resolve(import.meta.dirname, '../../client/src/App.css'), 'utf8').replace(
    /\/\*[\s\S]*?\*\//g,
    '',
  );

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

  it('bruker bare farger fra global.css og aldri fokusfargen', () => {
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\brgba?\(|\bhsla?\(/i);
    expect(css).not.toContain('--color-focus');
  });
});
