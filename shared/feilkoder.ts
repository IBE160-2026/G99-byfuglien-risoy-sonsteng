/**
 * Error codes for the API (AD-17, Consistency Conventions › Feilkoder).
 * The remaining codes from the architecture spine are added by the stories
 * that need them.
 */
export const FEILKODER = [
  'NOT_FOUND',
  'VALIDATION_FAILED',
  // Not in the spine's list: used only by the global error handler for
  // unexpected server errors, so every error keeps the { code, message } shape.
  'INTERNAL_ERROR',
] as const;

export type Feilkode = (typeof FEILKODER)[number];
