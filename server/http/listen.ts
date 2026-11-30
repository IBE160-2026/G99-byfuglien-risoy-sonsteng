import { createServer, type Server } from 'node:http';
import type { RequestListener } from 'node:http';

/** The server only listens on the loopback interface (AD-1). */
export const LISTEN_HOST = '127.0.0.1';

export function listen(app: RequestListener, port: number): Promise<Server> {
  return new Promise((resolve, reject) => {
    // Node would answer a missing Host with 400 before Express; turn that off so
    // the Host check (AD-1) answers every disallowed Host, including none, with 403.
    const server = createServer({ requireHostHeader: false }, app);
    server.once('error', reject);
    server.listen(port, LISTEN_HOST, () => {
      server.off('error', reject);
      resolve(server);
    });
  });
}

export function listeningPort(server: Server): number {
  const address = server.address();
  if (address === null || typeof address === 'string') {
    throw new Error('Serveren lytter ikke på en TCP-port.');
  }
  return address.port;
}

/** Norwegian message for errors when starting to listen, without stack trace. */
export function describeListenError(err: unknown, port: number): string {
  const code = typeof err === 'object' && err !== null ? (err as { code?: unknown }).code : undefined;
  if (code === 'EADDRINUSE') {
    return `Porten ${port} er allerede i bruk av et annet program. Lukk programmet som bruker porten, eller velg en annen port med miljøvariabelen PORT, for eksempel PORT=3001.`;
  }
  if (code === 'EACCES') {
    return `Appen har ikke tilgang til port ${port}. Velg en annen port med miljøvariabelen PORT, for eksempel PORT=3001.`;
  }
  return `Serveren kunne ikke starte på port ${port}${typeof code === 'string' ? ` (${code})` : ''}. Prøv en annen port med miljøvariabelen PORT, eller start maskinen på nytt.`;
}
