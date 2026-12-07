/**
 * The analysis pipeline (AD-8, AD-12, Story 3.3a), in fixed order:
 * lock → size → format from the first bytes → TextExtractor → rensTekst →
 * empty text → MAX_TEXT_CHARS → the chain from Story 3.2. The first step that
 * fails stops the rest. Everything happens in memory: the document and its
 * text are never written or logged (NFR-2, C-7). Knows only the ports.
 */
import type { Aktivitetsforslag } from '../../shared/api';
import type { Feilkode } from '../../shared/feilkoder';
import { MAX_FILE_BYTES, MAX_TEXT_CHARS } from '../../shared/grenser';
import { rensTekst, sammenligningsnokkel, tellTegn } from '../../shared/tekst';
import { lagAktivitetsforslag } from './forslag';
import type { AnalysisProvider, Dokumentformat, TextExtractor } from './ports';

/** Rejections the pipeline itself decides; translated to the code with its message. */
export type Avvisningskode = Extract<
  Feilkode,
  'ANALYSIS_BUSY' | 'FILE_TOO_LARGE' | 'UNSUPPORTED_FORMAT' | 'NO_TEXT' | 'TEXT_TOO_LONG'
>;

export class AnalyseAvvistError extends Error {
  override name = 'AnalyseAvvistError';

  constructor(readonly code: Avvisningskode) {
    super(`Analysen ble avvist (${code}).`);
  }
}

function starterMed(bytes: Uint8Array, signatur: string): boolean {
  if (bytes.length < signatur.length) return false;
  for (let i = 0; i < signatur.length; i++) {
    if (bytes[i] !== signatur.charCodeAt(i)) return false;
  }
  return true;
}

/** `PK` → docx, `%PDF` → pdf, otherwise undefined. The file name is never used (AD-8). */
export function formatFraInnhold(bytes: Uint8Array): Dokumentformat | undefined {
  if (starterMed(bytes, 'PK')) return 'docx';
  if (starterMed(bytes, '%PDF')) return 'pdf';
  return undefined;
}

export interface AnalyseAdaptere {
  textExtractor: TextExtractor;
  analysisProvider: AnalysisProvider;
}

export interface Analyse {
  /** True while an analysis runs. The HTTP layer checks it before reading the body. */
  readonly opptatt: boolean;
  /**
   * Analyses one document. Throws AnalyseAvvistError for the pipeline's own
   * rejections, and passes on DocumentUnreadableError, DemoUnknownDocumentError,
   * AnalysisFailedError and other errors from the adapters unchanged.
   */
  analyser(bytes: Uint8Array, signal: AbortSignal): Promise<Aktivitetsforslag[]>;
}

/** One instance per server: the lock lives in memory and is released in `finally`. */
export function createAnalyse({ textExtractor, analysisProvider }: AnalyseAdaptere): Analyse {
  let opptatt = false;

  async function kjor(bytes: Uint8Array, signal: AbortSignal): Promise<Aktivitetsforslag[]> {
    if (bytes.byteLength > MAX_FILE_BYTES) throw new AnalyseAvvistError('FILE_TOO_LARGE');

    const format = formatFraInnhold(bytes);
    if (format === undefined) throw new AnalyseAvvistError('UNSUPPORTED_FORMAT');

    const tekst = rensTekst(await textExtractor.trekkUt(bytes, format));
    if (sammenligningsnokkel(tekst) === '') throw new AnalyseAvvistError('NO_TEXT');
    if (tellTegn(tekst) > MAX_TEXT_CHARS) throw new AnalyseAvvistError('TEXT_TOO_LONG');

    return lagAktivitetsforslag(tekst, analysisProvider, signal);
  }

  return {
    get opptatt() {
      return opptatt;
    },
    async analyser(bytes, signal) {
      if (opptatt) throw new AnalyseAvvistError('ANALYSIS_BUSY');
      opptatt = true;
      try {
        return await kjor(bytes, signal);
      } finally {
        opptatt = false;
      }
    },
  };
}
