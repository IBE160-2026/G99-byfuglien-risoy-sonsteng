import { spawn, type ChildProcess } from 'node:child_process';
import { createServer, type Server } from 'node:net';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { describeListenError } from '../../server/http/listen';
import { lagDocx } from './kontrolldokumenter';

const repoRoot = path.resolve(import.meta.dirname, '../..');

/** Starts server/main.ts as a child process, like `npm start` but without .env. */
function startMain(args: string[], env: Record<string, string>): ChildProcess {
  const childEnv: NodeJS.ProcessEnv = { ...process.env, ...env };
  delete childEnv.DEMO_MODE;
  Object.assign(childEnv, env);
  return spawn(process.execPath, ['--import', 'tsx', 'server/main.ts', ...args], {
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

const children: ChildProcess[] = [];
const blockers: Server[] = [];

afterEach(async () => {
  for (const child of children.splice(0)) {
    if (child.exitCode === null) child.kill();
  }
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
    const child = startMain([], { PORT: '0', ANTHROPIC_API_KEY: '', DEMO_MODE: 'false' });
    children.push(child);
    const output = collect(child);
    const text = await waitForOutput(output.stdout, /Modus:/, child);

    expect(text).toContain('vanlig modus');
    expect(text).not.toContain('DEMO-MODUS');

    // Story 3.3a: main.ts wires the provider that gives MODEL_NOT_CONFIGURED, never the demo adapter.
    const port = Number(/127\.0\.0\.1:(\d+)/.exec(text)?.[1]);
    const analyse = await fetch(`http://127.0.0.1:${port}/api/analyze`, { method: 'POST', body: Buffer.from(lagDocx()) });
    expect(analyse.status).toBe(503);
    expect(((await analyse.json()) as { code: string }).code).toBe('MODEL_NOT_CONFIGURED');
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
