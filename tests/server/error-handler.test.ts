import express from 'express';
import type { Server } from 'node:http';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { FeilSvar } from '../../shared/api';
import { ANALYSEMELDINGER } from '../../shared/feilkoder';
import { LeverandorFeil } from '../../server/core/ports';
import { ApiError } from '../../server/http/api-error';
import { errorHandler } from '../../server/http/error-handler';
import { closeServer, rawRequest, startTestServer } from './helpers';

describe('global error handler', () => {
  let server: Server;
  let port: number;

  beforeAll(async () => {
    const app = express();
    app.get('/krasj', () => {
      const err = new Error('hemmelig detalj ANTHROPIC_API_KEY=sk-test');
      throw err;
    });
    app.get('/api-feil', () => {
      throw new ApiError(422, 'VALIDATION_FAILED', 'Tittel mangler. Fyll inn tittel.', [{ felt: 'tittel' }]);
    });
    app.get('/leverandor/:type', (req) => {
      throw new LeverandorFeil(req.params.type as LeverandorFeil['feiltype'], req.params.type === 'nettverk' ? undefined : 429);
    });
    app.use(errorHandler);
    ({ server, port } = await startTestServer(app));
  });

  afterAll(async () => {
    await closeServer(server);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('turns an unexpected error into INTERNAL_ERROR without leaking message or stack', async () => {
    const logged: string[] = [];
    vi.spyOn(console, 'error').mockImplementation((...args: unknown[]) => {
      logged.push(args.map(String).join(' '));
    });

    const res = await rawRequest(port, { path: '/krasj' });
    expect(res.status).toBe(500);
    const body = FeilSvar.parse(JSON.parse(res.body));
    expect(body.code).toBe('INTERNAL_ERROR');
    expect(body.message).toMatch(/Prøv igjen/);
    expect(res.body).not.toContain('hemmelig');
    expect(res.body).not.toContain('sk-test');

    expect(logged).toHaveLength(1);
    expect(logged[0]).not.toContain('hemmelig');
    expect(logged[0]).not.toContain('sk-test');
    expect(logged[0]).not.toMatch(/\bat\s/);
  });

  it.each([
    ['rate_limit', 'LeverandorFeil (rate_limit, HTTP 429)'],
    ['nettverk', 'LeverandorFeil (nettverk)'],
  ])('turns a provider error (%s) into ANALYSIS_FAILED and logs only the type and HTTP status', async (type, logglinje) => {
    const logged: string[] = [];
    vi.spyOn(console, 'error').mockImplementation((...args: unknown[]) => {
      logged.push(args.map(String).join(' '));
    });

    const res = await rawRequest(port, { path: `/leverandor/${type}` });
    expect(res.status).toBe(502);
    expect(JSON.parse(res.body)).toEqual({ code: 'ANALYSIS_FAILED', message: ANALYSEMELDINGER.ANALYSIS_FAILED });
    expect(logged).toEqual([`Serverfeil ved GET /leverandor/${type}: ${logglinje}`]);
  });

  it('keeps status, code, message and details from ApiError', async () => {
    const res = await rawRequest(port, { path: '/api-feil' });
    expect(res.status).toBe(422);
    expect(JSON.parse(res.body)).toEqual({
      code: 'VALIDATION_FAILED',
      message: 'Tittel mangler. Fyll inn tittel.',
      details: [{ felt: 'tittel' }],
    });
  });
});
