/**
 * Story 4.2: the analysis deadline, the lock and the single second attempt in
 * the core (AD-9, AD-12, FR-20, NFR-3). Fake adapters and fake timers; no key,
 * no network and nothing written (AD-14).
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AnalyseAvvistError, type AnalyseAdaptere, createAnalyse } from '../../server/core/analyse';
import { AnalysisFailedError } from '../../server/core/forslag';
import {
  type AnalysisProvider,
  DemoUnknownDocumentError,
  type Dokumentformat,
  LeverandorFeil,
  type LeverandorFeiltype,
  ModelNotConfiguredError,
  type TextExtractor,
} from '../../server/core/ports';

const TEKST = 'FIKTIVT DOKUMENT\nSkyteøvelse på Rena 14.04.2026.';
const DOKUMENT = new Uint8Array([0x50, 0x4b, 0x03, 0x04]);
const FORSLAG = {
  tittel: { verdi: 'Skyteøvelse', status: 'ok' },
  ansvarsomrade: { verdi: '2. tropp', status: 'ok' },
  startdato: { verdi: '2026-04-14', status: 'ok' },
  sluttdato: { verdi: '2026-04-14', status: 'ok' },
  kategori: { verdi: 'Ø', status: 'ok' },
  kildeutdrag: ['Skyteøvelse på Rena'],
};

type Kall = (tekst: string, signal: AbortSignal) => Promise<unknown>;

const svarer = (): Kall => async () => [FORSLAG];
const feiler =
  (err: Error): Kall =>
  async () => {
    throw err;
  };
/** Never answers and ignores the signal. */
const henger = (): Kall => () => new Promise(() => undefined);

/** A provider that does the given calls in turn; a call beyond the list fails the test. */
function leverandor(...kall: Kall[]) {
  let nr = 0;
  return {
    analyser: vi.fn((tekst: string, signal: AbortSignal) => {
      const neste = kall[nr++];
      if (neste === undefined) throw new Error(`Uventet kall nummer ${nr}`);
      return neste(tekst, signal);
    }),
  } satisfies AnalysisProvider;
}

function uttrekk(trekkUt: () => Promise<string> = async () => TEKST) {
  return { trekkUt: vi.fn((_bytes: Uint8Array, _format: Dokumentformat) => trekkUt()) } satisfies TextExtractor;
}

/** A promise the test settles itself. */
function utsatt<T>() {
  let losne!: (verdi: T) => void;
  let avvis!: (err: Error) => void;
  const lofte = new Promise<T>((resolve, reject) => {
    losne = resolve;
    avvis = reject;
  });
  return { lofte, losne, avvis };
}

function lag(analysisProvider: AnalysisProvider, valg: Partial<AnalyseAdaptere> = {}) {
  return createAnalyse({ textExtractor: uttrekk(), analysisProvider, ...valg });
}

/** Starts an analysis and keeps its outcome, so a rejection during the timer advance is handled. */
function start(analyse: ReturnType<typeof lag>, signal = new AbortController().signal) {
  const utfall: { ferdig: boolean; forslag?: unknown; feil?: unknown } = { ferdig: false };
  void analyse.analyser(DOKUMENT, signal).then(
    (forslag) => Object.assign(utfall, { ferdig: true, forslag }),
    (feil: unknown) => Object.assign(utfall, { ferdig: true, feil }),
  );
  return utfall;
}

const tid = (ms: number) => vi.advanceTimersByTimeAsync(ms);

function erKode(feil: unknown, code: string): void {
  expect(feil).toBeInstanceOf(AnalyseAvvistError);
  expect(feil).toMatchObject({ code });
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('analysefristen (AD-12, NFR-3)', () => {
  it('er 120 s når ingen annen frist er satt', async () => {
    const utfall = start(lag(leverandor(henger())));
    await tid(119_999);
    expect(utfall.ferdig).toBe(false);
    await tid(1);
    erKode(utfall.feil, 'ANALYSIS_TIMEOUT');
  });

  it('avbryter signalet og frigjør sperren, også når leverandøren overser signalet', async () => {
    const modell = leverandor(henger(), svarer());
    const analyse = lag(modell, { fristMs: 100 });
    const utfall = start(analyse);
    await tid(100);
    erKode(utfall.feil, 'ANALYSIS_TIMEOUT');
    const [, signal] = modell.analyser.mock.calls[0]!;
    expect(signal.aborted).toBe(true);
    erKode(signal.reason, 'ANALYSIS_TIMEOUT');
    expect(analyse.opptatt).toBe(false);

    const neste = start(analyse);
    await tid(0);
    expect(neste.forslag).toHaveLength(1);
  });

  it.each([
    ['svar', (u: ReturnType<typeof utsatt<unknown>>) => u.losne([FORSLAG])],
    ['feil', (u: ReturnType<typeof utsatt<unknown>>) => u.avvis(new LeverandorFeil('nettverk'))],
  ])('bruker ikke et sent %s', async (_navn, avslutt) => {
    const sent = utsatt<unknown>();
    const modell = leverandor(() => sent.lofte);
    const utfall = start(lag(modell, { fristMs: 100 }));
    await tid(100);
    avslutt(sent);
    await tid(10_000);
    erKode(utfall.feil, 'ANALYSIS_TIMEOUT');
    expect(utfall.forslag).toBeUndefined();
    expect(modell.analyser).toHaveBeenCalledTimes(1);
  });

  it('gir ANALYSIS_TIMEOUT uten nytt forsøk når leverandøren melder nettverksfeil idet signalet avbrytes', async () => {
    const modell = leverandor(
      (_tekst, signal) =>
        new Promise((_resolve, reject) => {
          signal.addEventListener('abort', () => reject(new LeverandorFeil('nettverk')));
        }),
    );
    const utfall = start(lag(modell, { fristMs: 100 }));
    await tid(10_000);
    erKode(utfall.feil, 'ANALYSIS_TIMEOUT');
    expect(modell.analyser).toHaveBeenCalledTimes(1);
  });

  it('teller med tiden tekstuttrekket bruker', async () => {
    const tregt = uttrekk(() => new Promise((resolve) => setTimeout(() => resolve(TEKST), 60)));
    const utfall = start(lag(leverandor(henger()), { textExtractor: tregt, fristMs: 100 }));
    await tid(99);
    expect(utfall.ferdig).toBe(false);
    await tid(1);
    erKode(utfall.feil, 'ANALYSIS_TIMEOUT');
  });

  it.each([
    ['gir tekst', (u: ReturnType<typeof utsatt<string>>) => u.losne(TEKST)],
    ['feiler', (u: ReturnType<typeof utsatt<string>>) => u.avvis(new Error('uttrekket ga opp'))],
  ])('holder sperren til et hengende uttrekk er ferdig, og kaller aldri leverandøren, også når det senere %s', async (_navn, avslutt) => {
    const sent = utsatt<string>();
    let forste = true;
    const tekst = uttrekk(() => {
      if (!forste) return Promise.resolve(TEKST);
      forste = false;
      return sent.lofte;
    });
    const modell = leverandor(svarer());
    const analyse = lag(modell, { textExtractor: tekst, fristMs: 100 });
    const utfall = start(analyse);
    await tid(100);
    erKode(utfall.feil, 'ANALYSIS_TIMEOUT');
    expect(analyse.opptatt).toBe(true);
    const opptatt = start(analyse);
    await tid(0);
    erKode(opptatt.feil, 'ANALYSIS_BUSY');

    avslutt(sent);
    await tid(0);
    expect(analyse.opptatt).toBe(false);
    expect(modell.analyser).not.toHaveBeenCalled();
    const neste = start(analyse);
    await tid(0);
    expect(neste.forslag).toHaveLength(1);
  });

  // Found in the review: while the extraction works synchronously, the timer cannot fire.
  it.each([
    ['gir tekst', TEKST],
    ['gir tom tekst', ''],
    ['feiler', new Error('uttrekket ga opp')],
  ])('sender ingenting når et uttrekk blokkerer forbi fristen og så %s', async (_navn, resultat) => {
    vi.useRealTimers();
    const blokkerende = uttrekk(() => {
      const slutt = performance.now() + 60;
      while (performance.now() < slutt);
      return typeof resultat === 'string' ? Promise.resolve(resultat) : Promise.reject(resultat);
    });
    const modell = leverandor(svarer());
    const analyse = lag(modell, { textExtractor: blokkerende, fristMs: 20 });
    const feil = await analyse.analyser(DOKUMENT, new AbortController().signal).catch((err: unknown) => err);
    erKode(feil, 'ANALYSIS_TIMEOUT');
    expect(modell.analyser).not.toHaveBeenCalled();
    expect(analyse.opptatt).toBe(false);
  });

  it('etterlater ingen tidtaker etter en vellykket analyse', async () => {
    const utfall = start(lag(leverandor(svarer())));
    await tid(0);
    expect(utfall.forslag).toHaveLength(1);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('sender et avbrudd fra kalleren videre med kallerens grunn, uten nytt forsøk', async () => {
    const grunn = new Error('avbrutt av kalleren');
    const styring = new AbortController();
    const modell = leverandor(henger());
    const analyse = lag(modell);
    const utfall = start(analyse, styring.signal);
    await tid(0);
    styring.abort(grunn);
    await tid(10_000);
    expect(utfall.feil).toBe(grunn);
    expect(modell.analyser.mock.calls[0]![1].aborted).toBe(true);
    expect(analyse.opptatt).toBe(false);
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe('ett nytt forsøk (AD-9, FR-20)', () => {
  const FORBIGAENDE: LeverandorFeiltype[] = ['nettverk', 'rate_limit', 'server'];

  it.each(FORBIGAENDE)('prøver én gang til etter %s, med samme tekst og samme signal, og gir forslagene', async (type) => {
    const modell = leverandor(feiler(new LeverandorFeil(type)), svarer());
    const utfall = start(lag(modell));
    await tid(999);
    expect(modell.analyser).toHaveBeenCalledTimes(1);
    await tid(1);
    expect(utfall.forslag).toHaveLength(1);
    expect(modell.analyser).toHaveBeenCalledTimes(2);
    const [forste, andre] = modell.analyser.mock.calls;
    expect(andre![0]).toBe(forste![0]);
    expect(andre![1]).toBe(forste![1]);
  });

  it.each([
    ['server, deretter server', 'server', 'server'],
    ['rate_limit, deretter rate_limit', 'rate_limit', 'rate_limit'],
    ['nettverk, deretter rate_limit', 'nettverk', 'rate_limit'],
    ['server, deretter auth', 'server', 'auth'],
  ] as const)('gir opp etter to kall ved %s', async (_navn, forste, andre) => {
    const siste = new LeverandorFeil(andre);
    const modell = leverandor(feiler(new LeverandorFeil(forste)), feiler(siste));
    const utfall = start(lag(modell));
    await tid(10_000);
    expect(utfall.feil).toBe(siste);
    expect(modell.analyser).toHaveBeenCalledTimes(2);
  });

  it.each([
    ['auth', new LeverandorFeil('auth', 401)],
    ['klient', new LeverandorFeil('klient', 400)],
    ['ugyldig_svar', new LeverandorFeil('ugyldig_svar')],
    ['ukjent demo-dokument', new DemoUnknownDocumentError()],
    ['manglende modell', new ModelNotConfiguredError()],
    ['uventet feil', new Error('uventet')],
  ])('prøver ikke på nytt ved %s', async (_navn, err) => {
    const modell = leverandor(feiler(err));
    const utfall = start(lag(modell));
    await tid(10_000);
    expect(utfall.feil).toBe(err);
    expect(modell.analyser).toHaveBeenCalledTimes(1);
  });

  it('prøver ikke på nytt når svaret feiler strukturkontrollen', async () => {
    const modell = leverandor(async () => [{ tittel: 'bare tekst' }]);
    const utfall = start(lag(modell));
    await tid(10_000);
    expect(utfall.feil).toBeInstanceOf(AnalysisFailedError);
    expect(modell.analyser).toHaveBeenCalledTimes(1);
  });

  it('starter ikke andre forsøk når fristen går ut under pausen', async () => {
    const modell = leverandor(feiler(new LeverandorFeil('server', 503)));
    const analyse = lag(modell, { fristMs: 500 });
    const utfall = start(analyse);
    await tid(500);
    erKode(utfall.feil, 'ANALYSIS_TIMEOUT');
    await tid(10_000);
    expect(modell.analyser).toHaveBeenCalledTimes(1);
    expect(analyse.opptatt).toBe(false);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('holder den samlede fristen når den går ut under andre forsøk', async () => {
    const modell = leverandor(feiler(new LeverandorFeil('nettverk')), henger());
    const utfall = start(lag(modell, { fristMs: 1_500 }));
    await tid(1_499);
    expect(modell.analyser).toHaveBeenCalledTimes(2);
    expect(utfall.ferdig).toBe(false);
    await tid(1);
    erKode(utfall.feil, 'ANALYSIS_TIMEOUT');
    expect(modell.analyser.mock.calls[1]![1].aborted).toBe(true);
  });

  it('har en pause som tester kan korte ned', async () => {
    const modell = leverandor(feiler(new LeverandorFeil('server')), svarer());
    const utfall = start(lag(modell, { pauseMs: 5 }));
    await tid(5);
    expect(utfall.forslag).toHaveLength(1);
  });
});
