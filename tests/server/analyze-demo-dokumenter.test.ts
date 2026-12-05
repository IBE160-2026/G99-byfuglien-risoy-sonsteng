/**
 * Story 3.3a: the demo flow over HTTP with the real test documents and demo
 * answers (FR-18, FR-19, FR-30). Reads only testdata/ and testdata/demo/.
 */
import { readFileSync } from 'node:fs';
import type { Server } from 'node:http';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createDemoAnalysisProvider, DemoManifest } from '../../server/adapters/demo/index';
import { createTextExtractor } from '../../server/adapters/tekstuttrekk/index';
import { createApp } from '../../server/http/app';
import { AnalyzeResponse, FeilSvar } from '../../shared/api';
import { RaattSvar } from '../../shared/raaskjema';
import { closeServer, memoryPlanStore, postBytes, startTestServer } from './helpers';

const testdataDir = path.resolve(import.meta.dirname, '../../testdata');
const demoDir = path.join(testdataDir, 'demo');
const manifest = DemoManifest.parse(JSON.parse(readFileSync(path.join(demoDir, 'manifest.json'), 'utf8')));
const les = (navn: string) => new Uint8Array(readFileSync(path.join(testdataDir, navn)));

let server: Server;
let port: number;

beforeAll(async () => {
  ({ server, port } = await startTestServer(
    createApp({
      demoMode: true,
      planStore: memoryPlanStore(),
      analyse: { textExtractor: createTextExtractor(), analysisProvider: createDemoAnalysisProvider({ demoDir }) },
    }),
  ));
});

afterAll(async () => {
  await closeServer(server);
});

describe('POST /api/analyze i demo-modus med de ekte testdokumentene', () => {
  it.each(manifest.dokumenter)('«$dokument» gir demo-svaret, likt ved hver analyse', async ({ dokument, svar }) => {
    const antall = RaattSvar.parse(JSON.parse(readFileSync(path.join(demoDir, svar), 'utf8'))).length;
    const forst = await postBytes(port, '/api/analyze', les(dokument));
    const andre = await postBytes(port, '/api/analyze', les(dokument));
    expect(forst.status, forst.body).toBe(200);
    expect(andre.body).toBe(forst.body);
    const resultat = AnalyzeResponse.parse(JSON.parse(forst.body));
    expect(resultat.demoMode).toBe(true);
    expect(resultat.forslag).toHaveLength(antall);
  });

  it('gir en vellykket tom liste for dokumentet uten aktiviteter (FR-19)', async () => {
    const res = await postBytes(port, '/api/analyze', les('TEKNISK-02_Orientering_uten_aktiviteter_FIKTIV.docx'));
    expect(JSON.parse(res.body)).toEqual({ demoMode: true, forslag: [] });
  });

  it('gir NO_TEXT for den skannede PDF-en', async () => {
    const res = await postBytes(port, '/api/analyze', les('TEKNISK-01_Skannet_oppslag_FIKTIV.pdf'));
    expect([res.status, FeilSvar.parse(JSON.parse(res.body)).code]).toEqual([422, 'NO_TEXT']);
  });
});
