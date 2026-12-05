/**
 * Error codes for the API (AD-17, Consistency Conventions › Feilkoder).
 * The remaining codes from the architecture spine are added by the stories
 * that need them.
 */
export const FEILKODER = [
  'NOT_FOUND',
  'VALIDATION_FAILED',
  // The plan file cannot be read or parsed, or has an unknown schemaVersion (AD-3).
  'STORE_CORRUPT',
  // Writing or renaming the plan file failed; the plan is unchanged (AD-3).
  'STORE_WRITE_FAILED',
  // The document (.docx or PDF) could not be read by the text extractor (AD-8).
  'DOCUMENT_UNREADABLE',
  // Demo mode: the text is not a known test document in testdata/demo/manifest.json (AD-11, FR-18).
  'DEMO_UNKNOWN_DOCUMENT',
  // The answer from the AnalysisProvider failed the structure check against RaattSvar (AD-16, FR-20).
  'ANALYSIS_FAILED',
  // Used only by the global error handler for unexpected server errors,
  // so every error keeps the { code, message } shape.
  'INTERNAL_ERROR',
] as const;

export type Feilkode = (typeof FEILKODER)[number];
