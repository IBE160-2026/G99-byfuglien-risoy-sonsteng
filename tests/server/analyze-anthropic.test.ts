/**
 * Story 4.1: POST /api/analyze in normal mode with the Anthropic adapter and a
 * fake client (FR-17, FR-19, FR-20, FR-28, NFR-2). No API key and no network.
 */
import { readFileSync } from 'node:fs';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import type { Server } from 'node:http';
import { tmpdir } from 'node:os';
import path from 'node:path';
import Anthropic from '@anthropic-ai/sdk';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import { type AnthropicClient, createAnthropicAnalysisProvider } from '../../server/adapters/anthropic/index';
import { lagBrukermelding } from '../../server/adapters/anthropic/prompt';
import { createJsonPlanStore } from '../../server/adapters/json-store';
import { createModelNotConfiguredProvider } from '../../server/adapters/model-not-configured';
import { createTextExtractor } from '../../server/adapters/tekstuttrekk/index';
import type { AnalysisProvider } from '../../server/core/ports';
import { createApp } from '../../server/http/app';
import { AnalyzeResponse, FeilSvar, FILNAVN_HEADER } from '../../shared/api';
import { ANALYSEMELDINGER, type Analysefeilkode } from '../../shared/feilkoder';
import { rensTekst } from '../../shared/tekst';
import { closeServer, postBytes, rawRequest, startTestServer, type RawResponse } from './helpers';
import { KONTROLLTEKST, lagDocx, lagSkannetPdf } from './kontrolldokumenter';

const repoRoot = path.resolve(import.meta.dirname, '../..');
const promptDir = path.join(repoRoot, 'prompts/analyse');
const NOKKEL = 'fiktiv-nokkel-for-test';
const FILNAVN = 'Hemmelig ordre – FIKTIV.docx';
const MODELLTEKST = 'tekst-fra-modellen';
const HEMMELIGE_BITER = ['Skyteøvelse', 'Rena', 'FIKTIVT', 'Hemmelig ordre', NOKKEL, MODELLTEKST, 'Eksisterende aktivitet'];

type Svar = Pick<Anthropic.Message, 'content' | 'stop_reason'>;
const svar = (tekst: string, stopp: Anthropic.StopReason = 'end_turn'): Svar => ({
  content: [{ type: 'text', text: tekst, citations: null }],
  stop_reason: stopp,
});

let neste: Svar | Error = svar('{"forslag": []}');
const create = vi.fn<AnthropicClient['messages']['create']>(async () => {
  if (neste instanceof Error) throw neste;
  return neste;
});
const lagKlient = vi.fn((): AnthropicClient => ({ messages: { create } }));
const anthropic = (apiKey: string | undefined) =>
  createAnthropicAnalysisProvider({ apiKey, model: 'fiktiv-modell', promptDir, createClient: lagKlient });

let mappe: string;
let planfil: string;
let logg: MockInstance[] = [];
const loggtekst = () => logg.flatMap((s) => s.mock.calls.map((args) => args.map(String).join(' '))).join('\n');

async function start(analysisProvider: AnalysisProvider): Promise<{ server: Server; port: number }> {
  return startTestServer(
    createApp({
      demoMode: false,
      planStore: createJsonPlanStore({ filsti: planfil }),
      analyse: { textExtractor: createTextExtractor(), analysisProvider },
    }),
  );
}

function feil(res: RawResponse, status: number, code: Analysefeilkode): void {
  expect(res.status, res.body).toBe(status);
  expect(FeilSvar.parse(JSON.parse(res.body))).toEqual({ code, message: ANALYSEMELDINGER[code] });
}

beforeAll(async () => {
  mappe = await mkdtemp(path.join(tmpdir(), 'sambandet-anthropic-'));
  planfil = path.join(mappe, 'plan.json');
});

afterAll(async () => {
  await rm(mappe, { recursive: true, force: true });
});

describe('POST /api/analyze i vanlig modus med språkmodellen', () => {
  let server: Server;
  let port: number;
  let forPlan: string;

  beforeAll(async () => {
    ({ server, port } = await start(anthropic(NOKKEL)));
    // Normal mode: the status says so, and manual registration works (Story 4.1).
    expect(JSON.parse((await rawRequest(port, { path: '/api/status' })).body)).toEqual({ demoMode: false });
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
  });

  afterAll(async () => {
    await closeServer(server);
  });

  beforeEach(async () => {
    create.mockClear();
    forPlan = await readFile(planfil, 'utf8');
    logg = (['log', 'info', 'warn', 'error', 'debug'] as const).map((m) =>
      vi.spyOn(console, m).mockImplementation(() => undefined),
    );
  });

  afterEach(async () => {
    expect(await readFile(planfil, 'utf8')).toBe(forPlan);
    for (const bit of HEMMELIGE_BITER) expect(loggtekst()).not.toContain(bit);
    vi.restoreAllMocks();
  });

  it('kjører svaret gjennom FR-17 og FR-28 med demoMode false, og sender bare dokumentteksten', async () => {
    neste = svar(
      JSON.stringify({
        forslag: [
          {
            tittel: { verdi: 'Skyteøvelse', status: 'usikker' },
            ansvarsomrade: { verdi: '2. tropp', status: 'ok' },
            startdato: { verdi: '2026-04-16', status: 'ok' },
            sluttdato: { verdi: '2026-04-14', status: 'ok' },
            kategori: { verdi: 'X', status: 'ok' },
            kildeutdrag: ['Skyteøvelse på Rena 14.04.2026–16.04.2026.', 'Dette står ikke i dokumentet.'],
          },
        ],
      }),
    );
    const res = await postBytes(port, '/api/analyze', lagDocx(), {
      headers: { [FILNAVN_HEADER]: encodeURIComponent(FILNAVN) },
    });
    expect(res.status, res.body).toBe(200);
    const resultat = AnalyzeResponse.parse(JSON.parse(res.body));
    expect(resultat.demoMode).toBe(false);
    expect(resultat.forslag[0]).toMatchObject({
      tittel: { verdi: 'Skyteøvelse', status: 'usikker' },
      sluttdato: { status: 'ugyldig' },
      kategori: { verdi: '', status: 'manglende' },
      kildeutdrag: [{ status: 'verifisert' }, { status: 'ikke verifisert' }],
    });

    const [body] = create.mock.calls[0]!;
    const renset = rensTekst(await createTextExtractor().trekkUt(lagDocx(), 'docx'));
    expect(renset).toContain(KONTROLLTEKST[1]);
    const start = (body.messages[0]!.content as string).split('\n')[0]!;
    expect(start).toMatch(/^<dokument-[a-z]{12}>$/);
    expect(body.messages).toEqual([{ role: 'user', content: lagBrukermelding(renset, { start, slutt: start.replace('<', '</') }) }]);
    const sendt = JSON.stringify(body);
    for (const bit of ['Eksisterende aktivitet', 'Hemmelig ordre', encodeURIComponent(FILNAVN), NOKKEL]) {
      expect(sendt).not.toContain(bit);
    }
    // No calendar year of the wheel: the instructions name no year at all.
    expect(body.system).not.toMatch(/20\d\d/);
  });

  it('gir en vellykket tom liste (FR-19)', async () => {
    neste = svar('{"forslag": []}');
    const res = await postBytes(port, '/api/analyze', lagDocx());
    expect(JSON.parse(res.body)).toEqual({ demoMode: false, forslag: [] });
  });

  it.each([
    ['kuttet svar', svar('{"forslag": []}', 'max_tokens'), 'LeverandorFeil (ugyldig_svar)'],
    ['avvisning', svar(MODELLTEKST, 'refusal'), 'LeverandorFeil (ugyldig_svar)'],
    ['ugyldig JSON', svar(MODELLTEKST), 'LeverandorFeil (ugyldig_svar)'],
    ['feil struktur', svar(`{"forslag": [{"tittel": "${MODELLTEKST}"}]}`), 'AnalysisFailedError (ANALYSIS_FAILED)'],
    ['avvist nøkkel (401)', Anthropic.APIError.generate(401, {}, NOKKEL, new Headers()), 'LeverandorFeil (auth, HTTP 401)'],
  ])('gir ANALYSIS_FAILED ved %s, uten forslag og uten å endre planen', async (_navn, resultat, logglinje) => {
    neste = resultat;
    feil(await postBytes(port, '/api/analyze', lagDocx()), 502, 'ANALYSIS_FAILED');
    expect(loggtekst()).toContain(logglinje);
    expect(create).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['skannet PDF', lagSkannetPdf(), 422, 'NO_TEXT'],
    ['feil format', new Uint8Array([0x89, 0x50, 0x4e, 0x47]), 415, 'UNSUPPORTED_FORMAT'],
  ] as const)('stopper %s i pipelinen før språkmodellen kalles', async (_navn, bytes, status, code) => {
    feil(await postBytes(port, '/api/analyze', bytes), status, code);
    expect(create).not.toHaveBeenCalled();
  });
});

describe('POST /api/analyze i vanlig modus uten nøkkel eller modell', () => {
  let apen: Server | undefined;

  async function startet(analysisProvider: AnalysisProvider): Promise<number> {
    const { server, port } = await start(analysisProvider);
    apen = server;
    return port;
  }

  afterEach(async () => {
    vi.restoreAllMocks();
    if (apen) await closeServer(apen);
    apen = undefined;
  });

  it('gir ANALYSIS_FAILED for et støttet testdokument når nøkkelen mangler, aldri demo-forslag', async () => {
    logg = [vi.spyOn(console, 'error').mockImplementation(() => undefined)];
    lagKlient.mockClear();
    const port = await startet(anthropic(undefined));
    const forPlan = await readFile(planfil, 'utf8').catch(() => '(ingen planfil)');
    const dokument = readFileSync(path.join(repoRoot, 'testdata/TEST-01_EXREG_FROSTLYS_FIKTIV.docx'));
    feil(await postBytes(port, '/api/analyze', new Uint8Array(dokument)), 502, 'ANALYSIS_FAILED');
    expect(lagKlient).not.toHaveBeenCalled();
    expect(await readFile(planfil, 'utf8').catch(() => '(ingen planfil)')).toBe(forPlan);
    expect(loggtekst()).toBe('Serverfeil ved POST /api/analyze: LeverandorFeil (auth) – kontroller ANTHROPIC_API_KEY');
  });

  it.each([
    ['skannet PDF', lagSkannetPdf(), 422, 'NO_TEXT'],
    ['feil format', new Uint8Array([0x89, 0x50, 0x4e, 0x47]), 415, 'UNSUPPORTED_FORMAT'],
  ] as const)('uten modell gir %s pipelinens vanlige kode', async (_navn, bytes, status, code) => {
    const port = await startet(createModelNotConfiguredProvider());
    feil(await postBytes(port, '/api/analyze', bytes), status, code);
  });
});
