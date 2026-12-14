/**
 * Story 3.6: the review stays active across F7, F1 and F2. Fake /api answers, no network (AD-18).
 */
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../client/src/App';
import type { Aktivitetsforslag } from '../../shared/api';
import { EKSEMPLER, jsonSvar, planSvar } from './planeksempler';

const statustekst = () => document.querySelector('.gjennomgangsteller__tekst')?.textContent ?? null;

const fetchMock = vi.fn<typeof fetch>();
const KLOKKE = () => new Date(2026, 10, 28, 12, 0);
const ARSAK = 'Opplasting er sperret mens en gjennomgang pågår. Fullfør eller forkast gjennomgangen først.';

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

const lagringsspioner: ReturnType<typeof vi.spyOn>[] = [];

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', (input: RequestInfo | URL, init?: RequestInit) =>
    input === '/api/status' ? new Promise<Response>(() => {}) : fetchMock(input, init),
  );
  for (const metode of ['setItem', 'removeItem', 'clear'] as const) {
    lagringsspioner.push(vi.spyOn(Storage.prototype, metode));
  }
});

afterEach(() => {
  cleanup();
  document.body.replaceChildren();
  lagringsspioner.length = 0;
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const toppfelt = () => screen.getByRole('banner');
const tilArshjulet = () => screen.getByRole('button', { name: '← Til årshjulet' });
const gaTil = () => screen.getByRole('button', { name: 'Gå til gjennomgangen' });
const lastOpp = () => screen.getByRole('button', { name: 'Last opp dokument' });
const F7 = /^Gjennomgang – /;

const FORSLAG15 = Array.from({ length: 15 }, (_, i) => forslag(i + 1, `Forslag ${i + 1}`));

async function tilF7(forslagsliste = FORSLAG15) {
  fetchMock.mockImplementation((url) =>
    Promise.resolve(url === '/api/analyze' ? jsonSvar(200, { demoMode: false, forslag: forslagsliste }) : planSvar(EKSEMPLER)),
  );
  render(<App klokke={KLOKKE} />);
  await screen.findByRole('application');
  fireEvent.click(lastOpp());
  fireEvent.change(document.querySelector<HTMLInputElement>('input[type="file"]')!, {
    target: { files: [new File(['x'], 'Ordre_FIKTIV.docx')] },
  });
  fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Analyser dokumentet' }));
  return screen.findByRole('heading', { level: 1, name: 'Gjennomgang – Ordre_FIKTIV.docx' });
}

const skrivekall = () =>
  fetchMock.mock.calls.filter(
    ([url, init]) =>
      url === '/api/activities' && init?.method !== undefined && init.method !== 'GET' ||
      url === '/api/review/commit',
  );
const analysekall = () => fetchMock.mock.calls.filter(([url]) => url === '/api/analyze');

describe('F7 → F1 → F7', () => {
  it('F7 har én h1 og eget toppfelt uten årsvelger, månedsnavigasjon, «Ny aktivitet» og «Last opp dokument»', async () => {
    await tilF7();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.queryByRole('navigation', { name: 'Kalenderår' })).toBeNull();
    expect(within(toppfelt()).queryByRole('button', { name: 'Ny aktivitet' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Last opp dokument' })).toBeNull();
    expect(statustekst()).toBe('0 godkjent · 0 avvist · 15 ubehandlet · 0 av 15 behandlet');
    const knapper = [...toppfelt().querySelectorAll('button')].map((b) => b.textContent);
    // The review status stands under the heading, no longer in the top bar (P08).
    expect(within(toppfelt()).queryByText(/godkjent/)).toBeNull();
    expect(knapper).toEqual(['← Til årshjulet', 'Gå til oppsummering']);
  });

  it('«← Til årshjulet» gir F1 med indikator, fokus på hjulet og «Gå til gjennomgangen» gir F7 med fokus på overskriften', async () => {
    await tilF7(FORSLAG15.slice(0, 5));
    // Godkjenn three suggestions, so 2 of 5 remain.
    for (let i = 0; i < 3; i++) fireEvent.click(screen.getByRole('button', { name: 'Godkjenn' }));
    fireEvent.click(tilArshjulet());
    expect(screen.getByRole('application')).toBeTruthy();
    expect(screen.queryByRole('heading', { name: F7 })).toBeNull();
    expect(screen.getByRole('heading', { level: 1, name: 'Årshjulet' })).toBeTruthy();
    expect(screen.getByText('Gjennomgang pågår: 2 av 5 forslag gjenstår')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Lukk/ })).toBeNull();
    await waitFor(() => expect(screen.getByRole('application').contains(document.activeElement)).toBe(true));

    fireEvent.click(gaTil());
    const h1 = screen.getByRole('heading', { level: 1, name: /^Gjennomgang – / });
    await waitFor(() => expect(document.activeElement).toBe(h1));
    expect(statustekst()).toBe('3 godkjent · 0 avvist · 2 ubehandlet · 3 av 5 behandlet');
  });

  it('bevarer aktivt forslag, redigerte felt, behandling og skjult oversikt', async () => {
    await tilF7();
    fireEvent.click(within(screen.getByRole('list', { name: /^Forslag/ })).getByRole('button', { name: /^3\. / }));
    const tittel = screen.getByRole('textbox', { name: /^Tittel/ }) as HTMLInputElement;
    fireEvent.change(tittel, { target: { value: 'Endret tittel' } });
    fireEvent.click(screen.getByRole('button', { name: 'Avvis' }));
    fireEvent.click(within(screen.getByRole('list', { name: /^Forslag/ })).getByRole('button', { name: /^3\. / }));
    fireEvent.click(screen.getByRole('button', { name: 'Skjul' }));

    fireEvent.click(tilArshjulet());
    fireEvent.click(gaTil());

    expect(screen.queryByRole('list', { name: /^Forslag/ })).toBeNull();
    expect(within(toppfelt()).getByRole('button', { name: /^Vis alle forslag \(15\)/ })).toBeTruthy();
    expect((screen.getByRole('textbox', { name: /^Tittel/ }) as HTMLInputElement).value).toBe('Endret tittel');
    expect(statustekst()).toContain('1 avvist');
  });

  it('fra F2: «← Til årshjulet» gir F1, ikke F2, og kalenderåret er uendret', async () => {
    fetchMock.mockImplementation((url) =>
      Promise.resolve(
        url === '/api/analyze' ? jsonSvar(200, { demoMode: false, forslag: FORSLAG15 }) : planSvar(EKSEMPLER),
      ),
    );
    render(<App klokke={KLOKKE} />);
    await screen.findByRole('application');
    // A year other than the default, so a reset to the current year would show (review 2026-12-09).
    fireEvent.click(within(screen.getByRole('navigation', { name: 'Kalenderår' })).getAllByRole('button')[0]!);
    expect(screen.getByRole('application', { name: 'Årshjul 2025' })).toBeTruthy();
    fireEvent.click(within(screen.getByRole('application')).getAllByRole('button')[2]!);
    expect(screen.getByRole('navigation', { name: 'Måned' })).toBeTruthy();
    fireEvent.click(lastOpp());
    fireEvent.change(document.querySelector<HTMLInputElement>('input[type="file"]')!, {
      target: { files: [new File(['x'], 'Ordre_FIKTIV.docx')] },
    });
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Analyser dokumentet' }));
    await screen.findByRole('heading', { level: 1, name: /^Gjennomgang – / });
    fireEvent.click(tilArshjulet());
    expect(screen.getByRole('application', { name: 'Årshjul 2025' })).toBeTruthy();
    expect(screen.queryByRole('navigation', { name: 'Måned' })).toBeNull();
  });

  it('indikatoren vises også i F2, uten lukkeknapp, og «Gå til gjennomgangen» virker derfra', async () => {
    await tilF7([forslag(1, 'A'), forslag(2, 'B')]);
    fireEvent.click(tilArshjulet());
    fireEvent.click(within(screen.getByRole('application')).getAllByRole('button')[2]!);
    expect(screen.getByRole('navigation', { name: 'Måned' })).toBeTruthy();
    expect(screen.getByText('Gjennomgang pågår: 2 av 2 forslag gjenstår')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Lukk/ })).toBeNull();
    fireEvent.click(gaTil());
    expect(screen.getByRole('heading', { level: 1, name: /^Gjennomgang – / })).toBeTruthy();
  });

  it('indikatoren står rett etter toppfeltet og før hovedinnholdet', async () => {
    await tilF7([forslag(1, 'A')]);
    fireEvent.click(tilArshjulet());
    const indikator = screen.getByText(/^Gjennomgang pågår/).closest('.gjennomgangsindikator')!;
    expect(toppfelt().compareDocumentPosition(indikator) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(indikator.compareDocumentPosition(screen.getByRole('main')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(indikator.querySelector('[role="status"]')).not.toBeNull();
  });
});

describe('teller og hjul', () => {
  it('N minker når et forslag godkjennes, og 0 av M står igjen når alle er behandlet', async () => {
    await tilF7([forslag(1, 'A'), forslag(2, 'B')]);
    fireEvent.click(screen.getByRole('button', { name: 'Godkjenn' }));
    fireEvent.click(tilArshjulet());
    expect(screen.getByText('Gjennomgang pågår: 1 av 2 forslag gjenstår')).toBeTruthy();
    fireEvent.click(gaTil());
    fireEvent.click(screen.getByRole('button', { name: 'Avvis' }));
    fireEvent.click(tilArshjulet());
    expect(screen.getByText('Gjennomgang pågår: 0 av 2 forslag gjenstår')).toBeTruthy();
  });

  it('hjulet viser bare lagrede aktiviteter, uavhengig av godkjente forslag', async () => {
    await tilF7([forslag(1, 'A')]);
    const hjul = () => screen.getByRole('application');
    fireEvent.click(tilArshjulet());
    const for_ = within(hjul()).getAllByRole('button').map((b) => b.getAttribute('aria-label'));
    fireEvent.click(gaTil());
    fireEvent.click(screen.getByRole('button', { name: 'Godkjenn' }));
    fireEvent.click(tilArshjulet());
    const etter = within(hjul()).getAllByRole('button').map((b) => b.getAttribute('aria-label'));
    expect(etter).toEqual(for_);
  });

  it('månedsvisningen (F2) er uendret av godkjente forslag, og ingen ny plan hentes', async () => {
    await tilF7([forslag(1, 'A')]);
    const planKall = () => fetchMock.mock.calls.filter(([url]) => url === '/api/plan').length;
    fireEvent.click(tilArshjulet());
    fireEvent.click(within(screen.getByRole('application')).getAllByRole('button')[2]!);
    const hovedinnhold = () => screen.getByRole('main').textContent;
    const for_ = hovedinnhold();
    expect(for_).toMatch(/\S/);
    expect(screen.queryByRole('application')).toBeNull(); // the month view, not the wheel
    const planKallFor = planKall();
    fireEvent.click(gaTil());
    fireEvent.click(screen.getByRole('button', { name: 'Godkjenn' }));
    fireEvent.click(tilArshjulet());
    fireEvent.click(within(screen.getByRole('application')).getAllByRole('button')[2]!);
    expect(hovedinnhold()).toBe(for_);
    expect(planKall()).toBe(planKallFor);
  });

  it('årsbytte i F1 påvirker ikke gjennomgangen', async () => {
    await tilF7();
    fireEvent.click(screen.getByRole('button', { name: 'Avvis' }));
    fireEvent.click(tilArshjulet());
    fireEvent.click(within(screen.getByRole('navigation', { name: 'Kalenderår' })).getAllByRole('button')[0]!);
    expect(screen.getByRole('application', { name: 'Årshjul 2025' })).toBeTruthy();
    expect(screen.getByText('Gjennomgang pågår: 14 av 15 forslag gjenstår')).toBeTruthy();
    fireEvent.click(gaTil());
    expect(statustekst()).toBe('0 godkjent · 1 avvist · 14 ubehandlet · 1 av 15 behandlet');
  });
});

describe('opplasting under gjennomgang', () => {
  it('«Last opp dokument» er synlig, utilgjengelig med årsak knyttet til knappen, og åpner ikke F6', async () => {
    await tilF7([forslag(1, 'A')]);
    fireEvent.click(tilArshjulet());
    const knapp = lastOpp();
    expect(knapp.getAttribute('aria-disabled')).toBe('true');
    const arsak = document.getElementById(knapp.getAttribute('aria-describedby')!)!;
    expect(arsak.textContent).toBe(ARSAK);
    knapp.focus();
    expect(document.activeElement).toBe(knapp);
    // A native button turns Enter and Space into a click, so the click covers the keyboard too;
    // jsdom does not make that translation, and user-event is not installed (review 2026-12-13).
    fireEvent.click(knapp);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(analysekall()).toHaveLength(1);
  });
});

describe('ingen lagring', () => {
  it('ingen kall til /api/activities, /api/review/commit eller ny /api/analyze, og ingenting i nettleserlagring', async () => {
    const indexedDb = { open: vi.fn(), deleteDatabase: vi.fn() };
    vi.stubGlobal('indexedDB', indexedDb);
    await tilF7();
    fireEvent.click(screen.getByRole('button', { name: 'Godkjenn' }));
    fireEvent.click(tilArshjulet());
    fireEvent.click(within(screen.getByRole('application')).getAllByRole('button')[2]!);
    fireEvent.click(gaTil());
    fireEvent.click(tilArshjulet());
    expect(skrivekall()).toHaveLength(0);
    expect(analysekall()).toHaveLength(1);
    for (const spion of lagringsspioner) expect(spion).not.toHaveBeenCalled();
    expect(indexedDb.open).not.toHaveBeenCalled();
    expect(indexedDb.deleteDatabase).not.toHaveBeenCalled();
  });

  it('ny montering av App gir ingen gjennomgang, ingen indikator og tilgjengelig «Last opp dokument»', async () => {
    await tilF7();
    cleanup();
    fetchMock.mockImplementation(() => Promise.resolve(planSvar(EKSEMPLER)));
    render(<App klokke={KLOKKE} />);
    await screen.findByRole('application');
    expect(screen.queryByText(/Gjennomgang pågår/)).toBeNull();
    expect(lastOpp().getAttribute('aria-disabled')).toBeNull();
  });
});
