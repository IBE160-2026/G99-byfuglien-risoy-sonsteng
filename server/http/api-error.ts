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

export function notFound(message = 'Fant ikke det du ba om. Gå tilbake til årshjulet og prøv igjen.'): ApiError {
  return new ApiError(404, 'NOT_FOUND', message);
}
