/**
 * Ports for document analysis (AD-8, AD-16). The core only knows these
 * interfaces; server/main.ts wires in the adapters (demo, Anthropic and text
 * extraction).
 */

/** Format decided from the file content (`PK` → docx, `%PDF` → pdf), never from the file name (AD-8). */
export type Dokumentformat = 'docx' | 'pdf';

export interface TextExtractor {
  /**
   * The document text, extracted in memory without temporary files. A PDF
   * without a text layer gives empty text (or only whitespace), not an error.
   * Throws DocumentUnreadableError when the document cannot be read.
   */
  trekkUt(bytes: Uint8Array, format: Dokumentformat): Promise<string>;
}

export interface AnalysisProvider {
  /**
   * Analyses the cleaned document text (after rensTekst). The answer is
   * untrusted (`unknown`) until the core has checked it against `RaattSvar`
   * (AD-16, Story 3.2). Throws `signal.reason` when the signal is aborted, and
   * DemoUnknownDocumentError when the demo adapter does not know the text.
   */
  analyser(tekst: string, signal: AbortSignal): Promise<unknown>;
}

/** The document could not be read; the core translates it to DOCUMENT_UNREADABLE. */
export class DocumentUnreadableError extends Error {
  override name = 'DocumentUnreadableError';

  constructor(options?: { cause?: unknown }) {
    super('Dokumentet kunne ikke leses.', options);
  }
}

/** Demo mode got a text with no match in the manifest; translated to DEMO_UNKNOWN_DOCUMENT (FR-18). */
export class DemoUnknownDocumentError extends Error {
  override name = 'DemoUnknownDocumentError';

  constructor() {
    super('Dokumentet er ikke et kjent testdokument for demo-modus.');
  }
}

/**
 * Normal mode without a configured language model (FR-20, AD-9); translated
 * to MODEL_NOT_CONFIGURED. Thrown when ANTHROPIC_MODEL is missing.
 */
export class ModelNotConfiguredError extends Error {
  override name = 'ModelNotConfiguredError';

  constructor() {
    super('Språkmodellen er ikke satt opp.');
  }
}

/** How a call to the language model failed. Story 4.2 retries «nettverk», «rate_limit» and «server». */
export type LeverandorFeiltype = 'nettverk' | 'rate_limit' | 'server' | 'klient' | 'auth' | 'ugyldig_svar';

/**
 * A failed call to the language model (FR-20, AD-9); translated to
 * ANALYSIS_FAILED. It holds only the type and the HTTP status, never the SDK
 * error, the request or the answer, so nothing of them can reach the log (NFR-2).
 */
export class LeverandorFeil extends Error {
  override name = 'LeverandorFeil';

  // Not named `type` and `status`: Express and the error handler read those on parser errors.
  constructor(
    readonly feiltype: LeverandorFeiltype,
    readonly httpStatus?: number,
  ) {
    super('Språkmodellen ga ikke et brukbart svar.');
  }
}
