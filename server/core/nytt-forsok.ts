/**
 * The single second attempt at the language model (AD-9, FR-20, Story 4.2):
 * only after a failed call that may succeed next time, never after a refused
 * key or request or an unusable answer. It wraps the provider call alone, so a
 * failed structure check in the core is never retried.
 */
import { type AnalysisProvider, LeverandorFeil, type LeverandorFeiltype } from './ports';

/** Fixed pause before the second attempt. */
export const PAUSE_FOR_NYTT_FORSOK_MS = 1_000;

/** Network errors, 429 and 5xx. */
const FORBIGAENDE: ReadonlySet<LeverandorFeiltype> = new Set(['nettverk', 'rate_limit', 'server']);

/** Waits `ms`, or throws `signal.reason` as soon as the signal aborts. */
function vent(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    signal.throwIfAborted();
    const avbryt = () => {
      clearTimeout(tidtaker);
      reject(signal.reason);
    };
    const tidtaker = setTimeout(() => {
      signal.removeEventListener('abort', avbryt);
      resolve();
    }, ms);
    signal.addEventListener('abort', avbryt, { once: true });
  });
}

/**
 * The provider with one second attempt, with the same text and the same signal,
 * so both attempts share one deadline. When the signal aborts, `signal.reason`
 * is thrown and nothing more is sent.
 */
export function medNyttForsok(provider: AnalysisProvider, pauseMs: number): AnalysisProvider {
  return {
    async analyser(tekst: string, signal: AbortSignal): Promise<unknown> {
      try {
        return await provider.analyser(tekst, signal);
      } catch (err) {
        signal.throwIfAborted();
        if (!(err instanceof LeverandorFeil && FORBIGAENDE.has(err.feiltype))) throw err;
        await vent(pauseMs, signal);
        return provider.analyser(tekst, signal);
      }
    },
  };
}
