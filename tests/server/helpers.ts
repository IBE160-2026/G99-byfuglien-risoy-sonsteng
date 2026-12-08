import { request as httpRequest, type Server } from 'node:http';
import type { RequestListener } from 'node:http';
import type { Aktivitet } from '../../shared/api';
import type { PlanStore } from '../../server/core/plan-store';
import { listen, listeningPort } from '../../server/http/listen';

export interface RawResponse {
  status: number;
  headers: Record<string, string | string[] | undefined>;
  body: string;
}

/** Starts the app on a random port on 127.0.0.1. */
export async function startTestServer(app: RequestListener): Promise<{ server: Server; port: number }> {
  const server = await listen(app, 0);
  return { server, port: listeningPort(server) };
}

export function closeServer(server: Server): Promise<void> {
  return new Promise((resolve, reject) => server.close((err) => (err ? reject(err) : resolve())));
}

/**
 * Raw HTTP request with node:http, because fetch does not let us set Host.
 * `host: null` sends the request without a Host header.
 */
export function rawRequest(
  port: number,
  options: { method?: string; path: string; host?: string | null; body?: string; contentType?: string; origin?: string },
): Promise<RawResponse> {
  return new Promise((resolve, reject) => {
    const headers: Record<string, string> = {};
    if (options.host !== null) headers.Host = options.host ?? `127.0.0.1:${port}`;
    if (options.origin !== undefined) headers.Origin = options.origin;
    if (options.body !== undefined) {
      headers['Content-Type'] = options.contentType ?? 'application/json';
      headers['Content-Length'] = String(Buffer.byteLength(options.body));
    }
    const req = httpRequest(
      {
        host: '127.0.0.1',
        port,
        method: options.method ?? 'GET',
        path: options.path,
        headers,
        setHost: false,
      },
      (res) => {
        const chunks: Buffer[] = [];
        res.on('data', (chunk: Buffer) => chunks.push(chunk));
        res.on('end', () =>
          resolve({ status: res.statusCode ?? 0, headers: res.headers, body: Buffer.concat(chunks).toString('utf8') }),
        );
        res.on('error', reject);
      },
    );
    req.on('error', reject);
    if (options.body !== undefined) req.write(options.body);
    req.end();
  });
}

/** A PlanStore in memory, for tests that do not care about the plan file. */
export function memoryPlanStore(start: Aktivitet[] = []): PlanStore {
  let aktiviteter = [...start];
  return {
    list: async () => [...aktiviteter],
    endre: async (endre) => {
      const { aktiviteter: nye, resultat } = endre(aktiviteter);
      aktiviteter = [...nye];
      return resultat;
    },
  };
}

/**
 * POST of raw bytes, like an upload to /api/analyze. Sends Content-Length
 * unless `chunked` is true; `headers` may set Content-Type and the file name.
 */
export function postBytes(
  port: number,
  path: string,
  bytes: Uint8Array,
  options: { headers?: Record<string, string>; chunked?: boolean } = {},
): Promise<RawResponse> {
  return new Promise((resolve, reject) => {
    const headers: Record<string, string> = { Host: `127.0.0.1:${port}`, ...options.headers };
    if (!options.chunked) headers['Content-Length'] = String(bytes.byteLength);
    const req = httpRequest({ host: '127.0.0.1', port, method: 'POST', path, headers, setHost: false }, (res) => {
      const chunks: Buffer[] = [];
      res.on('data', (chunk: Buffer) => chunks.push(chunk));
      res.on('end', () =>
        resolve({ status: res.statusCode ?? 0, headers: res.headers, body: Buffer.concat(chunks).toString('utf8') }),
      );
      res.on('error', reject);
    });
    // The server may answer before it has read the whole body (for example
    // ANALYSIS_BUSY or FILE_TOO_LARGE); a broken pipe after that is not a test failure.
    req.on('error', (err: NodeJS.ErrnoException) => {
      if (err.code !== 'EPIPE' && err.code !== 'ECONNRESET') reject(err);
    });
    req.end(Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength));
  });
}
