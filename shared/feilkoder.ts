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
  // Story 3.3a: rejections in the analysis pipeline (AD-8, AD-12).
  // The uploaded file is larger than MAX_FILE_BYTES.
  'FILE_TOO_LARGE',
  // The content starts with neither `PK` (.docx) nor `%PDF` (PDF); the file name is ignored.
  'UNSUPPORTED_FORMAT',
  // The cleaned text is empty, for example a scanned PDF without a text layer.
  'NO_TEXT',
  // The cleaned text has more than MAX_TEXT_CHARS code points.
  'TEXT_TOO_LONG',
  // Another analysis is running; the server runs one at a time.
  'ANALYSIS_BUSY',
  // The analysis did not finish within ANALYSIS_DEADLINE_MS (AD-12, NFR-3).
  'ANALYSIS_TIMEOUT',
  // Normal mode without a configured language model (FR-20; Epic 4 adds the model).
  'MODEL_NOT_CONFIGURED',
  // Used only by the global error handler for unexpected server errors,
  // so every error keeps the { code, message } shape.
  'INTERNAL_ERROR',
] as const;

export type Feilkode = (typeof FEILKODER)[number];

/** The error codes the analysis (POST /api/analyze) can answer with, apart from INTERNAL_ERROR. */
export type Analysefeilkode = Extract<
  Feilkode,
  | 'FILE_TOO_LARGE'
  | 'UNSUPPORTED_FORMAT'
  | 'DOCUMENT_UNREADABLE'
  | 'NO_TEXT'
  | 'TEXT_TOO_LONG'
  | 'DEMO_UNKNOWN_DOCUMENT'
  | 'ANALYSIS_BUSY'
  | 'ANALYSIS_TIMEOUT'
  | 'ANALYSIS_FAILED'
  | 'MODEL_NOT_CONFIGURED'
>;

const FOR_STORT = 'Dokumentet er for stort til å behandles. Velg et mindre dokument.';
const KAN_IKKE_LESES =
  'Dokumentet kan ikke leses. Skannede PDF-er og bilder støttes ikke. Bruk .docx eller tekstbasert PDF.';
export const DEMO_SETNING = 'Demo-modus finnes for støttede testdokumenter.';

/**
 * One Norwegian message per analysis code (NFR-4, Story 3.3a). The server
 * sends it as `message`, and the client is to use the same text when it checks
 * the file itself or gives up waiting (Story 3.3b and later). Only ANALYSIS_TIMEOUT, ANALYSIS_FAILED
 * and MODEL_NOT_CONFIGURED end with the sentence about demo mode (FR-20). The client adds the same
 * sentence to the analysis failures that have no analysis code (see client/src/analyse/analyser.ts).
 */
export const ANALYSEMELDINGER: Readonly<Record<Analysefeilkode, string>> = {
  FILE_TOO_LARGE: FOR_STORT,
  TEXT_TOO_LONG: FOR_STORT,
  UNSUPPORTED_FORMAT: KAN_IKKE_LESES,
  DOCUMENT_UNREADABLE: KAN_IKKE_LESES,
  NO_TEXT: KAN_IKKE_LESES,
  // Approved by Sebastian (UX) 2026-12-06, Story 3.3b.
  DEMO_UNKNOWN_DOCUMENT:
    'Dokumentet støttes ikke i demo-modus. Planen er uendret. Velg et av de fiktive testdokumentene i mappen «testdata».',
  // Approved by Sebastian (UX) 2026-12-06, Story 3.3b.
  ANALYSIS_BUSY: 'En annen analyse pågår. Vent til den er ferdig, og velg «Prøv igjen». Planen er uendret.',
  // [FORELØPIG, godkjennes av Sebastian] Story 4.2.
  ANALYSIS_TIMEOUT: `Analysen tok for lang tid og ble avbrutt. Planen er uendret. Prøv igjen. ${DEMO_SETNING}`,
  ANALYSIS_FAILED: `Analysen kunne ikke gjennomføres. Språkmodellen svarte ikke eller ga et ugyldig svar. Planen er uendret. ${DEMO_SETNING}`,
  // [FORELØPIG, godkjennes av Sebastian] Same text in Story 4.1 and 4.2.
  MODEL_NOT_CONFIGURED: `Analysen kunne ikke gjennomføres fordi språkmodellen ikke er satt opp. Se README for hvordan du setter modell og API-nøkkel. Planen er uendret. ${DEMO_SETNING}`,
};
