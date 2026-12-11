/**
 * Story 3.3a: POST /api/analyze over HTTP (AD-8, AD-10, AD-12, AD-17), with
 * the real text extractor, the demo adapter in a temporary folder, fake
 * providers and the real JSON plan file in a temporary folder (AD-14).
 */
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import type { Server } from 'node:http';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import { createDemoAnalysisProvider, demoHash } from '../../server/adapters/demo/index';
import { createJsonPlanStore } from '../../server/adapters/json-store';
import { createModelNotConfiguredProvider } from '../../server/adapters/model-not-configured';
import { createTextExtractor } from '../../server/adapters/tekstuttrekk/index';
import type { AnalysisProvider } from '../../server/core/ports';
import { createApp } from '../../server/http/app';
import { AnalyzeResponse, FeilSvar, FILNAVN_HEADER } from '../../shared/api';
import { ANALYSEMELDINGER, type Analysefeilkode } from '../../shared/feilkoder';
import { MAX_DOCX_TAGS, MAX_FILE_BYTES, MAX_TEXT_CHARS } from '../../shared/grenser';
import { rensTekst, tellTegn } from '../../shared/tekst';
import { closeServer, postBytes, rawRequest, startTestServer, type RawResponse } from './helpers';
import { KONTROLLTEKST, lagDocx, lagSkannetPdf, lagTekstPdf } from './kontrolldokumenter';

const TOM_TEKST = ['FIKTIVT DOKUMENT – kun til testing', 'Ingen aktiviteter i dette dokumentet.'];
const UKJENT_TEKST = ['FIKTIVT DOKUMENT – kun til testing', 'Et annet dokument som ikke står i manifestet.'];
const FILNAVN = 'Hemmelig ordre – FIKTIV.docx';

/** Text from the documents that must never appear in the server log (NFR-2). */
const HEMMELIGE_BITER = [
  'Skyteøvelse',
  'Rena',
  'befal',
  'FIKTIVT',
  'Ingen aktiviteter',
  'Hemmelig ordre',
  'Møte',
  // The file name as it is sent in the header (review of PR #10, P4).
  encodeURIComponent(FILNAVN),
];

const kontrollsvar = [
  {
    tittel: { verdi: 'Skyteøvelse på Rena', status: 'ok' },
    ansvarsomrade: { verdi: '2. tropp', status: 'ok' },
    startdato: { verdi: '2026-04-14', status: 'ok' },
    sluttdato: { verdi: '2026-04-16', status: 'ok' },
    kategori: { verdi: 'Ø', status: 'usikker' },
    merknader: 'Møte for befal kl. 18.',
    kildeutdrag: ['Skyteøvelse på Rena 14.04.2026–16.04.2026.'],
  },
];

const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13]);

function feil(res: RawResponse, status: number, code: Analysefeilkode | 'INTERNAL_ERROR'): FeilSvar {
  expect(res.status, res.body).toBe(status);
  const body = FeilSvar.parse(JSON.parse(res.body));
  expect(body.code).toBe(code);
  if (code !== 'INTERNAL_ERROR') expect(body.message).toBe(ANALYSEMELDINGER[code]);
  expect(body.details).toBeUndefined();
  return body;
}

let logg: MockInstance[] = [];
function spionerPaLogg(): void {
  logg = (['log', 'info', 'warn', 'error', 'debug'] as const).map((metode) =>
    vi.spyOn(console, metode).mockImplementation(() => undefined),
  );
}
function loggtekst(): string {
  return logg.flatMap((spion) => spion.mock.calls.map((args) => args.map(String).join(' '))).join('\n');
}

let mappe: string;
let demoDir: string;
let planfil: string;

async function lagDemoMappe(): Promise<void> {
  demoDir = path.join(mappe, 'demo');
  await rm(demoDir, { recursive: true, force: true });
  await mkdir(demoDir);
  await writeFile(path.join(demoDir, 'kontroll.json'), JSON.stringify(kontrollsvar), 'utf8');
  await writeFile(path.join(demoDir, 'tom.json'), '[]', 'utf8');
  await writeFile(
    path.join(demoDir, 'manifest.json'),
    JSON.stringify({
      dokumenter: [
        { dokument: 'Kontroll_FIKTIV.docx', sha256: demoHash(KONTROLLTEKST.join('\n')), svar: 'kontroll.json' },
        { dokument: 'Tom_FIKTIV.docx', sha256: demoHash(TOM_TEKST.join('\n')), svar: 'tom.json' },
      ],
    }),
    'utf8',
  );
}

async function start(analysisProvider: AnalysisProvider, demoMode: boolean): Promise<{ server: Server; port: number }> {
  const planStore = createJsonPlanStore({ filsti: planfil });
  return startTestServer(
    createApp({ demoMode, planStore, analyse: { textExtractor: createTextExtractor(), analysisProvider } }),
  );
}

/** The plan file and the data folder as bytes, to show that analysis never changes them (FR-16, C-7). */
async function dataTilstand(): Promise<string> {
  const filer = (await readdir(path.dirname(planfil))).sort();
  const innhold = await readFile(planfil, 'utf8').catch(() => '(ingen planfil)');
  return `${filer.join(',')}\n${innhold}`;
}

beforeAll(async () => {
  mappe = await mkdtemp(path.join(tmpdir(), 'sambandet-analyze-'));
  await mkdir(path.join(mappe, 'data'));
  planfil = path.join(mappe, 'data', 'plan.json');
  await lagDemoMappe();
});

afterAll(async () => {
  await rm(mappe, { recursive: true, force: true });
});

describe('POST /api/analyze i demo-modus', () => {
  let server: Server;
  let port: number;
  let forTilstand: string;

  beforeAll(async () => {
    ({ server, port } = await start(createDemoAnalysisProvider({ demoDir }), true));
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
    forTilstand = await dataTilstand();
    spionerPaLogg();
  });

  afterEach(async () => {
    expect(await dataTilstand()).toBe(forTilstand);
    const tekst = loggtekst();
    for (const bit of HEMMELIGE_BITER) expect(tekst).not.toContain(bit);
    vi.restoreAllMocks();
  });

  it('gir { demoMode: true, forslag } for et kjent testdokument, likt ved hver analyse (FR-18)', async () => {
    const forste = await postBytes(port, '/api/analyze', lagDocx(), {
      headers: { [FILNAVN_HEADER]: encodeURIComponent(FILNAVN) },
    });
    expect(forste.status, forste.body).toBe(200);
    const svar = AnalyzeResponse.parse(JSON.parse(forste.body));
    expect(svar.demoMode).toBe(true);
    expect(svar.forslag).toHaveLength(1);
    expect(svar.forslag[0]).toMatchObject({
      id: 1,
      tittel: { verdi: 'Skyteøvelse på Rena', status: 'ok' },
      kategori: { verdi: 'Ø', status: 'usikker' },
      kildeutdrag: [{ tekst: 'Skyteøvelse på Rena 14.04.2026–16.04.2026.', status: 'verifisert' }],
    });

    const andre = await postBytes(port, '/api/analyze', lagDocx());
    expect(JSON.parse(andre.body)).toEqual(svar);
  });

  it('gir samme forslag for samme tekst som tekstbasert PDF', async () => {
    const pdf = await postBytes(port, '/api/analyze', lagTekstPdf());
    const docx = await postBytes(port, '/api/analyze', lagDocx());
    expect(pdf.status, pdf.body).toBe(200);
    expect(JSON.parse(pdf.body)).toEqual(JSON.parse(docx.body));
  });

  it('gir et vellykket svar med forslag: [] for et dokument uten aktiviteter (FR-19)', async () => {
    const res = await postBytes(port, '/api/analyze', lagDocx(TOM_TEKST));
    expect(res.status, res.body).toBe(200);
    expect(JSON.parse(res.body)).toEqual({ demoMode: true, forslag: [] });
  });

  it('gir DEMO_UNKNOWN_DOCUMENT for et dokument som ikke står i manifestet', async () => {
    feil(await postBytes(port, '/api/analyze', lagDocx(UKJENT_TEKST)), 422, 'DEMO_UNKNOWN_DOCUMENT');
  });

  it('avviser en .docx over grensen for utpakket innhold og tar imot neste analyse', async () => {
    const { default: JSZip } = await import('jszip');
    const zip = await JSZip.loadAsync(lagDocx());
    zip.file('word/ekstra.xml', '<a/>'.repeat(MAX_DOCX_TAGS + 1));
    const stor = await zip.generateAsync({ type: 'uint8array', compression: 'DEFLATE' });

    feil(await postBytes(port, '/api/analyze', stor), 422, 'DOCUMENT_UNREADABLE');
    expect((await postBytes(port, '/api/analyze', lagDocx())).status).toBe(200);
  });

  it('avgjør formatet ut fra innholdet, ikke filnavnet eller Content-Type', async () => {
    const png = await postBytes(port, '/api/analyze', PNG, {
      headers: { [FILNAVN_HEADER]: encodeURIComponent('bilde.docx'), 'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' },
    });
    feil(png, 415, 'UNSUPPORTED_FORMAT');

    for (const contentType of ['application/json', 'text/plain', 'image/png']) {
      const res = await postBytes(port, '/api/analyze', lagDocx(), {
        headers: { 'Content-Type': contentType, [FILNAVN_HEADER]: encodeURIComponent('bilde.png') },
      });
      expect(res.status, `${contentType}: ${res.body}`).toBe(200);
    }
    const utenType = await postBytes(port, '/api/analyze', lagDocx());
    expect(utenType.status).toBe(200);
  });

  it('gir UNSUPPORTED_FORMAT for ukjent eller ødelagt Content-Encoding', async () => {
    feil(await postBytes(port, '/api/analyze', lagDocx(), { headers: { 'Content-Encoding': 'x-ukjent' } }), 415, 'UNSUPPORTED_FORMAT');
    feil(await postBytes(port, '/api/analyze', lagDocx(), { headers: { 'Content-Encoding': 'gzip' } }), 415, 'UNSUPPORTED_FORMAT');
  });

  it('gir UNSUPPORTED_FORMAT for en tom kropp', async () => {
    feil(await postBytes(port, '/api/analyze', new Uint8Array(0)), 415, 'UNSUPPORTED_FORMAT');
  });

  it('godtar 10 485 760 byte og avviser 10 485 761 med FILE_TOO_LARGE uavhengig av innhold', async () => {
    const pa = new Uint8Array(MAX_FILE_BYTES);
    pa.set(PNG);
    feil(await postBytes(port, '/api/analyze', pa), 415, 'UNSUPPORTED_FORMAT');

    const over = new Uint8Array(MAX_FILE_BYTES + 1);
    over.set(lagDocx());
    feil(await postBytes(port, '/api/analyze', over), 413, 'FILE_TOO_LARGE');
    feil(await postBytes(port, '/api/analyze', over, { chunked: true }), 413, 'FILE_TOO_LARGE');
    // The server keeps running and takes a new analysis (NFR-2; review of PR #10, P6).
    expect((await postBytes(port, '/api/analyze', lagDocx())).status).toBe(200);
  });

  it('gir DOCUMENT_UNREADABLE for en avkortet .docx, og serveren tar imot en ny analyse etterpå (NFR-2)', async () => {
    const docx = lagDocx();
    feil(await postBytes(port, '/api/analyze', docx.subarray(0, Math.floor(docx.length / 2))), 422, 'DOCUMENT_UNREADABLE');
    expect((await postBytes(port, '/api/analyze', lagDocx())).status).toBe(200);
  });

  it('gir NO_TEXT for en skannet PDF', async () => {
    feil(await postBytes(port, '/api/analyze', lagSkannetPdf()), 422, 'NO_TEXT');
  });

  it('godtar 100 000 tegn renset tekst og gir TEXT_TOO_LONG for 100 001 tegn', async () => {
    // mammoth adds line breaks after each paragraph; they count, so measure them first.
    const tillegg = tellTegn(rensTekst(await createTextExtractor().trekkUt(lagDocx(['a']), 'docx'))) - 1;
    const lengde = MAX_TEXT_CHARS - tillegg;
    // 100 000 code points pass the limit and reach the demo adapter, which does not know the text.
    feil(await postBytes(port, '/api/analyze', lagDocx(['a'.repeat(lengde)])), 422, 'DEMO_UNKNOWN_DOCUMENT');
    feil(await postBytes(port, '/api/analyze', lagDocx(['a'.repeat(lengde + 1)])), 413, 'TEXT_TOO_LONG');
  });

  it('svarer bare på POST', async () => {
    const res = await rawRequest(port, { path: '/api/analyze' });
    expect(res.status).toBe(404);
  });
});

describe('POST /api/analyze: sperre og feil fra leverandøren', () => {
  let server: Server | undefined;

  afterEach(async () => {
    if (server) await closeServer(server);
    server = undefined;
    vi.restoreAllMocks();
  });

  it('gir ANALYSIS_BUSY til et nytt kall mens analysen pågår, og det første fullføres uendret', async () => {
    let slipp!: () => void;
    const startet = vi.fn();
    const leverandor: AnalysisProvider = {
      analyser: async () => {
        startet();
        await new Promise<void>((resolve) => (slipp = resolve));
        return kontrollsvar;
      },
    };
    const startetServer = await start(leverandor, true);
    server = startetServer.server;
    const { port } = startetServer;
    const forTilstand = await dataTilstand();

    const forste = postBytes(port, '/api/analyze', lagDocx());
    await vi.waitFor(() => expect(startet).toHaveBeenCalled());

    feil(await postBytes(port, '/api/analyze', lagDocx()), 409, 'ANALYSIS_BUSY');
    // The lock is checked before the body is read, so even a file that is too large gets ANALYSIS_BUSY.
    feil(await postBytes(port, '/api/analyze', new Uint8Array(MAX_FILE_BYTES + 1)), 409, 'ANALYSIS_BUSY');

    slipp();
    const res = await forste;
    expect(res.status, res.body).toBe(200);
    expect(AnalyzeResponse.parse(JSON.parse(res.body)).forslag[0]?.tittel.verdi).toBe('Skyteøvelse på Rena');
    expect(startet).toHaveBeenCalledTimes(1);

    // The lock is released: a new analysis runs.
    const neste = postBytes(port, '/api/analyze', lagDocx());
    await vi.waitFor(() => expect(startet).toHaveBeenCalledTimes(2));
    slipp();
    expect((await neste).status).toBe(200);
    expect(await dataTilstand()).toBe(forTilstand);
  });

  it('gir ANALYSIS_FAILED for et svar med ugyldig struktur, uten dokumentinnhold i loggen', async () => {
    spionerPaLogg();
    const startetServer = await start({ analyser: async () => [{ tittel: 'Skyteøvelse på Rena' }] }, false);
    server = startetServer.server;
    const forTilstand = await dataTilstand();
    feil(await postBytes(startetServer.port, '/api/analyze', lagDocx()), 502, 'ANALYSIS_FAILED');
    expect(await dataTilstand()).toBe(forTilstand);
    for (const bit of HEMMELIGE_BITER) expect(loggtekst()).not.toContain(bit);
  });

  it('gir demoMode: false i et vellykket svar i vanlig modus (AD-10; review of PR #10, P3)', async () => {
    const startetServer = await start({ analyser: async () => kontrollsvar }, false);
    server = startetServer.server;
    const res = await postBytes(startetServer.port, '/api/analyze', lagDocx());
    expect(res.status, res.body).toBe(200);
    const svar = AnalyzeResponse.parse(JSON.parse(res.body));
    expect(svar.demoMode).toBe(false);
    expect(svar.forslag).toHaveLength(1);
  });

  it('gir INTERNAL_ERROR når demo-manifestet mangler, uten dokumentinnhold eller sti i loggen', async () => {
    spionerPaLogg();
    const startetServer = await start(createDemoAnalysisProvider({ demoDir: path.join(mappe, 'finnes-ikke') }), true);
    server = startetServer.server;
    const forTilstand = await dataTilstand();
    feil(await postBytes(startetServer.port, '/api/analyze', lagDocx()), 500, 'INTERNAL_ERROR');
    expect(await dataTilstand()).toBe(forTilstand);
    const tekst = loggtekst();
    for (const bit of HEMMELIGE_BITER) expect(tekst).not.toContain(bit);
    expect(tekst).not.toContain(mappe);
  });
});

describe('POST /api/analyze i vanlig modus uten modell', () => {
  let server: Server;
  let port: number;

  beforeAll(async () => {
    ({ server, port } = await start(createModelNotConfiguredProvider(), false));
  });

  afterAll(async () => {
    await closeServer(server);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('gir MODEL_NOT_CONFIGURED for gyldig tekst, uten nettverkskall og uten å gå over til demo-modus', async () => {
    const fetchSpion = vi.fn();
    vi.stubGlobal('fetch', fetchSpion);
    spionerPaLogg();
    const forTilstand = await dataTilstand();

    feil(await postBytes(port, '/api/analyze', lagDocx()), 503, 'MODEL_NOT_CONFIGURED');
    expect(fetchSpion).not.toHaveBeenCalled();
    expect(JSON.parse((await rawRequest(port, { path: '/api/status' })).body)).toEqual({ demoMode: false });
    expect(await dataTilstand()).toBe(forTilstand);
    for (const bit of HEMMELIGE_BITER) expect(loggtekst()).not.toContain(bit);
  });

  it('avviser ugyldige dokumenter med sine egne koder før leverandøren', async () => {
    feil(await postBytes(port, '/api/analyze', PNG), 415, 'UNSUPPORTED_FORMAT');
    feil(await postBytes(port, '/api/analyze', lagSkannetPdf()), 422, 'NO_TEXT');
  });
});
