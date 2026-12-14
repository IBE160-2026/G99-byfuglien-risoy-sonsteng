/**
 * Story 4.2 follow-up: the client disconnects while POST /api/analyze runs.
 * The analysis is aborted, no further call is sent to the language model, and
 * the lock is released without waiting for the deadline (AD-8, AD-12).
 * Real server and real sockets; no API key and no network outside 127.0.0.1.
 */
import { mkdtemp, rm } from 'node:fs/promises';
import { request, type ClientRequest, type Server } from 'node:http';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import { createJsonPlanStore } from '../../server/adapters/json-store';
import { type AnalysisProvider, LeverandorFeil, type TextExtractor } from '../../server/core/ports';
import { createApp } from '../../server/http/app';
import { closeServer, postBytes, startTestServer } from './helpers';
import { lagDocx } from './kontrolldokumenter';

/** Far longer than the test timeout, so only the disconnect can free the lock. */
const FRIST_MS = 60_000;
const TEKST = 'FIKTIVT kontrolldokument';

let mappe: string;
let apen: Server | undefined;
let logg: MockInstance[] = [];
const loggkall = () => logg.flatMap((s) => s.mock.calls);

const uttrekk: TextExtractor = { trekkUt: async () => TEKST };

async function start(analysisProvider: AnalysisProvider, textExtractor = uttrekk, pauseMs = 5): Promise<number> {
  const { server, port } = await startTestServer(
    createApp({
      demoMode: false,
      planStore: createJsonPlanStore({ filsti: path.join(mappe, 'plan.json') }),
      analyse: { textExtractor, analysisProvider, fristMs: FRIST_MS, pauseMs },
    }),
  );
  apen = server;
  return port;
}

/** An upload the test can cut off. */
function lastOpp(port: number): ClientRequest {
  const body = Buffer.from(lagDocx());
  const req = request({
    host: '127.0.0.1',
    port,
    method: 'POST',
    path: '/api/analyze',
    headers: { 'content-type': 'application/octet-stream', 'content-length': body.length },
  });
  req.on('error', () => undefined);
  req.end(body);
  return req;
}

/** The status of a new analysis: 409 while the lock is held. */
const nyAnalyse = async (port: number) => (await postBytes(port, '/api/analyze', lagDocx())).status;

/** A provider whose first call hangs and ignores the signal; later calls answer. */
function hengerForst() {
  let forste = true;
  return {
    analyser: vi.fn((_tekst: string, _signal: AbortSignal): Promise<unknown> => {
      if (!forste) return Promise.resolve([]);
      forste = false;
      return new Promise(() => undefined);
    }),
  } satisfies AnalysisProvider;
}

beforeAll(async () => {
  mappe = await mkdtemp(path.join(tmpdir(), 'sambandet-frakobling-'));
});

afterAll(async () => {
  await rm(mappe, { recursive: true, force: true });
});

beforeEach(() => {
  logg = (['log', 'info', 'warn', 'error', 'debug'] as const).map((m) =>
    vi.spyOn(console, m).mockImplementation(() => undefined),
  );
});

afterEach(async () => {
  vi.restoreAllMocks();
  if (apen) {
    apen.closeAllConnections();
    await closeServer(apen);
  }
  apen = undefined;
});

describe('POST /api/analyze når klienten kobler fra', () => {
  it('avbryter kallet til språkmodellen og frigjør sperren straks, uten logglinje', async () => {
    const leverandor = hengerForst();
    const port = await start(leverandor);
    const req = lastOpp(port);
    await vi.waitFor(() => expect(leverandor.analyser).toHaveBeenCalledTimes(1));

    req.destroy();

    const signal = leverandor.analyser.mock.calls[0]![1];
    await vi.waitFor(() => expect(signal.aborted).toBe(true));
    expect(await nyAnalyse(port)).toBe(200);
    expect(loggkall()).toEqual([]);
  });

  it('sender ikke nytt forsøk når klienten kobler fra i pausen', async () => {
    const leverandor = {
      analyser: vi.fn(async (_tekst: string, _signal: AbortSignal): Promise<unknown> => []),
    } satisfies AnalysisProvider;
    leverandor.analyser.mockRejectedValueOnce(new LeverandorFeil('server', 503));
    const port = await start(leverandor, uttrekk, 300);
    const req = lastOpp(port);
    await vi.waitFor(() => expect(leverandor.analyser).toHaveBeenCalledTimes(1));

    req.destroy();
    await vi.waitFor(() => expect(leverandor.analyser.mock.calls[0]![1].aborted).toBe(true));
    await new Promise((resolve) => setTimeout(resolve, 400));

    expect(leverandor.analyser).toHaveBeenCalledTimes(1);
    expect(await nyAnalyse(port)).toBe(200);
  });

  it('holder sperren til et pågående tekstuttrekk er ferdig, og kaller da ikke språkmodellen', async () => {
    let fullfor: (tekst: string) => void = () => undefined;
    const trekkUt = vi.fn<TextExtractor['trekkUt']>(async () => TEKST);
    trekkUt.mockImplementationOnce(() => new Promise((resolve) => (fullfor = resolve)));
    const leverandor = {
      analyser: vi.fn(async (_tekst: string, _signal: AbortSignal): Promise<unknown> => []),
    } satisfies AnalysisProvider;
    const port = await start(leverandor, { trekkUt });
    const req = lastOpp(port);
    await vi.waitFor(() => expect(trekkUt).toHaveBeenCalledTimes(1));

    req.destroy();
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect(await nyAnalyse(port)).toBe(409);

    fullfor(TEKST);
    await vi.waitFor(async () => expect(await nyAnalyse(port)).toBe(200));
    // Only the new analysis reached the language model.
    expect(leverandor.analyser).toHaveBeenCalledTimes(1);
  });
});

describe('POST /api/analyze: avvisning uten feilobjekt', () => {
  it('svarer 500 når klienten fortsatt er tilkoblet, i stedet for å la forespørselen henge', async () => {
    const port = await start({ analyser: () => Promise.reject(undefined) });
    const svar = await postBytes(port, '/api/analyze', lagDocx());
    expect(svar.status).toBe(500);
  }, 5_000);
});
