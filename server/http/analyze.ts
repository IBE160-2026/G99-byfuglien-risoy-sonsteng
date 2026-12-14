/**
 * POST /api/analyze (AD-8, AD-12, AD-17, Story 3.3a). The file comes as raw
 * bytes; Content-Type and the file-name header never decide the format. The
 * lock is checked before the body is parsed, so a busy server does not buffer
 * up to 10 MiB in memory in vain (Node still reads and discards the rest of the
 * body after the 409); the core sets and releases the lock. A client that
 * disconnects aborts its analysis (Story 4.2). Nothing from the
 * document (bytes, text, file name) is logged or written to disk.
 */
import express, { type RequestHandler } from 'express';
import type { AnalyzeResponse } from '../../shared/api';
import { MAX_FILE_BYTES } from '../../shared/grenser';
import { AnalyseAvvistError, type Analyse } from '../core/analyse';

/** Reads the whole body as a Buffer for every content type, up to MAX_FILE_BYTES. */
const lesKropp = express.raw({ type: () => true, limit: MAX_FILE_BYTES });

/**
 * Express' «entity.too.large» on this route becomes FILE_TOO_LARGE. Other
 * client errors from the body parser (for example an unsupported or broken
 * Content-Encoding) mean the document cannot be read: UNSUPPORTED_FORMAT.
 * The global error handler answers.
 */
const lesKroppMedGrense: RequestHandler = (req, res, next) => {
  lesKropp(req, res, (err?: unknown) => {
    if (err === undefined) return next();
    const { type, status } = typeof err === 'object' && err !== null ? (err as { type?: unknown; status?: unknown }) : {};
    if (type === 'entity.too.large') return next(new AnalyseAvvistError('FILE_TOO_LARGE'));
    if (typeof status === 'number' && status >= 400 && status < 500) return next(new AnalyseAvvistError('UNSUPPORTED_FORMAT'));
    next(err);
  });
};

/**
 * Aborts when the connection closes before the answer is sent. `res` is used
 * because the request closes as soon as its body has been read.
 */
function frakobling(res: express.Response): AbortSignal {
  const styring = new AbortController();
  const avbryt = () => {
    if (!res.writableFinished) styring.abort();
  };
  if (res.destroyed) avbryt();
  else res.once('close', avbryt);
  return styring.signal;
}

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
      const frakoblet = frakobling(res);
      // The core adds the deadline (AD-12); a disconnect aborts the analysis and frees the lock.
      try {
        const forslag = await analyse.analyser(bytes, frakoblet);
        const svar: AnalyzeResponse = { demoMode, forslag };
        res.json(svar);
      } catch (err) {
        // Nobody is left to answer, and a disconnect is not a server error.
        if (!frakoblet.aborted || err !== frakoblet.reason) throw err;
      }
    },
  );

  return router;
}
