/**
 * Presisering av AD-1 (2026-12-02, review of PR #10, D1): /api rejects (403,
 * the same plain-text answer as the Host check) requests whose Origin header
 * is not this server's own address. A simple POST (text/plain) from a foreign
 * web page needs no preflight and passes the Host check, so without this a
 * foreign page could start analyses. Requests without Origin (curl, tests,
 * same-origin GET) are accepted.
 */
import type { Server } from 'node:http';
import { EventEmitter } from 'node:events';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import type { AnalysisProvider } from '../../server/core/ports';
import { createTextExtractor } from '../../server/adapters/tekstuttrekk/index';
import { createApp } from '../../server/http/app';
import viteConfig from '../../vite.config';
import { closeServer, memoryPlanStore, postBytes, startTestServer } from './helpers';
import { lagDocx } from './kontrolldokumenter';

const leverandor = { analyser: vi.fn<AnalysisProvider['analyser']>(async () => []) };
let server: Server;
let port: number;

beforeAll(async () => {
  ({ server, port } = await startTestServer(
    createApp({
      demoMode: false,
      planStore: memoryPlanStore(),
      analyse: { textExtractor: createTextExtractor(), analysisProvider: leverandor },
    }),
  ));
});

afterAll(async () => {
  await closeServer(server);
});

function analyser(origin?: string) {
  const headers: Record<string, string> = { 'Content-Type': 'text/plain' };
  if (origin !== undefined) headers.Origin = origin;
  return postBytes(port, '/api/analyze', lagDocx(), { headers });
}

describe('Origin-sjekk for /api (AD-1)', () => {
  it.each([
    ['127.0.0.1', (p: number) => `http://127.0.0.1:${p}`],
    ['localhost', (p: number) => `http://localhost:${p}`],
  ])('godtar egen adresse via %s', async (_navn, lagOrigin) => {
    leverandor.analyser.mockClear();
    const res = await analyser(lagOrigin(port));
    expect(res.status, res.body).toBe(200);
    expect(leverandor.analyser).toHaveBeenCalledTimes(1);
  });

  it('godtar kall uten Origin', async () => {
    leverandor.analyser.mockClear();
    const res = await analyser();
    expect(res.status, res.body).toBe(200);
    expect(leverandor.analyser).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['en fremmed nettside', () => 'https://evil.example'],
    ['Origin: null (sandkasse eller file://)', () => 'null'],
    ['egen vert på feil port', (p: number) => `http://127.0.0.1:${p + 1}`],
    ['https på egen adresse', (p: number) => `https://127.0.0.1:${p}`],
    ['Vite-utviklingsserveren uten omskriving', () => 'http://127.0.0.1:5173'],
  ])('avviser %s med 403 før analysen starter', async (_navn, lagOrigin) => {
    leverandor.analyser.mockClear();
    const res = await analyser(lagOrigin(port));
    expect(res.status).toBe(403);
    expect(res.body).toBe('Forbudt: ukjent opphav.');
    expect(leverandor.analyser).not.toHaveBeenCalled();
  });

  it('gjelder alle /api-ruter, også aktivitetene', async () => {
    const res = await postBytes(port, '/api/activities', new TextEncoder().encode('{}'), {
      headers: { 'Content-Type': 'text/plain', Origin: 'https://evil.example' },
    });
    expect(res.status).toBe(403);
  });
});

describe('Vite-proxyen i npm run dev skriver om Origin til serverens adresse', () => {
  function proxyReqHandler() {
    const config = typeof viteConfig === 'function' ? viteConfig({ command: 'serve', mode: 'test' }) : viteConfig;
    const api = (config as { server: { proxy: Record<string, { target: string; configure: (p: EventEmitter) => void }> } })
      .server.proxy['/api']!;
    const proxy = new EventEmitter();
    api.configure(proxy);
    return { target: api.target, emit: (req: unknown) => proxy.emit('proxyReq', req) };
  }

  function falskReq(origin?: string) {
    const headers = new Map<string, string>(origin === undefined ? [] : [['origin', origin]]);
    return {
      headers,
      getHeader: (navn: string) => headers.get(navn.toLowerCase()),
      setHeader: (navn: string, verdi: string) => headers.set(navn.toLowerCase(), verdi),
    };
  }

  it('erstatter Origin fra utviklingsserveren med målet for proxyen', () => {
    const { target, emit } = proxyReqHandler();
    const req = falskReq('http://127.0.0.1:5173');
    emit(req);
    expect(req.headers.get('origin')).toBe(target);
  });

  it('legger ikke til Origin når nettleseren ikke sendte den', () => {
    const { emit } = proxyReqHandler();
    const req = falskReq();
    emit(req);
    expect(req.headers.has('origin')).toBe(false);
  });
});
