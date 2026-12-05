/**
 * Story 3.3a (FR-16, C-7, NFR-2): no analysis writes anything to disk, whatever
 * the outcome. The write functions of node:fs and node:fs/promises are wrapped
 * in spies for the server code. mammoth and unpdf are loaded by Node outside
 * Vitest's module graph, so their own file use is not covered here; they get
 * only buffers (Story 3.1), and the HTTP test checks the data folder as well.
 */
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import type { Server } from 'node:http';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { createDemoAnalysisProvider, demoHash } from '../../server/adapters/demo/index';
import { createModelNotConfiguredProvider } from '../../server/adapters/model-not-configured';
import { createTextExtractor } from '../../server/adapters/tekstuttrekk/index';
import type { AnalysisProvider } from '../../server/core/ports';
import { createApp } from '../../server/http/app';
import { MAX_FILE_BYTES, MAX_TEXT_CHARS } from '../../shared/grenser';
import { closeServer, memoryPlanStore, postBytes, startTestServer } from './helpers';
import { KONTROLLTEKST, lagDocx, lagSkannetPdf } from './kontrolldokumenter';

const { skrivinger, pakkInn } = vi.hoisted(() => {
  const SKRIVEFUNKSJONER = [
    'writeFile',
    'appendFile',
    'createWriteStream',
    'mkdtemp',
    'mkdir',
    'open',
    'copyFile',
    'rename',
    'writeFileSync',
    'appendFileSync',
    'mkdtempSync',
    'mkdirSync',
    'openSync',
    // Added after the review of PR #10 (P5).
    'renameSync',
    'copyFileSync',
    'write',
    'writeSync',
    'writev',
    'writevSync',
    'truncate',
    'truncateSync',
    'ftruncate',
    'ftruncateSync',
    'cp',
    'cpSync',
    'symlink',
    'symlinkSync',
    'link',
    'linkSync',
  ] as const;
  const skrivinger = { aktiv: false, kall: [] as string[] };

  function pakkInn<T extends Record<string, unknown>>(modul: T, navn: string): T {
    const kopi: Record<string, unknown> = { ...modul };
    for (const funksjon of SKRIVEFUNKSJONER) {
      const original = modul[funksjon];
      if (typeof original !== 'function') continue;
      kopi[funksjon] = (...args: unknown[]) => {
        if (skrivinger.aktiv) skrivinger.kall.push(`${navn}.${funksjon}`);
        return (original as (...a: unknown[]) => unknown)(...args);
      };
    }
    return kopi as T;
  }

  return { skrivinger, pakkInn };
});

vi.mock('node:fs/promises', async (importOriginal) => {
  const original = await importOriginal<Record<string, unknown>>();
  const innpakket = pakkInn(original, 'fs/promises');
  return { ...innpakket, default: innpakket };
});

vi.mock('node:fs', async (importOriginal) => {
  const original = await importOriginal<Record<string, unknown>>();
  const innpakket = pakkInn(original, 'fs');
  // fs.promises reached through node:fs (review of PR #10, P5).
  innpakket.promises = pakkInn(original.promises as Record<string, unknown>, 'fs.promises');
  return { ...innpakket, default: innpakket };
});

let mappe: string;
let demoServer: Server;
let demoPort: number;

beforeAll(async () => {
  mappe = await mkdtemp(path.join(tmpdir(), 'sambandet-skriving-'));
  await writeFile(
    path.join(mappe, 'kontroll.json'),
    JSON.stringify([
      {
        tittel: { verdi: 'Skyteøvelse på Rena', status: 'ok' },
        ansvarsomrade: { verdi: '2. tropp', status: 'ok' },
        startdato: { verdi: '2026-04-14', status: 'ok' },
        sluttdato: { verdi: '2026-04-16', status: 'ok' },
        kategori: { verdi: 'Ø', status: 'ok' },
        kildeutdrag: ['Skyteøvelse på Rena'],
      },
    ]),
  );
  await writeFile(
    path.join(mappe, 'manifest.json'),
    JSON.stringify({
      dokumenter: [{ dokument: 'K_FIKTIV.docx', sha256: demoHash(KONTROLLTEKST.join('\n')), svar: 'kontroll.json' }],
    }),
  );
  ({ server: demoServer, port: demoPort } = await startTestServer(
    createApp({
      demoMode: true,
      planStore: memoryPlanStore(),
      analyse: { textExtractor: createTextExtractor(), analysisProvider: createDemoAnalysisProvider({ demoDir: mappe }) },
    }),
  ));
});

afterAll(async () => {
  await closeServer(demoServer);
  await rm(mappe, { recursive: true, force: true });
});

async function utenSkriving(handling: () => Promise<unknown>): Promise<void> {
  skrivinger.kall = [];
  skrivinger.aktiv = true;
  try {
    await handling();
  } finally {
    skrivinger.aktiv = false;
  }
  expect(skrivinger.kall).toEqual([]);
}

describe('analysen skriver aldri til disk (FR-16, C-7)', () => {
  it('spionen fanger skrivinger (kontroll av testen selv)', async () => {
    skrivinger.kall = [];
    skrivinger.aktiv = true;
    await writeFile(path.join(mappe, 'kontroll.txt'), 'x');
    skrivinger.aktiv = false;
    expect(skrivinger.kall).toEqual(['fs/promises.writeFile']);
  });

  it('spionen fanger også fs.promises via node:fs og synkrone kall som renameSync (kontroll av testen selv)', async () => {
    const fs = await import('node:fs');
    const fil = path.join(mappe, 'kontroll2.txt');
    skrivinger.kall = [];
    skrivinger.aktiv = true;
    await fs.promises.writeFile(fil, 'x');
    fs.renameSync(fil, `${fil}.ny`);
    skrivinger.aktiv = false;
    expect(skrivinger.kall).toEqual(['fs.promises.writeFile', 'fs.renameSync']);
  });

  it.each([
    ['vellykket demo-analyse', 200, () => lagDocx()],
    ['ukjent demo-dokument', 422, () => lagDocx(['FIKTIVT DOKUMENT – ukjent'])],
    ['for stor fil', 413, () => new Uint8Array(MAX_FILE_BYTES + 1)],
    ['ukjent format', 415, () => new Uint8Array([0x89, 0x50, 0x4e, 0x47])],
    ['skadet .docx', 422, () => lagDocx().subarray(0, 200)],
    ['skannet PDF', 422, () => lagSkannetPdf()],
    ['for lang tekst', 413, () => lagDocx(['a'.repeat(MAX_TEXT_CHARS + 1)])],
  ])('%s', async (_navn, status, lagBytes) => {
    await utenSkriving(async () => {
      const res = await postBytes(demoPort, '/api/analyze', lagBytes());
      expect(res.status).toBe(status);
    });
  });

  it.each([
    ['MODEL_NOT_CONFIGURED', 503, createModelNotConfiguredProvider()],
    ['ANALYSIS_FAILED', 502, { analyser: async () => 'ugyldig' } satisfies AnalysisProvider],
  ])('%s i vanlig modus', async (_navn, status, analysisProvider) => {
    const { server, port } = await startTestServer(
      createApp({ demoMode: false, planStore: memoryPlanStore(), analyse: { textExtractor: createTextExtractor(), analysisProvider } }),
    );
    try {
      await utenSkriving(async () => {
        expect((await postBytes(port, '/api/analyze', lagDocx())).status).toBe(status);
      });
    } finally {
      await closeServer(server);
    }
  });
});
