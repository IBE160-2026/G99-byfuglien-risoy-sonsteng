/**
 * The whole core flow through the real HTTP API, in demo mode with the real
 * text extractor and a plan file on disk: analyse a test document, complete a
 * review with the chosen suggestions, edit, delete and restart (C-5 without the
 * client). No key, network or real plan file (NFR-10).
 *
 * The answers of POST /api/analyze are also kept as fixtures in
 * tests/fixtures/analyze/, so the client of the upload and review stories can be
 * built and tested against them. Regenerate with OPPDATER_FIXTURES=1.
 */
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import type { Server } from 'node:http';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createDemoAnalysisProvider } from '../../server/adapters/demo/index';
import { createJsonPlanStore } from '../../server/adapters/json-store';
import { createModelNotConfiguredProvider } from '../../server/adapters/model-not-configured';
import { createTextExtractor } from '../../server/adapters/tekstuttrekk/index';
import { createApp } from '../../server/http/app';
import {
  AktiviteterSvar,
  AnalyzeResponse,
  CommitResponse,
  FeilSvar,
  FILNAVN_HEADER,
  type Aktivitetsforslag,
  type AktivitetInput,
} from '../../shared/api';
import { closeServer, startTestServer } from './helpers';

const ROT = path.resolve(import.meta.dirname, '../..');
const FIXTURES = path.join(ROT, 'tests/fixtures/analyze');

const DOKUMENTER = {
  'test-01': 'TEST-01_EXREG_FROSTLYS_FIKTIV.docx',
  'test-02': 'TEST-02_OPORD_VINTERBRO_27_FIKTIV.pdf',
  'test-03': 'TEST-03_OPO_Vinterutdanning_U49_2027_FIKTIV.docx',
  'test-04': 'TEST-04_ADM_Materiellkontroll_mai_2027_FIKTIV.pdf',
  'teknisk-02': 'TEKNISK-02_Orientering_uten_aktiviteter_FIKTIV.docx',
} as const;

let mappe: string;
let planfil: string;
let server: Server | undefined;
let url: string;

/** Starts the app as main.ts wires it. A second call is a restart on the same plan file. */
async function start(demoMode = true): Promise<void> {
  if (server) await closeServer(server);
  const app = createApp({
    demoMode,
    planStore: createJsonPlanStore({ filsti: planfil }),
    clientDistDir: path.join(mappe, 'ingen-klient'),
    analyse: {
      textExtractor: createTextExtractor(),
      analysisProvider: demoMode
        ? createDemoAnalysisProvider({ demoDir: path.join(ROT, 'testdata/demo') })
        : createModelNotConfiguredProvider(),
    },
  });
  const startet = await startTestServer(app);
  server = startet.server;
  url = `http://127.0.0.1:${startet.port}/api`;
}

beforeEach(async () => {
  mappe = await mkdtemp(path.join(tmpdir(), 'sambandet-reise-'));
  planfil = path.join(mappe, 'plan.json');
  await start();
});

afterEach(async () => {
  if (server) await closeServer(server);
  server = undefined;
  await rm(mappe, { recursive: true, force: true });
});

const lastOpp = (innhold: Uint8Array<ArrayBuffer>, filnavn: string) =>
  fetch(`${url}/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/octet-stream', [FILNAVN_HEADER]: encodeURIComponent(filnavn) },
    body: innhold,
  });

const analyser = async (filnavn: string) =>
  lastOpp(new Uint8Array(await readFile(path.join(ROT, 'testdata', filnavn))), filnavn);

const send = (metode: string, sti: string, kropp?: unknown) =>
  fetch(`${url}${sti}`, {
    method: metode,
    ...(kropp === undefined ? {} : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(kropp) }),
  });

const plan = async () => AktiviteterSvar.parse(await (await send('GET', '/activities')).json()).aktiviteter;
const feilkode = async (svar: Response) => FeilSvar.parse(await svar.json()).code;
const planfilTekst = () => readFile(planfil, 'utf8').catch(() => null);

/** A suggestion the user can approve without editing (FR-17: nothing missing or invalid). */
const kanGodkjennes = (f: Aktivitetsforslag) =>
  [f.tittel, f.ansvarsomrade, f.startdato, f.sluttdato, f.kategori, f.merknader].every(
    (felt) => felt.status === 'ok' || felt.status === 'usikker',
  );

const tilInput = (f: Aktivitetsforslag): AktivitetInput => ({
  tittel: f.tittel.verdi,
  ansvarsomrade: f.ansvarsomrade.verdi,
  startdato: f.startdato.verdi,
  sluttdato: f.sluttdato.verdi,
  kategori: f.kategori.verdi,
  merknader: f.merknader.verdi,
});

async function forslagFra(filnavn: string): Promise<Aktivitetsforslag[]> {
  const svar = await analyser(filnavn);
  expect(svar.status).toBe(200);
  return AnalyzeResponse.parse(await svar.json()).forslag;
}

describe('kjerneflyten gjennom API-et', () => {
  it.each(Object.entries(DOKUMENTER))('%s: analysesvaret er likt fixturen og lagrer ingenting', async (navn, filnavn) => {
    const svar = await analyser(filnavn);
    expect(svar.status).toBe(200);
    const kropp = AnalyzeResponse.parse(await svar.json());
    expect(kropp.demoMode).toBe(true);
    const fixture = path.join(FIXTURES, `${navn}.json`);
    if (process.env.OPPDATER_FIXTURES) {
      await mkdir(FIXTURES, { recursive: true });
      await writeFile(fixture, `${JSON.stringify(kropp, null, 2)}\n`);
    }
    expect(kropp).toEqual(JSON.parse(await readFile(fixture, 'utf8')));
    expect(await planfilTekst()).toBeNull();
  });

  it('analyse → fullføring → rediger → slett, og planen overlever omstart', async () => {
    const valgte = (await forslagFra(DOKUMENTER['test-01'])).filter(kanGodkjennes).slice(0, 3);
    expect(valgte).toHaveLength(3);

    const fullfort = await send('POST', '/review/commit', { aktiviteter: valgte.map(tilInput) });
    expect(fullfort.status).toBe(200);
    const nye = CommitResponse.parse(await fullfort.json()).aktiviteter;
    expect(nye.map((a) => a.tittel)).toEqual(valgte.map((f) => f.tittel.verdi));

    await start();
    expect(await plan()).toEqual(nye);

    const [forste, andre, tredje] = nye;
    const { id, ...felter } = forste!;
    const endret = await send('PUT', `/activities/${id}`, { ...felter, tittel: 'FIKTIV endret tittel' });
    expect(endret.status).toBe(200);
    expect((await send('DELETE', `/activities/${andre!.id}`)).status).toBe(204);

    await start();
    expect(await plan()).toEqual([{ ...forste, tittel: 'FIKTIV endret tittel' }, tredje]);
  });

  it('én ugyldig aktivitet i fullføringen lagrer ingen av dem (FR-26)', async () => {
    const [gyldig] = (await forslagFra(DOKUMENTER['test-01'])).filter(kanGodkjennes).map(tilInput);
    const svar = await send('POST', '/review/commit', { aktiviteter: [gyldig, { ...gyldig, tittel: '' }] });
    expect(svar.status).toBe(400);
    expect(await feilkode(svar)).toBe('VALIDATION_FAILED');
    expect(await plan()).toEqual([]);
  });

  it.each([
    ['skannet PDF', 'TEKNISK-01_Skannet_oppslag_FIKTIV.pdf', 422, 'NO_TEXT'],
  ])('%s avvises og planen er uendret', async (_navn, filnavn, status, kode) => {
    const svar = await analyser(filnavn);
    expect(svar.status).toBe(status);
    expect(await feilkode(svar)).toBe(kode);
    expect(await planfilTekst()).toBeNull();
  });

  it('en fil som verken er .docx eller PDF avvises', async () => {
    const svar = await lastOpp(new TextEncoder().encode('FIKTIV ren tekst'), 'notat.docx');
    expect(svar.status).toBe(415);
    expect(await feilkode(svar)).toBe('UNSUPPORTED_FORMAT');
  });

  it('vanlig modus uten modell gir MODEL_NOT_CONFIGURED og går ikke over til demo (FR-20)', async () => {
    await start(false);
    const svar = await analyser(DOKUMENTER['test-01']);
    expect(svar.status).toBe(503);
    expect(await feilkode(svar)).toBe('MODEL_NOT_CONFIGURED');
    expect(await planfilTekst()).toBeNull();
  });

  it('en skadet planfil gir STORE_CORRUPT ved fullføring og blir ikke overskrevet', async () => {
    await writeFile(planfil, 'ikke json');
    const [gyldig] = (await forslagFra(DOKUMENTER['test-01'])).filter(kanGodkjennes).map(tilInput);
    const svar = await send('POST', '/review/commit', { aktiviteter: [gyldig] });
    expect(svar.status).toBe(500);
    expect(await feilkode(svar)).toBe('STORE_CORRUPT');
    expect(await planfilTekst()).toBe('ikke json');
  });
});
