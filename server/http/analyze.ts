/**
 * POST /api/analyze (AD-8, AD-12, AD-17, Story 3.3a). The file comes as raw
 * bytes; Content-Type and the file-name header never decide the format. The
 * lock is checked before the body is read, so a busy server does not read
 * up to 10 MiB in vain; the core sets and releases the lock. Nothing from the
 * document (bytes, text, file name) is logged or written to disk.
 */
import express, { type RequestHandler } from 'express';
import type { AnalyzeResponse } from '../../shared/api';
import { MAX_FILE_BYTES } from '../../shared/grenser';
import { AnalyseAvvistError, type Analyse } from '../core/analyse';

/** Reads the whole body as a Buffer for every content type, up to MAX_FILE_BYTES. */
const lesKropp = express.raw({ type: () => true, limit: MAX_FILE_BYTES });

/** Express' «entity.too.large» on this route becomes FILE_TOO_LARGE; the global error handler answers. */
const lesKroppMedGrense: RequestHandler = (req, res, next) => {
  lesKropp(req, res, (err?: unknown) => {
    const type = typeof err === 'object' && err !== null ? (err as { type?: unknown }).type : undefined;
    next(type === 'entity.too.large' ? new AnalyseAvvistError('FILE_TOO_LARGE') : err);
  });
};

export function createAnalyzeRouter(analyse: Analyse, demoMode: boolean): express.Router {
  const router = express.Router();

  router.post(
    '/',
    (_req, _res, next) => {
      next(analyse.opptatt ? new AnalyseAvvistError('ANALYSIS_BUSY') : undefined);
    },
    lesKroppMedGrense,
    async (req, res) => {
      // Without a body (for example Content-Length: 0) express.raw leaves req.body unset.
      const body: unknown = req.body;
      const bytes = Buffer.isBuffer(body) ? new Uint8Array(body.buffer, body.byteOffset, body.byteLength) : new Uint8Array(0);
      // No deadline yet: Epic 4 adds the 120 s limit (AD-12) to this signal.
      const forslag = await analyse.analyser(bytes, new AbortController().signal);
      const svar: AnalyzeResponse = { demoMode, forslag };
      res.json(svar);
    },
  );

  return router;
}
