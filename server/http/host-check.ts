import type { RequestHandler } from 'express';
import { forbidden } from './api-error';

/**
 * AD-1: reject (403) every request whose Host header is not
 * 127.0.0.1:PORT or localhost:PORT, where PORT is the port this server is
 * actually listening on. This stops other web sites from reaching the local
 * server through DNS rebinding.
 */
export const hostCheck: RequestHandler = (req, res, next) => {
  const host = req.headers.host?.toLowerCase();
  const port = req.socket.localPort;
  if (host !== undefined && port !== undefined && (host === `127.0.0.1:${port}` || host === `localhost:${port}`)) {
    next();
    return;
  }
  // Approved wording (Sebastian Byfuglien 2026-12-06).
  next(
    forbidden(
      'Forespørselen ble avvist fordi appen er åpnet på en annen adresse. Åpne appen på adressen terminalen viser, og prøv igjen. Planen er uendret.',
    ),
  );
};
