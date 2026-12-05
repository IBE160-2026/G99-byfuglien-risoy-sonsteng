import type { RequestHandler } from 'express';
import { forbidden } from './api-error';

/**
 * AD-1, presisering 2026-12-02: reject (403) every /api request whose Origin
 * header is not http://127.0.0.1:PORT or http://localhost:PORT, where PORT is
 * the port this server is actually listening on. A simple cross-site POST
 * (for example text/plain) needs no CORS preflight and carries this server's
 * own Host, so the Host check alone does not stop a foreign web page.
 * Requests without Origin (curl, tests, same-origin GET) are accepted. The
 * answer is { code, message } like every other error (AD-17); no new error code.
 */
export const originCheck: RequestHandler = (req, res, next) => {
  const origin = req.headers.origin;
  if (origin === undefined) {
    next();
    return;
  }
  const port = req.socket.localPort;
  const lavere = origin.toLowerCase();
  if (port !== undefined && (lavere === `http://127.0.0.1:${port}` || lavere === `http://localhost:${port}`)) {
    next();
    return;
  }
  // [FORELØPIG] wording.
  next(forbidden('Forespørselen ble avvist fordi den kom fra en annen nettside. Åpne appen på adressen terminalen viser, og prøv igjen.'));
};
