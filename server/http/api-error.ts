import type { Feilkode } from '../../shared/feilkoder';

/** An error that the global error handler turns into { code, message, details? }. */
export class ApiError extends Error {
  override name = 'ApiError';

  constructor(
    readonly status: number,
    readonly code: Feilkode,
    message: string,
    readonly details?: unknown,
  ) {
    super(message);
  }
}

/**
 * 403 for a request from the wrong host or origin (AD-1). It uses the existing
 * code VALIDATION_FAILED, so the answer follows AD-17 without a new error code:
 * the request itself is rejected and nothing is changed.
 */
export function forbidden(message: string): ApiError {
  return new ApiError(403, 'VALIDATION_FAILED', message);
}

export function notFound(message = 'Fant ikke det du ba om. Gå tilbake til årshjulet og prøv igjen.'): ApiError {
  return new ApiError(404, 'NOT_FOUND', message);
}
