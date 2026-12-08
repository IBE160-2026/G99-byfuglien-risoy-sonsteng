import type { ErrorRequestHandler } from 'express';
import type { FeilSvar } from '../../shared/api';
import { ANALYSEMELDINGER, type Analysefeilkode } from '../../shared/feilkoder';
import { MAX_JSON_BYTES } from '../../shared/grenser';
import { FinnesIkkeFeil, ValideringsFeil } from '../core/aktiviteter';
import { AnalyseAvvistError } from '../core/analyse';
import { AnalysisFailedError } from '../core/forslag';
import { DemoUnknownDocumentError, DocumentUnreadableError, LeverandorFeil, ModelNotConfiguredError } from '../core/ports';
import { StoreCorruptError, StoreWriteError } from '../core/plan-store';
import { ApiError, notFound } from './api-error';
import { valideringsfeil } from './validering';

interface ErrorResponse {
  status: number;
  body: FeilSvar;
}

/** Errors from Express' body parser carry `type` and `status`. */
function bodyParserError(err: unknown): { type?: unknown; status?: unknown } | undefined {
  return typeof err === 'object' && err !== null && 'type' in err ? (err as { type?: unknown; status?: unknown }) : undefined;
}

/** HTTP status per analysis code; the list is also in the top comment of shared/api.ts. */
const ANALYSESTATUS: Readonly<Record<Analysefeilkode, number>> = {
  ANALYSIS_BUSY: 409,
  FILE_TOO_LARGE: 413,
  TEXT_TOO_LONG: 413,
  UNSUPPORTED_FORMAT: 415,
  DOCUMENT_UNREADABLE: 422,
  NO_TEXT: 422,
  DEMO_UNKNOWN_DOCUMENT: 422,
  ANALYSIS_FAILED: 502,
  MODEL_NOT_CONFIGURED: 503,
  ANALYSIS_TIMEOUT: 504,
};

function analysefeil(code: Analysefeilkode): ApiError {
  return new ApiError(ANALYSESTATUS[code], code, ANALYSEMELDINGER[code]);
}

/** Errors from the analysis pipeline and its adapters (Story 3.3a), with the shared message for each code. */
function fromAnalyseError(err: unknown): ApiError | undefined {
  if (err instanceof AnalyseAvvistError) return analysefeil(err.code);
  if (err instanceof DocumentUnreadableError) return analysefeil('DOCUMENT_UNREADABLE');
  if (err instanceof DemoUnknownDocumentError) return analysefeil('DEMO_UNKNOWN_DOCUMENT');
  if (err instanceof AnalysisFailedError || err instanceof LeverandorFeil) return analysefeil('ANALYSIS_FAILED');
  if (err instanceof ModelNotConfiguredError) return analysefeil('MODEL_NOT_CONFIGURED');
  return undefined;
}

/** Errors from the core become API errors with Norwegian messages (NFR-4). */
function fromCoreError(err: unknown): ApiError | undefined {
  const analyse = fromAnalyseError(err);
  if (analyse) return analyse;
  if (err instanceof ValideringsFeil) {
    return valideringsfeil({ felt: { ...err.feltstatus } });
  }
  if (err instanceof FinnesIkkeFeil) {
    if (err.handling === 'sletting') {
      return notFound('Aktiviteten finnes ikke lenger i planen. Last siden på nytt for å se planen slik den er nå.'); // [FORELØPIG]
    }
    // Says nothing about earlier calls: one with unknown outcome may have been saved. [FORELØPIG]
    return notFound(
      'Aktiviteten finnes ikke lenger i planen, så denne lagringen ble ikke utført. Den kan være slettet i en annen fane. Kopier det du vil beholde fra skjemaet, og last siden på nytt.',
    );
  }
  if (err instanceof StoreCorruptError) {
    return new ApiError(
      500,
      'STORE_CORRUPT',
      `Planen kunne ikke leses fra filen «${err.filsti}». Filen er skadet eller har et format appen ikke kjenner. Appen endrer ikke filen og lagrer ingenting før den kan leses. Ta en kopi av filen, og flytt den eller gi den nytt navn for å starte med en tom plan. Last deretter siden på nytt.`,
    );
  }
  if (err instanceof StoreWriteError) {
    return new ApiError(
      500,
      'STORE_WRITE_FAILED',
      `Lagringen mislyktes. Ingenting er lagret, og planen er uendret. Prøv igjen. Hvis feilen gjentar seg, kontroller at det er ledig diskplass og skrivetilgang til planfilen «${err.filsti}».`,
    );
  }
  return undefined;
}

export function toErrorResponse(original: unknown): ErrorResponse {
  const err = fromCoreError(original) ?? original;
  if (err instanceof ApiError) {
    const body: FeilSvar = { code: err.code, message: err.message };
    if (err.details !== undefined) body.details = err.details;
    return { status: err.status, body };
  }

  const parserError = bodyParserError(err);
  if (parserError?.type === 'entity.parse.failed') {
    return {
      status: 400,
      body: {
        code: 'VALIDATION_FAILED',
        message: 'Forespørselen inneholdt ugyldige data og ble ikke behandlet. Last siden på nytt og prøv igjen.',
      },
    };
  }
  if (parserError?.type === 'entity.too.large') {
    const mb = MAX_JSON_BYTES / (1024 * 1024);
    return {
      status: 413,
      body: {
        code: 'VALIDATION_FAILED',
        message: `Forespørselen er større enn ${mb} MB og ble ikke behandlet. Gjør endringen mindre og prøv igjen.`,
      },
    };
  }
  if (typeof parserError?.status === 'number' && parserError.status >= 400 && parserError.status < 500) {
    return {
      status: parserError.status,
      body: {
        code: 'VALIDATION_FAILED',
        message: 'Forespørselen kunne ikke behandles. Last siden på nytt og prøv igjen.',
      },
    };
  }

  return {
    status: 500,
    body: {
      code: 'INTERNAL_ERROR',
      message: 'Noe gikk galt på serveren. Prøv igjen. Hvis feilen gjentar seg, start appen på nytt.',
    },
  };
}

/** Short description for the log: never stack trace, request body or environment. */
function describeForLog(err: unknown): string {
  if (err instanceof LeverandorFeil) {
    const hint = err.feiltype === 'auth' ? ' – kontroller ANTHROPIC_API_KEY' : '';
    return `${err.name} (${err.feiltype}${err.httpStatus === undefined ? '' : `, HTTP ${err.httpStatus}`})${hint}`;
  }
  if (err instanceof Error) {
    const code = (err as { code?: unknown }).code;
    return typeof code === 'string' ? `${err.name} (${code})` : err.name;
  }
  return typeof err;
}

/** Global error handler: every error, including Express' own, becomes { code, message, details? }. */
export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  if (res.headersSent) {
    next(err);
    return;
  }
  const { status, body } = toErrorResponse(err);
  if (status >= 500) {
    console.error(`Serverfeil ved ${req.method} ${req.path}: ${describeForLog(err)}`);
  }
  res.status(status).json(body);
};
