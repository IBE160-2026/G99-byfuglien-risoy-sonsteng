/**
 * Story 3.7b wired into App: F7 → F8 → commit → F1. Fake /api answers, no network (AD-18).
 * Covers the integration requirements: 3.5's adapter, the plan App shows as `planFor`, edited values,
 * approved and rejected suggestions, double submit, confirmed errors, unknown outcome and the state afterwards.
 */
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../client/src/App';
import type { Aktivitet, Aktivitetsforslag } from '../../shared/api';
import { EKSEMPLER, jsonSvar, planSvar } from './planeksempler';

const statustekst = () => document.querySelector('.gjennomgangsteller__tekst')?.textContent ?? null;

const fetchMock = vi.fn<typeof fetch>();
const KLOKKE = () => new Date(2026, 10, 28, 12, 0);
const lagringsspioner: ReturnType<typeof vi.spyOn>[] = [];

function forslag(id: number, tittel: string, start = '2026-03-24', slutt = '2026-03-25'): Aktivitetsforslag {
  const felt = (verdi: string) => ({ verdi, status: 'ok' as const });
  return {
    id,
    tittel: felt(tittel),
    ansvarsomrade: felt('1. tropp'),
    startdato: felt(start),
    sluttdato: felt(slutt),
    kategori: felt('Ø'),
    merknader: felt(''),
    kildeutdrag: [],
  };
}
const FORSLAG = [forslag(1, 'Første'), forslag(2, 'Andre'), forslag(3, 'Tredje', '2027-01-05', '2027-01-06')];
const uuid = (n: number) => `00000000-0000-4000-9000-${String(n).padStart(12, '0')}`;
const lagret = (f: Aktivitetsforslag, n: number, tittel = f.tittel.verdi): Aktivitet => ({
  id: uuid(n),
  tittel,
  ansvarsomrade: f.ansvarsomrade.verdi,
  startdato: f.startdato.verdi!,
  sluttdato: f.sluttdato.verdi!,
  kategori: f.kategori.verdi!,
  merknader: '',
});

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', (input: RequestInfo | URL, init?: RequestInit) =>
    input === '/api/status' ? new Promise<Response>(() => {}) : fetchMock(input, init),
  );
  for (const metode of ['setItem', 'removeItem', 'clear'] as const) lagringsspioner.push(vi.spyOn(Storage.prototype, metode));
});
afterEach(() => {
  cleanup();
  document.body.replaceChildren();
  lagringsspioner.length = 0;
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

type Commit = (kropp: { aktiviteter: Record<string, string>[] }) => Response | Promise<Response>;
let plan: Aktivitet[];
let commit: Commit;
const commitKall = () => fetchMock.mock.calls.filter(([url]) => url === '/api/review/commit');
const commitKropp = (i = 0) => JSON.parse(commitKall()[i]![1]!.body as string) as { aktiviteter: Record<string, string>[] };

async function tilF7(fraManed = false) {
  plan = [...EKSEMPLER];
  fetchMock.mockImplementation((url, init) => {
    if (url === '/api/analyze') return Promise.resolve(jsonSvar(200, { demoMode: false, forslag: FORSLAG }));
    if (url === '/api/review/commit') return Promise.resolve(commit(JSON.parse(init!.body as string)));
    return Promise.resolve(planSvar(plan));
  });
  render(<App klokke={KLOKKE} />);
  await screen.findByRole('application');
  if (fraManed) fireEvent.click(screen.getByRole('button', { name: /^Mars 2026, \d+ aktivitet/ }));
  fireEvent.click(screen.getByRole('button', { name: 'Last opp dokument' }));
  fireEvent.change(document.querySelector<HTMLInputElement>('input[type="file"]')!, {
    target: { files: [new File(['x'], 'Ordre_FIKTIV.docx')] },
  });
  fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Analyser dokumentet' }));
  await screen.findByRole('heading', { level: 1, name: 'Gjennomgang – Ordre_FIKTIV.docx' });
}

const godkjenn = () => fireEvent.click(screen.getByRole('button', { name: 'Godkjenn' }));
const avvis = () => fireEvent.click(screen.getByRole('button', { name: 'Avvis' }));
const gaTilOppsummering = () => screen.getByRole('button', { name: 'Gå til oppsummering' });
const fullfor = () => screen.getByRole('button', { name: 'Fullfør og lagre' });

/** Edits the title of the active suggestion, approves 1 and 3, rejects 2. */
async function behandleAlle() {
  fireEvent.change(screen.getByLabelText(/^Tittel/), { target: { value: 'Første rettet' } });
  godkjenn();
  avvis();
  godkjenn();
  await tilOppsummeringen();
}

/** UX-08: the last choice opens F8 by itself, so the test waits for it instead of pressing «Gå til oppsummering». */
const tilOppsummeringen = () => screen.findByRole('heading', { name: 'Oppsummering' });

const sluttplan = () => [...EKSEMPLER, lagret(FORSLAG[0]!, 101, 'Første rettet'), lagret(FORSLAG[2]!, 102)];

describe('F7 → F8 → lagring → F1', () => {
  it('«Gå til oppsummering» er utilgjengelig med årsak mens forslag er ubehandlet, og gjør ingenting', async () => {
    commit = () => jsonSvar(200, { aktiviteter: [] });
    await tilF7();
    expect(gaTilOppsummering().getAttribute('aria-disabled')).toBe('true');
    fireEvent.click(gaTilOppsummering());
    expect(screen.queryByRole('heading', { name: 'Oppsummering' })).toBeNull();
    expect(screen.getByText(/3 forslag er ikke behandlet/)).toBeTruthy();
  });

  it('sender bare godkjente forslag med redigerte verdier, ender i F1 med melding, nytt år og åpen opplasting', async () => {
    commit = (k) => {
      plan = sluttplan();
      return jsonSvar(200, { aktiviteter: plan.slice(-2) });
    };
    await tilF7();
    await behandleAlle();
    expect(await screen.findByRole('heading', { name: 'Oppsummering' })).toBeTruthy();
    expect(screen.getAllByRole('heading', { level: 1 }).length).toBe(1);
    expect(screen.getByText('2 aktiviteter lagres · 1 forslag forkastes')).toBeTruthy();
    expect(screen.getByText('Gjelder kalenderår: 2026 og 2027')).toBeTruthy();
    fireEvent.click(fullfor());

    expect(await screen.findByRole('heading', { level: 1, name: 'Årshjulet' })).toBeTruthy();
    expect(commitKall()).toHaveLength(1);
    expect(commitKropp().aktiviteter.map((a) => a.tittel)).toEqual(['Første rettet', 'Tredje']);
    expect(await screen.findByText(/2 aktiviteter er lagret\. De gjelder 2026 og 2027\./)).toBeTruthy();
    // The review is over: no indicator, upload available again, no browser storage.
    expect(screen.queryByText(/Gjennomgang pågår/)).toBeNull();
    const opplasting = screen.getByRole('button', { name: 'Last opp dokument' });
    expect(opplasting.hasAttribute('aria-disabled')).toBe(false);
    expect(lagringsspioner.every((s) => s.mock.calls.length === 0)).toBe(true);
    // The saved activity is in the plan: visible in the month view (calendar) of March 2026.
    fireEvent.click(screen.getByRole('button', { name: /^Mars 2026, \d+ aktivitet/ }));
    expect((await screen.findAllByText(/Første rettet/)).length).toBeGreaterThan(0);
  });

  it('dobbeltklikk på «Fullfør og lagre» gir ett kall', async () => {
    let slipp!: () => void;
    commit = () => {
      plan = sluttplan();
      return new Promise<Response>((r) => (slipp = () => r(jsonSvar(200, { aktiviteter: plan.slice(-2) })))) as unknown as Response;
    };
    await tilF7();
    await behandleAlle();
    await screen.findByRole('heading', { name: 'Oppsummering' });
    fireEvent.click(fullfor());
    fireEvent.click(fullfor());
    await waitFor(() => expect(commitKall()).toHaveLength(1));
    slipp();
    await screen.findByRole('heading', { level: 1, name: 'Årshjulet' });
    expect(commitKall()).toHaveLength(1);
  });

  it('bekreftet feil beholder gjennomgangen og valgene; nytt forsøk lagrer', async () => {
    let forsok = 0;
    commit = () => {
      if (++forsok === 1) return jsonSvar(500, { code: 'STORE_WRITE_FAILED', message: 'Kunne ikke skrive planen.' });
      plan = sluttplan();
      return jsonSvar(200, { aktiviteter: plan.slice(-2) });
    };
    await tilF7();
    await behandleAlle();
    await screen.findByRole('heading', { name: 'Oppsummering' });
    fireEvent.click(fullfor());
    expect(await screen.findByText(/Lagringen mislyktes\. Ingen aktiviteter er lagret\. Valgene dine er beholdt\./)).toBeTruthy();
    expect(screen.queryByRole('heading', { level: 1, name: 'Årshjulet' })).toBeNull();
    // Back in F7 the choices and the edited title are intact.
    fireEvent.click(screen.getByRole('button', { name: /Tilbake til gjennomgangen/ }));
    await waitFor(() => expect(statustekst()).toBe('2 godkjent · 1 avvist · 0 ubehandlet · 3 av 3 behandlet'));
    fireEvent.click(gaTilOppsummering());
    await screen.findByRole('heading', { name: 'Oppsummering' });
    fireEvent.click(fullfor());
    await screen.findByRole('heading', { level: 1, name: 'Årshjulet' });
    expect(commitKropp(1).aktiviteter[0]!.tittel).toBe('Første rettet');
  });

  it('ukjent utfall der planen er uendret: gjennomgangen beholdes og ingenting meldes som lagret', async () => {
    commit = () => Promise.reject(new TypeError('nett')) as unknown as Response;
    await tilF7();
    await behandleAlle();
    await screen.findByRole('heading', { name: 'Oppsummering' });
    fireEvent.click(fullfor());
    expect(await screen.findByText(/Aktivitetene finnes ikke i planen nå/)).toBeTruthy();
    expect(screen.queryByRole('heading', { level: 1, name: 'Årshjulet' })).toBeNull();
  });

  it('ukjent utfall der nøyaktig de sendte aktivitetene finnes: «lagret» (planFor er planen App viser)', async () => {
    commit = () => {
      plan = sluttplan();
      return Promise.reject(new TypeError('nett')) as unknown as Response;
    };
    await tilF7();
    await behandleAlle();
    await screen.findByRole('heading', { name: 'Oppsummering' });
    fireEvent.click(fullfor());
    expect(await screen.findByRole('heading', { level: 1, name: 'Årshjulet' })).toBeTruthy();
    expect(await screen.findByText(/2 aktiviteter er lagret/)).toBeTruthy();
  });

  it('«← Til årshjulet» fra F8 beholder gjennomgangen (indikator) og sender ingen kall', async () => {
    commit = () => jsonSvar(200, { aktiviteter: [] });
    await tilF7();
    await behandleAlle();
    await screen.findByRole('heading', { name: 'Oppsummering' });
    fireEvent.click(screen.getByRole('button', { name: '← Til årshjulet' }));
    expect(await screen.findByText(/Gjennomgang pågår/)).toBeTruthy();
    expect(commitKall()).toHaveLength(0);
    fireEvent.click(screen.getByRole('button', { name: 'Gå til gjennomgangen' }));
    await waitFor(() => expect(statustekst()).toBe('2 godkjent · 1 avvist · 0 ubehandlet · 3 av 3 behandlet'));
  });

  it('uavklart utfall: planen som ble hentet vises i årshjulet (ikke den gamle)', async () => {
    commit = () => {
      plan = [...EKSEMPLER, { ...lagret(FORSLAG[0]!, 201, 'Fra en annen aktør'), startdato: '2026-01-10', sluttdato: '2026-01-11' }];
      return Promise.reject(new TypeError('nett')) as unknown as Response;
    };
    await tilF7();
    await behandleAlle();
    await screen.findByRole('heading', { name: 'Oppsummering' });
    fireEvent.click(fullfor());
    expect(await screen.findByText(/Kontroller årshjulet selv/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: '← Til årshjulet' }));
    expect(await screen.findByRole('button', { name: /^Januar 2026, 2 aktiviteter: Ø 1/ })).toBeTruthy();
  });

  it('bare forslag fra 2027 godkjent: F1 viser 2027', async () => {
    commit = () => {
      plan = [...EKSEMPLER, lagret(FORSLAG[2]!, 301)];
      return jsonSvar(200, { aktiviteter: plan.slice(-1) });
    };
    await tilF7();
    avvis();
    avvis();
    godkjenn();
    await tilOppsummeringen();
    await screen.findByRole('heading', { name: 'Oppsummering' });
    fireEvent.click(fullfor());
    expect(await screen.findByText(/1 aktivitet er lagret\. Den gjelder 2027\./)).toBeTruthy();
    expect(screen.getByRole('application').getAttribute('aria-label')).toMatch(/2027/);
  });

  it('alle avvist: «Fullfør» gir «Ingen aktiviteter ble lagret.» uten kall og avslutter gjennomgangen', async () => {
    commit = () => jsonSvar(200, { aktiviteter: [] });
    await tilF7();
    avvis();
    avvis();
    avvis();
    await tilOppsummeringen();
    await screen.findByRole('heading', { name: 'Oppsummering' });
    fireEvent.click(fullfor());
    expect(await screen.findByText('Ingen aktiviteter ble lagret.')).toBeTruthy();
    expect(commitKall()).toHaveLength(0);
    expect(screen.queryByText(/Gjennomgang pågår/)).toBeNull();
  });

  // V2 (manual check 13.12.2026): Narrator did not read the message when it was put into the live region
  // in the same frame as the review (here F8) closed. Same rule as after discarding (D2): two frames later.
  it('setter «Ingen aktiviteter ble lagret.» inn i en senere ramme enn den F8 lukkes i (V2)', async () => {
    await tilF7();
    avvis();
    avvis();
    avvis();
    await tilOppsummeringen();
    const levende = document.querySelector('[aria-live="polite"]')!;
    let ramme = 0;
    let teller = true;
    const tell = () => {
      ramme += 1;
      if (teller) requestAnimationFrame(tell);
    };
    requestAnimationFrame(tell);
    let lukket: number | null = null;
    let innsatt: number | null = null;
    const observator = new MutationObserver(() => {
      if (screen.queryByRole('heading', { name: 'Oppsummering' }) === null) lukket ??= ramme;
      if (levende.textContent?.includes('Ingen aktiviteter ble lagret.')) innsatt ??= ramme;
    });
    observator.observe(document.body, { subtree: true, childList: true, characterData: true });
    try {
      fireEvent.click(fullfor());
      await waitFor(() => expect(innsatt).not.toBeNull());
    } finally {
      observator.disconnect();
      teller = false;
    }
    expect(lukket).not.toBeNull();
    expect(innsatt! - lukket!).toBeGreaterThanOrEqual(2);
  });

  it('gjennomgangen åpnet fra månedsvisningen: fullføring gir F1 (årshjulet)', async () => {
    commit = () => {
      plan = sluttplan();
      return jsonSvar(200, { aktiviteter: plan.slice(-2) });
    };
    await tilF7(true);
    await behandleAlle();
    await screen.findByRole('heading', { name: 'Oppsummering' });
    fireEvent.click(fullfor());
    expect(await screen.findByRole('heading', { level: 1, name: 'Årshjulet' })).toBeTruthy();
  });

  it('commit lagret, men plan-henting feiler: planen blir planen før pluss det serveren lagret', async () => {
    let planhentinger = 0;
    commit = () => {
      plan = sluttplan();
      return jsonSvar(200, { aktiviteter: plan.slice(-2) });
    };
    await tilF7();
    await behandleAlle();
    await screen.findByRole('heading', { name: 'Oppsummering' });
    const gammel = fetchMock.getMockImplementation()!;
    fetchMock.mockImplementation((url, init) => {
      if (url === '/api/activities' && commitKall().length > 0 && ++planhentinger === 1) return Promise.reject(new TypeError('nett'));
      return gammel(url, init);
    });
    fireEvent.click(fullfor());
    expect(await screen.findByRole('heading', { level: 1, name: 'Årshjulet' })).toBeTruthy();
    expect(planhentinger).toBe(1);
    const mars = sluttplan().filter((a) => a.startdato <= '2026-03-31' && a.sluttdato >= '2026-03-01').length;
    expect(await screen.findByRole('button', { name: new RegExp(`^Mars 2026, ${mars} aktivitet`) })).toBeTruthy();
  });
});

describe('F8 forlates etter ukjent utfall (sperren følger gjennomgangen)', () => {
  const tilArshjulet = () => fireEvent.click(screen.getByRole('button', { name: '← Til årshjulet' }));
  const tilbakeTilF8 = async () => {
    fireEvent.click(await screen.findByRole('button', { name: 'Gå til gjennomgangen' }));
    fireEvent.click(gaTilOppsummering());
  };

  /** The server saves, the answer is lost, and the plan cannot be fetched until `svarerIgjen`. */
  async function tapteSvaret() {
    let serverenSvarer = true;
    commit = () => {
      plan = sluttplan();
      serverenSvarer = false;
      return Promise.reject(new TypeError('nett'));
    };
    await tilF7();
    const vanlig = fetchMock.getMockImplementation()!;
    fetchMock.mockImplementation((url, init) =>
      url === '/api/activities' && !serverenSvarer ? Promise.reject(new TypeError('nett')) : vanlig(url, init),
    );
    await behandleAlle();
    fireEvent.click(fullfor());
    await screen.findByRole('button', { name: 'Hent planen på nytt' });
    return () => {
      serverenSvarer = true;
    };
  }

  it('gir ikke et nytt kall: planen hentes ved retur, og det lagrede meldes som lagret', async () => {
    const svarerIgjen = await tapteSvaret();
    svarerIgjen();
    tilArshjulet();
    // The plan is fetched as F8 is left, so the user checks the plan as it is now.
    const mars = sluttplan().filter((a) => a.startdato <= '2026-03-31' && a.sluttdato >= '2026-03-01').length;
    await screen.findByRole('button', { name: new RegExp(`^Mars 2026, ${mars} aktivitet`) });
    await tilbakeTilF8();
    // What the user would do next: before the fix this sent the same activities a second time.
    fireEvent.click(fullfor());
    expect(commitKall()).toHaveLength(1);
    expect(await screen.findByText(/2 aktiviteter er lagret\./)).toBeTruthy();
    expect(commitKall()).toHaveLength(1);
    expect(screen.queryByText(/Gjennomgang pågår/)).toBeNull();
  });

  const forkast = () => {
    fireEvent.click(screen.getByRole('button', { name: 'Tilbake til gjennomgangen' }));
    fireEvent.click(screen.getByRole('button', { name: 'Forkast gjennomgang' }));
    fireEvent.click(screen.getByRole('button', { name: 'Forkast uten å lagre' }));
  };
  const stripetekst = () => document.querySelector('[aria-live="polite"]')?.textContent ?? '';

  it('forkasting henter planen, så det brukeren kontrollerer ikke er fra før kallet', async () => {
    const svarerIgjen = await tapteSvaret();
    svarerIgjen();
    forkast();
    const mars = sluttplan().filter((a) => a.startdato <= '2026-03-31' && a.sluttdato >= '2026-03-01').length;
    expect(await screen.findByRole('button', { name: new RegExp(`^Mars 2026, ${mars} aktivitet`) })).toBeTruthy();
    await waitFor(() => expect(stripetekst()).toContain('Et tidligere forsøk kan likevel være lagret. Kontroller planen.'));
  });

  it('forkasting sier fra når planen ikke kan hentes på nytt', async () => {
    await tapteSvaret();
    forkast();
    await waitFor(() => expect(stripetekst()).toContain('Planen kunne ikke hentes på nytt. Last siden på nytt når appen igjen er tilgjengelig, før du kontrollerer planen.'));
  });

  it('«← Til årshjulet» sier fra når planen ikke kan hentes på nytt', async () => {
    await tapteSvaret();
    tilArshjulet();
    await waitFor(() => expect(stripetekst()).toContain('Planen kunne ikke hentes på nytt. Planen som vises, er fra før lagringsforsøket.'));
  });

  it('«← Til årshjulet» påstår ikke at planen er fra før forsøket når den er hentet etterpå', async () => {
    let svarer = true;
    commit = () => Promise.reject(new TypeError('nett')) as unknown as Response;
    await tilF7();
    const vanlig = fetchMock.getMockImplementation()!;
    fetchMock.mockImplementation((url, init) => (url === '/api/activities' && !svarer ? Promise.reject(new TypeError('nett')) : vanlig(url, init)));
    await behandleAlle();
    fireEvent.click(fullfor());
    await screen.findByText(/Aktivitetene finnes ikke i planen nå/);
    svarer = false;
    tilArshjulet();
    // The strip waits two frames; give the failed fetch and the strip time to show.
    await new Promise<void>((ferdig) => setTimeout(ferdig, 300));
    expect(stripetekst()).not.toContain('fra før lagringsforsøket');
  });

  it('melder at det sendte finnes i planen når valgene er endret etterpå', async () => {
    const svarerIgjen = await tapteSvaret();
    fireEvent.click(screen.getByRole('button', { name: 'Tilbake til gjennomgangen' }));
    avvis();
    svarerIgjen();
    fireEvent.click(gaTilOppsummering());
    expect(await screen.findByText(/Det du sendte sist, finnes i planen\. Valgene er endret siden/)).toBeTruthy();
  });

  it('en ny gjennomgang arver ikke et ukjent utfall', async () => {
    commit = () => Promise.reject(new TypeError('nett')) as unknown as Response;
    await tilF7();
    await behandleAlle();
    fireEvent.click(fullfor());
    await screen.findByText(/Aktivitetene finnes ikke i planen nå/);
    fireEvent.click(screen.getByRole('button', { name: 'Tilbake til gjennomgangen' }));
    for (const nr of [1, 3]) {
      fireEvent.click(document.querySelectorAll('.forslagsoversikt__navn')[nr - 1]!.closest('button')!);
      avvis();
    }
    fireEvent.click(gaTilOppsummering());
    await waitFor(() => expect(screen.queryByText('Henter planen …')).toBeNull());
    fireEvent.click(fullfor());
    fireEvent.click(await screen.findByRole('button', { name: 'Last opp dokument' }));
    fireEvent.change(document.querySelector<HTMLInputElement>('input[type="file"]')!, { target: { files: [new File(['x'], 'Ny_FIKTIV.docx')] } });
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Analyser dokumentet' }));
    await screen.findByRole('heading', { level: 1, name: 'Gjennomgang – Ny_FIKTIV.docx' });
    avvis();
    avvis();
    avvis();
    await tilOppsummeringen();
    expect(screen.queryByText('Henter planen …')).toBeNull();
    expect(screen.queryByText(/Fikk ikke svar fra appen/)).toBeNull();
  });

  it('er «Fullfør og lagre» fortsatt sperret så lenge planen ikke kan hentes', async () => {
    await tapteSvaret();
    fireEvent.click(screen.getByRole('button', { name: 'Tilbake til gjennomgangen' }));
    fireEvent.click(gaTilOppsummering());
    await screen.findByRole('button', { name: 'Hent planen på nytt' });
    expect(fullfor().getAttribute('aria-disabled')).toBe('true');
  });

  it('melder ikke «lagret» og avslutter ikke når valgene er endret etter kallet', async () => {
    const svarerIgjen = await tapteSvaret();
    fireEvent.click(screen.getByRole('button', { name: 'Tilbake til gjennomgangen' }));
    avvis();
    svarerIgjen();
    fireEvent.click(gaTilOppsummering());
    await screen.findByRole('checkbox');
    expect(fullfor().getAttribute('aria-disabled')).toBe('true');
    expect(commitKall()).toHaveLength(1);
  });
});

describe('meldinger og fokus etter F8 (review 14.12)', () => {
  const stripe = () => document.querySelector('[aria-live="polite"]')?.textContent ?? '';
  const tapt = () => Promise.reject(new TypeError('nett')) as unknown as Response;

  async function taptSvarOgTilbake() {
    commit = tapt;
    await tilF7();
    await behandleAlle();
    fireEvent.click(fullfor());
    await screen.findByText(/Aktivitetene finnes ikke i planen nå/);
    fireEvent.click(screen.getByRole('button', { name: 'Tilbake til gjennomgangen' }));
  }

  it('forkasting etter ukjent utfall påstår ikke at ingenting ble lagret', async () => {
    await taptSvarOgTilbake();
    fireEvent.click(screen.getByRole('button', { name: 'Forkast gjennomgang' }));
    fireEvent.click(screen.getByRole('button', { name: 'Forkast uten å lagre' }));
    await waitFor(() => expect(stripe()).toContain('Gjennomgangen er forkastet. Et tidligere forsøk kan likevel være lagret. Kontroller planen.'));
    expect(stripe()).not.toContain('Ingen aktiviteter');
  });

  it('alle avvist etter ukjent utfall påstår ikke at ingenting ble lagret', async () => {
    await taptSvarOgTilbake();
    for (const nr of [1, 3]) {
      fireEvent.click(document.querySelectorAll('.forslagsoversikt__navn')[nr - 1]!.closest('button')!);
      avvis();
    }
    fireEvent.click(gaTilOppsummering());
    await tilOppsummeringen();
    await waitFor(() => expect(screen.queryByText('Henter planen …')).toBeNull());
    fireEvent.click(fullfor());
    await waitFor(() => expect(stripe()).toContain('Et tidligere forsøk kan likevel være lagret. Kontroller planen.'));
    expect(stripe()).not.toContain('Ingen aktiviteter');
  });

  it('«Tilbake til gjennomgangen» gir fokus til overskriften i F7', async () => {
    await taptSvarOgTilbake();
    expect(document.activeElement).toBe(screen.getByRole('heading', { level: 1, name: /^Gjennomgang/ }));
  });

  it('en ny gjennomgang fjerner meldingen om forrige lagring', async () => {
    commit = () => {
      plan = sluttplan();
      return jsonSvar(200, { aktiviteter: plan.slice(-2) });
    };
    await tilF7();
    await behandleAlle();
    fireEvent.click(fullfor());
    await waitFor(() => expect(stripe()).toContain('er lagret'));
    fireEvent.click(screen.getByRole('button', { name: 'Last opp dokument' }));
    fireEvent.change(document.querySelector<HTMLInputElement>('input[type="file"]')!, { target: { files: [new File(['x'], 'Ny_FIKTIV.docx')] } });
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Analyser dokumentet' }));
    await screen.findByRole('heading', { level: 1, name: 'Gjennomgang – Ny_FIKTIV.docx' });
    expect(stripe()).not.toContain('er lagret');
  });

  it('uten kjent plan får «Ny aktivitet» fokus når F8 lukkes, ikke body', async () => {
    plan = [];
    fetchMock.mockImplementation((url) =>
      url === '/api/analyze' ? Promise.resolve(jsonSvar(200, { demoMode: false, forslag: FORSLAG })) : Promise.reject(new TypeError('nett')),
    );
    render(<App klokke={KLOKKE} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Last opp dokument' }));
    fireEvent.change(document.querySelector<HTMLInputElement>('input[type="file"]')!, { target: { files: [new File(['x'], 'Ordre_FIKTIV.docx')] } });
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Analyser dokumentet' }));
    await screen.findByRole('heading', { level: 1, name: 'Gjennomgang – Ordre_FIKTIV.docx' });
    avvis();
    avvis();
    avvis();
    await tilOppsummeringen();
    fireEvent.click(fullfor());
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Ny aktivitet' })));
  });
});
