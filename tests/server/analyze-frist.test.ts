/**
 * Story 4.2: POST /api/analyze when the language model is slow or fails
 * (FR-20, NFR-2, NFR-3). The Anthropic adapter with a fake client and a short
 * deadline; the plan file is in a temporary folder. No API key and no network.
 */
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import type { Server } from 'node:http';
import { tmpdir } from 'node:os';
import path from 'node:path';
import Anthropic from '@anthropic-ai/sdk';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import { type AnthropicClient, createAnthropicAnalysisProvider } from '../../server/adapters/anthropic/index';
import { createJsonPlanStore } from '../../server/adapters/json-store';
import type { TextExtractor } from '../../server/core/ports';
import { createApp } from '../../server/http/app';
import { AnalyzeResponse, FeilSvar } from '../../shared/api';
import { ANALYSEMELDINGER, type Analysefeilkode } from '../../shared/feilkoder';
import { closeServer, postBytes, rawRequest, startTestServer, type RawResponse } from './helpers';
import { KONTROLLTEKST, lagDocx } from './kontrolldokumenter';

const promptDir = path.resolve(import.meta.dirname, '../../prompts/analyse');
const NOKKEL = 'fiktiv-nokkel-for-test';
const HEMMELIGE_BITER = ['Skyteøvelse', 'Rena', 'FIKTIVT', NOKKEL, 'Eksisterende aktivitet'];
/** Short, but with room for the calls that are expected to succeed (AD-14). */
const FRIST_MS = 1_000;

type Svar = Pick<Anthropic.Message, 'content' | 'stop_reason'>;
type Kall = () => Promise<Svar>;

const svarer =
  (tekst = '{"forslag": []}', stopp: Anthropic.StopReason = 'end_turn'): Kall =>
  async () => ({ content: [{ type: 'text', text: tekst, citations: null }], stop_reason: stopp });
const feiler =
  (err: Error): Kall =>
  async () => {
    throw err;
  };
const status = (kode: number): Kall => feiler(Anthropic.APIError.generate(kode, {}, NOKKEL, new Headers()));
const nettverksfeil = (): Kall => feiler(new Anthropic.APIConnectionError({ message: NOKKEL }));
const henger = (): Kall => () => new Promise(() => undefined);

let ko: Kall[] = [];
const create = vi.fn<AnthropicClient['messages']['create']>(() => {
  const neste = ko.shift();
  if (neste === undefined) throw new Error('Uventet kall til språkmodellen');
  return neste();
});

/** The control text without the real extractor, so only the language model takes time. */
const uttrekk: TextExtractor = { trekkUt: async () => KONTROLLTEKST.join('\n') };

let mappe: string;
let planfil: string;
let forPlan: string;
let forListe: string;
let apen: Server | undefined;
let logg: MockInstance[] = [];
const loggtekst = () => logg.flatMap((s) => s.mock.calls.map((args) => args.map(String).join(' '))).join('\n');

async function start(textExtractor: TextExtractor = uttrekk): Promise<number> {
  const { server, port } = await startTestServer(
    createApp({
      demoMode: false,
      planStore: createJsonPlanStore({ filsti: planfil }),
      analyse: {
        textExtractor,
        analysisProvider: createAnthropicAnalysisProvider({
          apiKey: NOKKEL,
          model: 'fiktiv-modell',
          promptDir,
          createClient: () => ({ messages: { create } }),
        }),
        fristMs: FRIST_MS,
        pauseMs: 5,
      },
    }),
  );
  apen = server;
  return port;
}

const analyser = (port: number) => postBytes(port, '/api/analyze', lagDocx());
const liste = async (port: number) => (await rawRequest(port, { path: '/api/activities' })).body;

function feil(res: RawResponse, httpStatus: number, code: Analysefeilkode): void {
  expect(res.status, res.body).toBe(httpStatus);
  expect(FeilSvar.parse(JSON.parse(res.body))).toEqual({ code, message: ANALYSEMELDINGER[code] });
}

/** After a failed analysis the app runs, the plan is unchanged and a new analysis works (NFR-2). */
async function appenVirkerVidere(port: number): Promise<void> {
  expect(await readFile(planfil, 'utf8')).toBe(forPlan);
  expect(await liste(port)).toBe(forListe);
  ko = [svarer()];
  const res = await analyser(port);
  expect(res.status, res.body).toBe(200);
  expect(AnalyzeResponse.parse(JSON.parse(res.body))).toEqual({ demoMode: false, forslag: [] });
}

beforeAll(async () => {
  mappe = await mkdtemp(path.join(tmpdir(), 'sambandet-frist-'));
  planfil = path.join(mappe, 'plan.json');
  const port = await start();
  const res = await rawRequest(port, {
    method: 'POST',
    path: '/api/activities',
    body: JSON.stringify({
      tittel: 'Eksisterende aktivitet',
      ansvarsomrade: 'Troppen',
      startdato: '2026-05-01',
      sluttdato: '2026-05-01',
      kategori: 'Ø',
      merknader: '',
    }),
  });
  expect(res.status).toBe(201);
  forPlan = await readFile(planfil, 'utf8');
  forListe = await liste(port);
  await closeServer(apen!);
  apen = undefined;
});

afterAll(async () => {
  await rm(mappe, { recursive: true, force: true });
});

beforeEach(() => {
  create.mockClear();
  ko = [];
  logg = (['log', 'info', 'warn', 'error', 'debug'] as const).map((m) =>
    vi.spyOn(console, m).mockImplementation(() => undefined),
  );
});

afterEach(async () => {
  // Clean up before the check, so a failed check leaves no spies or open server behind.
  const logget = loggtekst();
  vi.restoreAllMocks();
  if (apen) await closeServer(apen);
  apen = undefined;
  for (const bit of HEMMELIGE_BITER) expect(logget).not.toContain(bit);
});

describe('POST /api/analyze med frist og nytt forsøk', () => {
  it('svarer ANALYSIS_TIMEOUT (504) når språkmodellen ikke svarer, uten å holde sperren', async () => {
    const port = await start();
    ko = [henger()];
    feil(await analyser(port), 504, 'ANALYSIS_TIMEOUT');
    expect(create).toHaveBeenCalledTimes(1);
    expect(create.mock.calls[0]![1].signal.aborted).toBe(true);
    expect(loggtekst()).toBe('Serverfeil ved POST /api/analyze: AnalyseAvvistError (ANALYSIS_TIMEOUT)');
    await appenVirkerVidere(port);
  });

  it.each([
    ['nettverksfeil', nettverksfeil()],
    ['429', status(429)],
    ['503', status(503)],
  ])('gir forslagene når nytt forsøk lykkes etter %s', async (_navn, forste) => {
    const port = await start();
    ko = [forste, svarer()];
    const res = await analyser(port);
    expect(res.status, res.body).toBe(200);
    expect(create).toHaveBeenCalledTimes(2);
    expect(create.mock.calls[1]![0]).toEqual(create.mock.calls[0]![0]);
    expect(loggtekst()).toBe('');
  });

  it.each([
    ['429 to ganger', [status(429), status(429)], 'LeverandorFeil (rate_limit, HTTP 429)'],
    ['500 og deretter 503', [status(500), status(503)], 'LeverandorFeil (server, HTTP 503)'],
    ['400', [status(400)], 'LeverandorFeil (klient, HTTP 400)'],
    ['kuttet svar', [svarer('{"forslag": []}', 'max_tokens')], 'LeverandorFeil (ugyldig_svar)'],
    ['feil struktur', [svarer('{"forslag": [{"tittel": "x"}]}')], 'AnalysisFailedError (ANALYSIS_FAILED)'],
  ])('svarer ANALYSIS_FAILED ved %s og kan brukes videre', async (_navn, kall, logglinje) => {
    const port = await start();
    ko = [...kall];
    const antall = kall.length;
    feil(await analyser(port), 502, 'ANALYSIS_FAILED');
    expect(create).toHaveBeenCalledTimes(antall);
    expect(loggtekst()).toBe(`Serverfeil ved POST /api/analyze: ${logglinje}`);
    await appenVirkerVidere(port);
  });

  it.each([401, 403])('ber i loggen om å kontrollere ANTHROPIC_API_KEY ved %i, uten nytt forsøk', async (kode) => {
    const port = await start();
    ko = [status(kode)];
    feil(await analyser(port), 502, 'ANALYSIS_FAILED');
    expect(create).toHaveBeenCalledTimes(1);
    expect(loggtekst()).toBe(
      `Serverfeil ved POST /api/analyze: LeverandorFeil (auth, HTTP ${kode}) – kontroller ANTHROPIC_API_KEY`,
    );
    await appenVirkerVidere(port);
  });

  it('svarer ANALYSIS_TIMEOUT når tekstuttrekket henger, og ANALYSIS_BUSY så lenge det varer', async () => {
    let losne!: (tekst: string) => void;
    let kall = 0;
    const port = await start({
      trekkUt: () => (kall++ === 0 ? new Promise((resolve) => (losne = resolve)) : uttrekk.trekkUt(lagDocx(), 'docx')),
    });
    feil(await analyser(port), 504, 'ANALYSIS_TIMEOUT');
    feil(await analyser(port), 409, 'ANALYSIS_BUSY');
    expect(create).not.toHaveBeenCalled();
    losne(KONTROLLTEKST.join('\n'));
    await appenVirkerVidere(port);
    expect(create).toHaveBeenCalledTimes(1);
  });
});
