import { existsSync } from 'node:fs';
import path from 'node:path';
import express from 'express';
import type { StatusSvar } from '../../shared/api';
import { MAX_JSON_BYTES } from '../../shared/grenser';
import type { PlanStore } from '../core/plan-store';
import type { AnalysisProvider, TextExtractor } from '../core/ports';
import { createActivitiesRouter } from './activities';
import { notFound } from './api-error';
import { errorHandler } from './error-handler';
import { hostCheck } from './host-check';

/** Ports for document analysis, wired by server/main.ts (AD-8). Used by POST /api/analyze from Story 3.3a. */
export interface AnalyseAdaptere {
  textExtractor: TextExtractor;
  /** The demo adapter in demo mode. Not wired in normal mode until Story 3.3a. */
  analysisProvider?: AnalysisProvider;
}

export interface AppOptions {
  demoMode: boolean;
  /** Where the plan is read and written (AD-3). Tests use a temporary folder (AD-14). */
  planStore: PlanStore;
  /** Folder with the built client (client/dist). Omitted in tests that only use the API. */
  clientDistDir?: string;
  /** Document analysis; not used by any route yet (Story 3.3a). */
  analyse?: AnalyseAdaptere;
}

const CLIENT_NOT_BUILT =
  'Klienten er ikke bygget ennå. Kjør «npm run build» og last siden på nytt, eller bruk «npm run demo» eller «npm run dev».';

/**
 * Builds the Express app without starting it, so tests can listen on a random port.
 * Order (Consistency Conventions › Statiske filer): Host check → /api/* → static files → SPA fallback.
 */
export function createApp({ demoMode, planStore, clientDistDir }: AppOptions): express.Express {
  const app = express();
  app.disable('x-powered-by');

  app.use(hostCheck);

  const api = express.Router();
  api.use(express.json({ limit: MAX_JSON_BYTES }));
  api.get('/status', (_req, res) => {
    const svar: StatusSvar = { demoMode };
    res.json(svar);
  });
  api.use('/activities', createActivitiesRouter(planStore));
  api.use((_req, _res, next) => {
    next(notFound('Denne adressen finnes ikke i appens API. Last siden på nytt og prøv igjen.'));
  });
  app.use('/api', api);

  if (clientDistDir !== undefined) {
    const indexFile = path.join(clientDistDir, 'index.html');
    app.use(express.static(clientDistDir, { index: false }));
    app.get('/{*splat}', (_req, res) => {
      if (!existsSync(indexFile)) {
        res.status(503).type('text/plain; charset=utf-8').send(CLIENT_NOT_BUILT);
        return;
      }
      res.sendFile(indexFile);
    });
  }

  app.use((_req, _res, next) => {
    next(notFound());
  });
  app.use(errorHandler);

  return app;
}
