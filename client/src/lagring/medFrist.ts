import { KLIENT_FRIST_MS } from '../../../shared/grenser';

/**
 * Runs a call with the client deadline. When it expires, the wait is aborted and
 * `vedFrist` is the result, even if the call never settles. `arbeid` must not
 * reject.
 */
export async function medFrist<T>(arbeid: (signal: AbortSignal) => Promise<T>, vedFrist: T): Promise<T> {
  const avbryter = new AbortController();
  let tidtaker: ReturnType<typeof setTimeout> | undefined;
  const frist = new Promise<T>((resolve) => {
    tidtaker = setTimeout(() => {
      resolve(vedFrist);
      avbryter.abort();
    }, KLIENT_FRIST_MS);
  });
  try {
    return await Promise.race([arbeid(avbryter.signal), frist]);
  } finally {
    clearTimeout(tidtaker);
  }
}
