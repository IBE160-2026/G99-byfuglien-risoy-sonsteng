import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import type { Server } from 'node:http';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { FeilSvar, StatusSvar } from '../../shared/api';
import { MAX_JSON_BYTES } from '../../shared/grenser';
import { createApp } from '../../server/http/app';
import { closeServer, memoryPlanStore, rawRequest, startTestServer } from './helpers';

describe('app with the built client', () => {
  let server: Server;
  let port: number;
  let distDir: string;

  beforeAll(async () => {
    distDir = mkdtempSync(path.join(tmpdir(), 'sambandet-dist-'));
    writeFileSync(path.join(distDir, 'index.html'), '<!doctype html><html lang="nb"><title>klient</title></html>');
    writeFileSync(path.join(distDir, 'app.js'), 'console.log("klient");');
    ({ server, port } = await startTestServer(createApp({ demoMode: false, planStore: memoryPlanStore(), clientDistDir: distDir })));
  });

  afterAll(async () => {
    await closeServer(server);
    rmSync(distDir, { recursive: true, force: true });
  });

  describe('Host check (AD-1)', () => {
    it.each([
      ['127.0.0.1', (p: number) => `127.0.0.1:${p}`],
      ['localhost', (p: number) => `localhost:${p}`],
      ['LOCALHOST (case-insensitive)', (p: number) => `LOCALHOST:${p}`],
    ])('accepts Host %s:PORT', async (_name, makeHost) => {
      const res = await rawRequest(port, { path: '/api/status', host: makeHost(port) });
      expect(res.status).toBe(200);
    });

    it.each([
      ['a foreign host', (p: number) => `evil.example:${p}`],
      ['the wrong port', (p: number) => `127.0.0.1:${p + 1}`],
      ['no port', () => '127.0.0.1'],
      ['localhost on the wrong port', (p: number) => `localhost:${p + 1}`],
    ])('rejects %s with 403', async (_name, makeHost) => {
      const res = await rawRequest(port, { path: '/api/status', host: makeHost(port) });
      expect(res.status).toBe(403);
      const feil = FeilSvar.parse(JSON.parse(res.body));
      expect(feil.code).toBe('VALIDATION_FAILED');
      // Godkjent ordlyd 4 (Sebastian Byfuglien 2026-12-06).
      expect(feil.message).toBe(
        'Forespørselen ble avvist fordi appen er åpnet på en annen adresse. Åpne appen på adressen terminalen viser, og prøv igjen. Planen er uendret.',
      );
      expect(res.body).not.toContain('demoMode');
    });

    it('rejects a request without Host with 403', async () => {
      const res = await rawRequest(port, { path: '/api/status', host: null });
      expect(res.status).toBe(403);
    });

    it('rejects static files and the fallback for a foreign Host as well', async () => {
      const res = await rawRequest(port, { path: '/', host: `evil.example:${port}` });
      expect(res.status).toBe(403);
      expect(res.body).not.toContain('klient');
    });
  });

  it('GET /api/status returns demoMode false in normal mode', async () => {
    const res = await rawRequest(port, { path: '/api/status' });
    expect(res.status).toBe(200);
    expect(StatusSvar.parse(JSON.parse(res.body))).toEqual({ demoMode: false });
  });

  it('serves the built client on /', async () => {
    const res = await rawRequest(port, { path: '/' });
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/text\/html/);
    expect(res.body).toContain('<title>klient</title>');
  });

  it('serves static files from client/dist', async () => {
    const res = await rawRequest(port, { path: '/app.js' });
    expect(res.status).toBe(200);
    expect(res.body).toContain('console.log("klient")');
  });

  it('serves the client for any path outside /api (SPA fallback)', async () => {
    const res = await rawRequest(port, { path: '/noe/annet' });
    expect(res.status).toBe(200);
    expect(res.body).toContain('<title>klient</title>');
  });

  it('answers an unknown API path with 404 NOT_FOUND JSON, not the client', async () => {
    const res = await rawRequest(port, { path: '/api/finnes-ikke' });
    expect(res.status).toBe(404);
    expect(res.headers['content-type']).toMatch(/application\/json/);
    const body = FeilSvar.parse(JSON.parse(res.body));
    expect(body.code).toBe('NOT_FOUND');
    expect(body.message).toMatch(/finnes ikke/);
  });

  it('answers invalid JSON with the error format and without echoing the body', async () => {
    const res = await rawRequest(port, {
      method: 'POST',
      path: '/api/status',
      body: '{"tittel": "hemmelig-innhold",',
    });
    expect(res.status).toBe(400);
    const body = FeilSvar.parse(JSON.parse(res.body));
    expect(body.code).toBe('VALIDATION_FAILED');
    expect(res.body).not.toContain('hemmelig-innhold');
    expect(res.body).not.toMatch(/\bat\s.+:\d+:\d+/);
  });

  it(`rejects a JSON body over ${MAX_JSON_BYTES} bytes with 413 in the error format`, async () => {
    const big = JSON.stringify({ merknader: 'x'.repeat(MAX_JSON_BYTES) });
    const res = await rawRequest(port, { method: 'POST', path: '/api/status', body: big });
    expect(res.status).toBe(413);
    expect(FeilSvar.parse(JSON.parse(res.body)).code).toBe('VALIDATION_FAILED');
  });

  it('accepts a JSON body just under the limit', async () => {
    const body = JSON.stringify({ merknader: 'x'.repeat(MAX_JSON_BYTES - 100) });
    const res = await rawRequest(port, { method: 'POST', path: '/api/finnes-ikke', body });
    // Parsed fine, then no route matched.
    expect(res.status).toBe(404);
  });
});

describe('app in demo mode', () => {
  let server: Server;
  let port: number;

  beforeAll(async () => {
    ({ server, port } = await startTestServer(createApp({ demoMode: true, planStore: memoryPlanStore() })));
  });

  afterAll(async () => {
    await closeServer(server);
  });

  it('GET /api/status returns demoMode true', async () => {
    const res = await rawRequest(port, { path: '/api/status' });
    expect(JSON.parse(res.body)).toEqual({ demoMode: true });
  });
});

describe('app when the client is not built', () => {
  let server: Server;
  let port: number;
  let emptyDir: string;

  beforeAll(async () => {
    emptyDir = mkdtempSync(path.join(tmpdir(), 'sambandet-tom-'));
    ({ server, port } = await startTestServer(createApp({ demoMode: false, planStore: memoryPlanStore(), clientDistDir: emptyDir })));
  });

  afterAll(async () => {
    await closeServer(server);
    rmSync(emptyDir, { recursive: true, force: true });
  });

  it('tells the user how to build the client', async () => {
    const res = await rawRequest(port, { path: '/' });
    expect(res.status).toBe(503);
    expect(res.body).toContain('npm run build');
  });
});
