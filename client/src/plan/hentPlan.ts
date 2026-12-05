/**
 * Fetches the whole plan with GET /api/activities (AD-17), with a client
 * deadline. Every way of not getting the plan ends in «feil»; the server's code
 * and message are included when its error answer can be read. Never rejects and
 * never repeats the call.
 */
import { AktiviteterSvar, FeilSvar, type Aktivitet } from '../../../shared/api';
import type { Feilkode } from '../../../shared/feilkoder';
import { HENTE_FRIST_MS } from '../../../shared/grenser';

export type Henteutfall =
  | { utfall: 'hentet'; aktiviteter: Aktivitet[] }
  | { utfall: 'feil'; code?: Feilkode; message?: string };

const MISLYKTES: Henteutfall = { utfall: 'feil' };

/** Rejects when there is no answer or the body is not JSON. */
async function hentOgTolk(signal: AbortSignal): Promise<Henteutfall> {
  const res = await fetch('/api/activities', { cache: 'no-store', signal });
  const kropp: unknown = await res.json();
  if (res.status === 200) {
    const plan = AktiviteterSvar.safeParse(kropp);
    return plan.success ? { utfall: 'hentet', aktiviteter: plan.data.aktiviteter } : MISLYKTES;
  }
  const feil = FeilSvar.safeParse(kropp);
  return feil.success ? { utfall: 'feil', code: feil.data.code, message: feil.data.message } : MISLYKTES;
}

export async function hentPlan(): Promise<Henteutfall> {
  const avbryter = new AbortController();
  let tidtaker: ReturnType<typeof setTimeout> | undefined;
  // The deadline settles the result itself, so it holds even if the call never does.
  const frist = new Promise<Henteutfall>((resolve) => {
    tidtaker = setTimeout(() => {
      resolve(MISLYKTES);
      avbryter.abort();
    }, HENTE_FRIST_MS);
  });
  try {
    return await Promise.race([hentOgTolk(avbryter.signal).catch(() => MISLYKTES), frist]);
  } finally {
    clearTimeout(tidtaker);
  }
}
