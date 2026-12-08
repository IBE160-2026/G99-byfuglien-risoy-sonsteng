/**
 * The analysis pipeline (AD-8, AD-12, Story 3.3a), in fixed order:
 * lock → size → format from the first bytes → TextExtractor → rensTekst →
 * empty text → MAX_TEXT_CHARS → the chain from Story 3.2. The first step that
 * fails stops the rest. The whole run has one deadline (Story 4.2), and the
 * call to the language model gets one second attempt within it. Everything
 * happens in memory: the document and its text are never written or logged
 * (NFR-2, C-7). Knows only the ports.
 */
import type { Aktivitetsforslag } from '../../shared/api';
import type { Feilkode } from '../../shared/feilkoder';
import { ANALYSIS_DEADLINE_MS, MAX_FILE_BYTES, MAX_TEXT_CHARS } from '../../shared/grenser';
import { rensTekst, sammenligningsnokkel, tellTegn } from '../../shared/tekst';
import { lagAktivitetsforslag } from './forslag';
import { medNyttForsok, PAUSE_FOR_NYTT_FORSOK_MS } from './nytt-forsok';
import type { AnalysisProvider, Dokumentformat, TextExtractor } from './ports';

/** Rejections the pipeline itself decides; translated to the code with its message. */
export type Avvisningskode = Extract<
  Feilkode,
  'ANALYSIS_BUSY' | 'ANALYSIS_TIMEOUT' | 'FILE_TOO_LARGE' | 'UNSUPPORTED_FORMAT' | 'NO_TEXT' | 'TEXT_TOO_LONG'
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
  /** Deadline for one analysis; ANALYSIS_DEADLINE_MS unless a test sets a short one (AD-14). */
  fristMs?: number;
  /** Pause before the second attempt at the language model; tests may shorten it. */
  pauseMs?: number;
}

export interface Analyse {
  /**
   * True while an analysis runs, and after a timeout or an abort for as long as
   * the text extraction is still working. The HTTP layer checks it before
   * reading the body.
   */
  readonly opptatt: boolean;
  /**
   * Analyses one document. Throws AnalyseAvvistError for the pipeline's own
   * rejections, including ANALYSIS_TIMEOUT when the deadline passes. Throws the
   * reason of `signal` when the caller aborts, and passes on
   * DocumentUnreadableError, DemoUnknownDocumentError, AnalysisFailedError and
   * other errors from the adapters unchanged.
   */
  analyser(bytes: Uint8Array, signal: AbortSignal): Promise<Aktivitetsforslag[]>;
}

/**
 * The result of `arbeid`, or `signal.reason` as soon as the signal aborts, even
 * when the work ignores the signal. A result or error that comes later is dropped.
 */
function innenSignal<T>(arbeid: Promise<T>, signal: AbortSignal): Promise<T> {
  return new Promise((resolve, reject) => {
    const avbryt = () => reject(signal.reason);
    if (signal.aborted) avbryt();
    else signal.addEventListener('abort', avbryt, { once: true });
    void arbeid.then(resolve, reject).finally(() => signal.removeEventListener('abort', avbryt));
  });
}

/**
 * One instance per server: the lock lives in memory and is released in
 * `finally`, or when a text extraction that outlived the deadline is done.
 */
export function createAnalyse({
  textExtractor,
  analysisProvider,
  fristMs = ANALYSIS_DEADLINE_MS,
  pauseMs = PAUSE_FOR_NYTT_FORSOK_MS,
}: AnalyseAdaptere): Analyse {
  const leverandor = medNyttForsok(analysisProvider, pauseMs);
  let opptatt = false;

  const slippSperren = () => {
    opptatt = false;
  };

  return {
    get opptatt() {
      return opptatt;
    },
    async analyser(bytes, avbrudd) {
      if (opptatt) throw new AnalyseAvvistError('ANALYSIS_BUSY');
      opptatt = true;

      const frist = new AbortController();
      const utlop = performance.now() + fristMs;
      const gaUt = () => frist.abort(new AnalyseAvvistError('ANALYSIS_TIMEOUT'));
      const tidtaker = setTimeout(gaUt, fristMs);
      const signal = AbortSignal.any([avbrudd, frist.signal]);
      /** The extraction while it runs. It cannot be aborted, unlike the call to the language model. */
      let uttrekk: Promise<string> | undefined;

      async function kjor(): Promise<Aktivitetsforslag[]> {
        signal.throwIfAborted();
        if (bytes.byteLength > MAX_FILE_BYTES) throw new AnalyseAvvistError('FILE_TOO_LARGE');

        const format = formatFraInnhold(bytes);
        if (format === undefined) throw new AnalyseAvvistError('UNSUPPORTED_FORMAT');

        uttrekk = textExtractor.trekkUt(bytes, format);
        let raatekst: string;
        try {
          raatekst = await uttrekk;
        } finally {
          uttrekk = undefined;
          // The timer cannot fire while the extraction works synchronously, so the clock decides here.
          if (performance.now() >= utlop) gaUt();
        }
        // The deadline may have passed during the extraction; then nothing is sent.
        signal.throwIfAborted();

        const tekst = rensTekst(raatekst);
        if (sammenligningsnokkel(tekst) === '') throw new AnalyseAvvistError('NO_TEXT');
        if (tellTegn(tekst) > MAX_TEXT_CHARS) throw new AnalyseAvvistError('TEXT_TOO_LONG');

        return lagAktivitetsforslag(tekst, leverandor, signal);
      }

      try {
        return await innenSignal(kjor(), signal);
      } finally {
        clearTimeout(tidtaker);
        // Only one analysis at a time (AD-8): an extraction that is still working keeps the lock.
        if (uttrekk === undefined) slippSperren();
        else void uttrekk.then(slippSperren, slippSperren);
      }
    },
  };
}
