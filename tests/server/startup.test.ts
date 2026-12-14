import { spawn, type ChildProcess } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { createServer, type Server } from 'node:net';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { describeListenError } from '../../server/http/listen';
import { lagDocx } from './kontrolldokumenter';

const repoRoot = path.resolve(import.meta.dirname, '../..');

/**
 * Starts server/main.ts as a child process, like `npm start` but without .env.
 * Inherited DEMO_MODE and ANTHROPIC_* are removed, so a developer's own key or
 * model can never make a test call the real API.
 */
function startMain(args: string[], env: Record<string, string>, nodeArgs: string[] = []): ChildProcess {
  const childEnv: NodeJS.ProcessEnv = { ...process.env };
  for (const key of Object.keys(childEnv)) {
    // Windows reads environment names case-insensitively, so compare in one case.
    const navn = key.toUpperCase();
    if (navn === 'DEMO_MODE' || navn.startsWith('ANTHROPIC_')) delete childEnv[key];
  }
  Object.assign(childEnv, env);
  return spawn(process.execPath, ['--import', 'tsx', ...nodeArgs, 'server/main.ts', ...args], {
    cwd: repoRoot,
    env: childEnv,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
}

function collect(child: ChildProcess): { stdout: () => string; stderr: () => string } {
  let out = '';
  let err = '';
  child.stdout?.on('data', (chunk: Buffer) => (out += chunk.toString('utf8')));
  child.stderr?.on('data', (chunk: Buffer) => (err += chunk.toString('utf8')));
  return { stdout: () => out, stderr: () => err };
}

function waitForExit(child: ChildProcess): Promise<number | null> {
  return new Promise((resolve) => child.once('exit', (code) => resolve(code)));
}

function waitForOutput(read: () => string, pattern: RegExp, child: ChildProcess): Promise<string> {
  return new Promise((resolve, reject) => {
    const timer = setInterval(() => {
      if (pattern.test(read())) {
        clearInterval(timer);
        resolve(read());
      }
    }, 50);
    child.once('exit', () => {
      clearInterval(timer);
      if (pattern.test(read())) resolve(read());
      else reject(new Error(`Prosessen avsluttet før utskriften kom:\n${read()}`));
    });
  });
}

const NOKKEL = 'fiktiv-nokkel-for-test';
const MODELL = 'fiktiv-modell';
/** A supported test document: demo mode has an answer for it, normal mode must never show that answer. */
const TESTDOKUMENT = new Uint8Array(readFileSync(path.join(repoRoot, 'testdata/TEST-01_EXREG_FROSTLYS_FIKTIV.docx')));

/** Starts main.ts and waits until the whole startup text is printed. */
async function startet(args: string[], env: Record<string, string>, nodeArgs: string[] = []) {
  const child = startMain(args, { PORT: '0', ...env }, nodeArgs);
  children.push(child);
  const output = collect(child);
  const text = await waitForOutput(output.stdout, /Trykk Ctrl\+C/, child);
  const port = Number(/127\.0\.0\.1:(\d+)/.exec(text)?.[1]);
  const analyser = async () => {
    const res = await fetch(`http://127.0.0.1:${port}/api/analyze`, { method: 'POST', body: TESTDOKUMENT });
    return { status: res.status, body: (await res.json()) as { code?: string; demoMode?: boolean; forslag?: unknown[] } };
  };
  return { text, port, output, analyser };
}

const children: ChildProcess[] = [];
const blockers: Server[] = [];
const mapper: string[] = [];

afterEach(async () => {
  for (const child of children.splice(0)) {
    if (child.exitCode === null) child.kill();
  }
  for (const mappe of mapper.splice(0)) rmSync(mappe, { recursive: true, force: true });
  for (const blocker of blockers.splice(0)) {
    await new Promise<void>((resolve) => blocker.close(() => resolve()));
  }
});

describe('server startup', () => {
  it('exits with a Norwegian message about PORT and no stack trace when the port is busy', async () => {
    const blocker = createServer();
    blockers.push(blocker);
    await new Promise<void>((resolve) => blocker.listen(0, '127.0.0.1', () => resolve()));
    const address = blocker.address();
    if (address === null || typeof address === 'string') throw new Error('mangler port');

    const child = startMain([], { PORT: String(address.port) });
    children.push(child);
    const output = collect(child);
    const code = await waitForExit(child);

    expect(code).toBe(1);
    expect(output.stderr()).toContain(`Porten ${address.port} er allerede i bruk`);
    expect(output.stderr()).toContain('PORT');
    expect(output.stderr()).not.toMatch(/\n\s+at\s/);
    expect(output.stderr()).not.toContain('EADDRINUSE:');
  }, 20_000);

  it('prints the address and demo mode when started with --demo, and /api/status agrees', async () => {
    const child = startMain(['--demo'], { PORT: '0' });
    children.push(child);
    const output = collect(child);
    const text = await waitForOutput(output.stdout, /Modus:/, child);

    expect(text).toMatch(/http:\/\/127\.0\.0\.1:\d+/);
    expect(text).toContain('DEMO-MODUS');
    const port = Number(/127\.0\.0\.1:(\d+)/.exec(text)?.[1]);
    const res = await fetch(`http://127.0.0.1:${port}/api/status`);
    expect(await res.json()).toEqual({ demoMode: true });

    // Story 3.3a: main.ts wires the demo adapter, which does not know this control text.
    const analyse = await fetch(`http://127.0.0.1:${port}/api/analyze`, { method: 'POST', body: Buffer.from(lagDocx()) });
    expect(analyse.status).toBe(422);
    expect(((await analyse.json()) as { code: string }).code).toBe('DEMO_UNKNOWN_DOCUMENT');
  }, 20_000);

  it('prints normal mode without flags and starts without an API key', async () => {
    const mappe = mkdtempSync(path.join(tmpdir(), 'sambandet-startup-'));
    mapper.push(mappe);
    const child = startMain([], { PORT: '0', ANTHROPIC_API_KEY: '', DEMO_MODE: 'false', DATA_FILE: path.join(mappe, 'plan.json') });
    children.push(child);
    const output = collect(child);
    const text = await waitForOutput(output.stdout, /Modus:/, child);

    expect(text).toContain('vanlig modus');
    expect(text).not.toContain('DEMO-MODUS');
    const hele = await waitForOutput(output.stdout, /Trykk Ctrl\+C/, child);
    expect(hele).toContain('API-nøkkel (ANTHROPIC_API_KEY) satt: nei');
    expect(hele).toContain('Modell (ANTHROPIC_MODEL) satt: nei');

    // Without a model main.ts wires the provider that gives MODEL_NOT_CONFIGURED, never the demo adapter.
    const port = Number(/127\.0\.0\.1:(\d+)/.exec(text)?.[1]);
    const analyse = await fetch(`http://127.0.0.1:${port}/api/analyze`, { method: 'POST', body: Buffer.from(lagDocx()) });
    expect(analyse.status).toBe(503);
    expect(((await analyse.json()) as { code: string }).code).toBe('MODEL_NOT_CONFIGURED');

    // Story 4.1: without key and model the status says normal mode and manual registration works.
    expect(await (await fetch(`http://127.0.0.1:${port}/api/status`)).json()).toEqual({ demoMode: false });
    const ny = await fetch(`http://127.0.0.1:${port}/api/activities`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        tittel: 'Manuell aktivitet',
        ansvarsomrade: 'Troppen',
        startdato: '2026-05-01',
        sluttdato: '2026-05-01',
        kategori: 'Ø',
        merknader: '',
      }),
    });
    expect(ny.status).toBe(201);
  }, 20_000);

  it('with a key but no model gives MODEL_NOT_CONFIGURED, and never prints the key', async () => {
    const app = await startet([], { ANTHROPIC_API_KEY: NOKKEL });
    expect(app.text).toContain('API-nøkkel (ANTHROPIC_API_KEY) satt: ja');
    expect(app.text).toContain('Modell (ANTHROPIC_MODEL) satt: nei');
    expect(await app.analyser()).toMatchObject({ status: 503, body: { code: 'MODEL_NOT_CONFIGURED' } });
    expect(app.output.stdout() + app.output.stderr()).not.toContain(NOKKEL);
  }, 20_000);

  it('with a model but no key gives ANALYSIS_FAILED for a supported test document, never demo suggestions', async () => {
    const app = await startet([], { ANTHROPIC_MODEL: MODELL });
    expect(app.text).toContain('API-nøkkel (ANTHROPIC_API_KEY) satt: nei');
    expect(app.text).toContain('Modell (ANTHROPIC_MODEL) satt: ja');
    const svar = await app.analyser();
    expect(svar).toMatchObject({ status: 502, body: { code: 'ANALYSIS_FAILED' } });
    expect(svar.body.forslag).toBeUndefined();
    await waitForOutput(app.output.stderr, /LeverandorFeil \(auth\)/, children.at(-1)!);
  }, 20_000);

  it('with a key and a model says yes to both without printing the values', async () => {
    // No analysis here: with both set it would call the real API.
    const app = await startet([], { ANTHROPIC_API_KEY: NOKKEL, ANTHROPIC_MODEL: MODELL });
    expect(app.text).toContain('API-nøkkel (ANTHROPIC_API_KEY) satt: ja');
    expect(app.text).toContain('Modell (ANTHROPIC_MODEL) satt: ja');
    expect(app.text).not.toContain(NOKKEL);
    expect(app.text).not.toContain(MODELL);
  }, 20_000);

  it('with a key and a model sends the configured key, model and template to Anthropic (fake fetch)', async () => {
    const app = await startet(
      [],
      { ANTHROPIC_API_KEY: NOKKEL, ANTHROPIC_MODEL: MODELL, ANTHROPIC_BASE_URL: 'https://annet.invalid' },
      ['--import', './tests/server/falsk-fetch.mjs'],
    );
    expect(await app.analyser()).toEqual({ status: 200, body: { demoMode: false, forslag: [] } });
    const logg = await waitForOutput(app.output.stderr, /FALSK-FETCH .*\n/, children.at(-1)!);
    const sendt = JSON.parse(/FALSK-FETCH (.*)\n/.exec(logg)![1]!) as Record<string, string>;
    expect(sendt).toMatchObject({ url: 'https://api.anthropic.com/v1/messages', nokkel: NOKKEL, modell: MODELL });
    expect(sendt.system).toContain('- F – Frister');
  }, 20_000);

  it('in demo mode with a key and a model uses the demo adapter and says nothing about them', async () => {
    const app = await startet(['--demo'], { ANTHROPIC_API_KEY: NOKKEL, ANTHROPIC_MODEL: MODELL }, [
      '--import',
      './tests/server/falsk-fetch.mjs',
    ]);
    const svar = await app.analyser();
    expect(svar).toMatchObject({ status: 200, body: { demoMode: true } });
    expect(svar.body.forslag?.length).toBeGreaterThan(0);
    expect(app.text).not.toContain('ANTHROPIC');
    // Nothing is sent to the language model in demo mode, also with a key and a model set.
    expect(app.output.stderr()).not.toContain('FALSK-FETCH');
  }, 20_000);

  it('exits with a Norwegian message for an invalid PORT', async () => {
    const child = startMain([], { PORT: 'abc' });
    children.push(child);
    const output = collect(child);
    expect(await waitForExit(child)).toBe(1);
    expect(output.stderr()).toContain('PORT har ugyldig verdi');
    expect(output.stderr()).not.toMatch(/\n\s+at\s/);
  }, 20_000);
});

describe('describeListenError', () => {
  it('explains EACCES and unknown errors in Norwegian', () => {
    expect(describeListenError({ code: 'EACCES' }, 80)).toContain('ikke tilgang til port 80');
    expect(describeListenError(new Error('x'), 3000)).toContain('kunne ikke starte på port 3000');
  });
});
