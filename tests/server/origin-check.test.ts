/**
 * Presisering av AD-1 (2026-12-02, review of PR #10, D1): /api rejects (403,
 * as { code, message } after AD-17, like the Host check) requests whose Origin header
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
import { FeilSvar } from '../../shared/api';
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
    expect(res.headers['content-type']).toMatch(/application\/json/);
    expect(FeilSvar.parse(JSON.parse(res.body))).toEqual({
      code: 'VALIDATION_FAILED',
      // Godkjent ordlyd 5 (Sebastian Byfuglien 2026-12-06).
      message:
        'Forespørselen ble avvist fordi den ikke kom fra appens egen side. Åpne appen direkte i nettleseren på adressen terminalen viser, og prøv igjen. Planen er uendret.',
    });
    expect(leverandor.analyser).not.toHaveBeenCalled();
  });

  it('gjelder alle /api-ruter, også aktivitetene', async () => {
    const res = await postBytes(port, '/api/activities', new TextEncoder().encode('{}'), {
      headers: { 'Content-Type': 'text/plain', Origin: 'https://evil.example' },
    });
    expect(res.status).toBe(403);
  });
});

describe('Vite-proxyen i npm run dev skriver bare om utviklingsserverens egen Origin', () => {
  const MAL = 'http://127.0.0.1:3000';

  beforeAll(() => {
    vi.stubEnv('PORT', '3000');
  });

  afterAll(() => {
    vi.unstubAllEnvs();
  });

  function proxyReqHandler() {
    const config = typeof viteConfig === 'function' ? viteConfig({ command: 'serve', mode: 'test' }) : viteConfig;
    const api = (config as { server: { proxy: Record<string, { target: string; configure: (p: EventEmitter) => void }> } })
      .server.proxy['/api']!;
    const proxy = new EventEmitter();
    api.configure(proxy);
    /** What the proxy sends on, given the Origin the browser sent to port 5173. */
    return (origin?: string) => {
      const headers = new Map<string, string>(origin === undefined ? [] : [['origin', origin]]);
      const proxyReq = {
        getHeader: (navn: string) => headers.get(navn.toLowerCase()),
        setHeader: (navn: string, verdi: string) => headers.set(navn.toLowerCase(), verdi),
      };
      proxy.emit('proxyReq', proxyReq, { headers: origin === undefined ? {} : { origin } });
      return headers.get('origin');
    };
  }

  it.each(['http://127.0.0.1:5173', 'http://localhost:5173'])('skriver om %s til serverens adresse', (origin) => {
    expect(proxyReqHandler()(origin)).toBe(MAL);
  });

  it.each([
    'https://evil.example',
    'null',
    'http://evil.localhost:8999',
    'http://127.0.0.1:5174',
    'https://127.0.0.1:5173',
    'http://127.0.0.1:5173.evil.example',
  ])('sender %s uendret videre, så serveren avviser den', (origin) => {
    expect(proxyReqHandler()(origin)).toBe(origin);
  });

  it('legger ikke til Origin når nettleseren ikke sendte den', () => {
    expect(proxyReqHandler()()).toBeUndefined();
  });
});
