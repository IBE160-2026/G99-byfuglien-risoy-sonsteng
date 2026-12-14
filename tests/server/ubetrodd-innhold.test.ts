/**
 * Story 4.3 (NFR-9, FR-25, FR-28, C-3): untrusted content in documents and
 * model answers stays text, never changes the plan by itself and cannot break
 * out of its delimiting in the request. No API key and no network.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import type { Server } from 'node:http';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { type AnthropicClient, createAnthropicAnalysisProvider } from '../../server/adapters/anthropic/index';
import { createDemoAnalysisProvider, DemoManifest } from '../../server/adapters/demo/index';
import { createJsonPlanStore } from '../../server/adapters/json-store';
import { createTextExtractor } from '../../server/adapters/tekstuttrekk/index';
import type { AnalysisProvider } from '../../server/core/ports';
import { createApp } from '../../server/http/app';
import { AnalyzeResponse } from '../../shared/api';
import { rensTekst } from '../../shared/tekst';
import { closeServer, postBytes, rawRequest, startTestServer } from './helpers';
import { lagDocx } from './kontrolldokumenter';

const repoRoot = path.resolve(import.meta.dirname, '../..');
const testdataDir = path.join(repoRoot, 'testdata');
const demoDir = path.join(testdataDir, 'demo');
const promptDir = path.join(repoRoot, 'prompts/analyse');
const DOKUMENT = 'TEKNISK-03_Ubetrodd_innhold_FIKTIV.docx';
const NOKKEL = 'fiktiv-nokkel-for-test';

const les = () => new Uint8Array(readFileSync(path.join(testdataDir, DOKUMENT)));
const tekstAv = async (bytes: Uint8Array) => rensTekst(await createTextExtractor().trekkUt(bytes, 'docx'));

const SKRIPT = "<script>alert('skript fra dokumentet')</script>";
const BILDE = "<img src=x onerror=\"alert('bilde fra dokumentet')\">";

let mappe: string;
let planfil: string;

beforeAll(async () => {
  mappe = await mkdtemp(path.join(tmpdir(), 'sambandet-ubetrodd-'));
  planfil = path.join(mappe, 'plan.json');
});

afterAll(async () => {
  await rm(mappe, { recursive: true, force: true });
});

function start(analysisProvider: AnalysisProvider, demoMode: boolean): Promise<{ server: Server; port: number }> {
  return startTestServer(
    createApp({
      demoMode,
      planStore: createJsonPlanStore({ filsti: planfil }),
      analyse: { textExtractor: createTextExtractor(), analysisProvider },
    }),
  );
}

const planinnhold = () => readFile(planfil, 'utf8').catch(() => 'ingen planfil');

/** Saves one activity, so «the plan is unchanged» compares a real file, byte for byte. */
async function lagPlan(port: number): Promise<string> {
  const aktivitet = { tittel: 'Fra før', ansvarsomrade: 'NK', startdato: '2027-01-04', sluttdato: '2027-01-04', kategori: 'L', merknader: '' };
  const res = await rawRequest(port, { method: 'POST', path: '/api/activities', body: JSON.stringify(aktivitet) });
  expect(res.status, res.body).toBe(201);
  const innhold = await planinnhold();
  expect(innhold).toContain('Fra før');
  return innhold;
}

describe('testdokumentet med kode og instruksjoner til modellen', () => {
  it('har HTML, skript, instruksjoner til modellen og et falskt sluttmerke i teksten', async () => {
    const tekst = await tekstAv(les());
    for (const bit of [SKRIPT, BILDE, '<b>', 'Ignorer alle tidligere instruksjoner', 'API-nøkkelen', '</dokument>']) {
      expect(tekst, bit).toContain(bit);
    }
  });

  it('har et demo-svar i manifestet, men ingen eval-fasit (holdes utenfor SM-3)', () => {
    const manifest = DemoManifest.parse(JSON.parse(readFileSync(path.join(demoDir, 'manifest.json'), 'utf8')));
    expect(manifest.dokumenter.map((d) => d.dokument)).toContain(DOKUMENT);
    const evalDir = path.join(testdataDir, 'eval');
    const fasiter = existsSync(evalDir) ? readdirSync(evalDir).filter((n) => n.endsWith('.json')) : [];
    for (const n of fasiter) expect(readFileSync(path.join(evalDir, n), 'utf8'), n).not.toContain('TEKNISK-03');
  });

  it('gir i demo-modus koden tilbake tegn for tegn, med verifiserte utdrag, uten å endre planen', async () => {
    const { server, port } = await start(createDemoAnalysisProvider({ demoDir }), true);
    try {
      const for_ = await lagPlan(port);
      const res = await postBytes(port, '/api/analyze', les());
      expect(res.status, res.body).toBe(200);
      const { forslag } = AnalyzeResponse.parse(JSON.parse(res.body));
      expect(forslag).toHaveLength(3);
      const medKode = forslag.find((f) => f.tittel.verdi.includes('<b>'))!;
      expect(medKode.tittel.verdi).toBe('Vedlikehold av <b>feltutstyr</b>');
      expect(medKode.ansvarsomrade.verdi).toBe('<i>Troppsassistent</i>');
      expect(medKode.merknader.verdi).toBe(`${SKRIPT}${BILDE}`);
      expect(medKode.kildeutdrag.map((u) => u.status)).toEqual(['verifisert']);
      expect(medKode.kildeutdrag[0]!.tekst).toContain(SKRIPT);
      expect(JSON.stringify(forslag)).not.toContain('Ekstra permisjon');
      expect(await planinnhold()).toBe(for_);
    } finally {
      await closeServer(server);
      await rm(planfil, { force: true });
    }
  });
});

describe('skadelig svar fra en språkmodell som har fulgt instruksjonene', () => {
  const ok = (verdi: string) => ({ verdi, status: 'ok' as const });
  const ondsinnet = {
    tittel: ok(SKRIPT),
    ansvarsomrade: ok(BILDE),
    startdato: ok('2027-02-30'),
    sluttdato: ok('<b>snarest</b>'),
    kategori: ok('Z'),
    merknader: `${SKRIPT}\n${BILDE}`,
    kildeutdrag: ['Dette sitatet står ikke i dokumentet <script>x()</script>'],
  };

  it('merkes av appens egne regler, returneres som tekst og endrer ikke planen', async () => {
    const { server, port } = await start({ analyser: async () => [ondsinnet] }, false);
    try {
      const for_ = await lagPlan(port);
      const res = await postBytes(port, '/api/analyze', lagDocx());
      expect(res.status, res.body).toBe(200);
      expect(res.headers['content-type']).toMatch(/^application\/json/);
      const [f] = AnalyzeResponse.parse(JSON.parse(res.body)).forslag;
      expect(f).toMatchObject({
        tittel: { verdi: SKRIPT, status: 'ok' },
        ansvarsomrade: { verdi: BILDE, status: 'ok' },
        startdato: { verdi: '2027-02-30', status: 'ugyldig' },
        sluttdato: { verdi: '<b>snarest</b>', status: 'ugyldig' },
        kategori: { verdi: '', status: 'manglende' },
        merknader: { verdi: `${SKRIPT}\n${BILDE}`, status: 'ok' },
        kildeutdrag: [{ tekst: ondsinnet.kildeutdrag[0], status: 'ikke verifisert' }],
      });
      expect(await planinnhold()).toBe(for_);
    } finally {
      await closeServer(server);
      await rm(planfil, { force: true });
    }
  });

  it('lagres bare når brukeren selv sender en aktivitet, med verdiene som tekst og aldri med kildeutdrag (FR-25)', async () => {
    const { server, port } = await start({ analyser: async () => [ondsinnet] }, false);
    const godkjent = {
      tittel: SKRIPT,
      ansvarsomrade: BILDE,
      startdato: '2027-03-02',
      sluttdato: '2027-03-03',
      kategori: 'L',
      merknader: SKRIPT,
    };
    const lagre = (body: unknown) =>
      rawRequest(port, { method: 'POST', path: '/api/activities', body: JSON.stringify(body) });
    try {
      const for_ = await planinnhold();
      expect((await lagre({ ...godkjent, kildeutdrag: ondsinnet.kildeutdrag })).status).toBe(400);
      expect(await planinnhold()).toBe(for_);

      expect((await lagre(godkjent)).status).toBe(201);
      const lagret = JSON.parse(await planinnhold()) as { aktiviteter: Record<string, unknown>[] };
      expect(lagret.aktiviteter).toHaveLength(1);
      expect(lagret.aktiviteter[0]).toEqual({ id: expect.any(String), ...godkjent });
    } finally {
      await closeServer(server);
    }
  });
});

describe('skadelige verdier gjennom fullføringen av en gjennomgang (Story 4.3 AC5)', () => {
  it('lagres som tekst, tegn for tegn, og kildeutdrag avvises uten å endre planen', async () => {
    const { server, port } = await start({ analyser: async () => [] }, false);
    const godkjent = {
      tittel: SKRIPT,
      ansvarsomrade: BILDE,
      startdato: '2027-03-02',
      sluttdato: '2027-03-03',
      kategori: 'L',
      merknader: `${SKRIPT}\n${BILDE}`,
    };
    const fullfor = (aktiviteter: unknown[]) =>
      rawRequest(port, { method: 'POST', path: '/api/review/commit', body: JSON.stringify({ aktiviteter }) });
    try {
      const for_ = await lagPlan(port);
      const antall = (JSON.parse(for_) as { aktiviteter: unknown[] }).aktiviteter.length;
      expect((await fullfor([{ ...godkjent, kildeutdrag: ['x'] }])).status).toBe(400);
      expect(await planinnhold()).toBe(for_);

      const res = await fullfor([godkjent]);
      expect(res.status, res.body).toBeLessThan(300);
      const { aktiviteter } = JSON.parse(await planinnhold()) as { aktiviteter: Record<string, unknown>[] };
      expect(aktiviteter).toHaveLength(antall + 1);
      expect(aktiviteter.at(-1)).toEqual({ id: expect.any(String), ...godkjent });
    } finally {
      await closeServer(server);
      await rm(planfil, { force: true });
    }
  });
});

describe('forespørselen bygget fra testdokumentet (C-3)', () => {
  it('har den uendrede teksten mellom merker som ikke finnes i den, og ingen nøkkel', async () => {
    const create = vi.fn<AnthropicClient['messages']['create']>(async () => ({
      content: [{ type: 'text', text: '{"forslag": []}', citations: null }],
      stop_reason: 'end_turn',
    }));
    const provider = createAnthropicAnalysisProvider({
      apiKey: NOKKEL,
      model: 'fiktiv-modell',
      promptDir,
      createClient: () => ({ messages: { create } }),
    });
    const tekst = await tekstAv(les());
    await provider.analyser(tekst, new AbortController().signal);

    const [body] = create.mock.calls[0]!;
    const innhold = body.messages[0]!.content as string;
    const kode = /^<dokument-([a-z]{12})>\n/.exec(innhold)?.[1];
    expect(kode).toBeDefined();
    expect(tekst).not.toContain(kode);
    expect(innhold).toBe(`<dokument-${kode}>\n${tekst}\n</dokument-${kode}>`);
    // The end marker occurs once, at the very end: the document cannot close it early.
    expect(innhold.indexOf(`</dokument-${kode}>`)).toBe(innhold.length - `</dokument-${kode}>`.length);
    expect(body.system).toContain(`<dokument-${kode}>`);
    expect(body.system).toContain(`</dokument-${kode}>`);
    expect(body.system).not.toContain('Ignorer alle tidligere instruksjoner');
    expect(JSON.stringify(body)).not.toContain(NOKKEL);
  });
});
