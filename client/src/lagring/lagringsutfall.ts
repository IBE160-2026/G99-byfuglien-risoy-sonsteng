/**
 * Save outcomes (Story 1.5; reused by editing, deletion and the review commit).
 *
 * A write call ends in one of three ways:
 * - saved: the expected status with a readable body;
 * - confirmed failure: the server answered VALIDATION_FAILED, NOT_FOUND,
 *   STORE_CORRUPT or STORE_WRITE_FAILED, or rejected the body as too large
 *   (413). Nothing is saved;
 * - unknown: no or unreadable answer, INTERNAL_ERROR, an unexpected status or
 *   an expired deadline. The change may be saved, or be saved later.
 *
 * Nothing here repeats a call. After an unknown outcome the caller fetches the
 * plan and compares it with the plan it had before the call.
 */
import type { z } from 'zod';
import { Aktivitet, AktiviteterSvar, FeilSvar, FeltfeilDetaljer, type AktivitetInput } from '../../../shared/api';
import type { Feilkode } from '../../../shared/feilkoder';
import { LAGRING_FRIST_MS } from '../../../shared/grenser';
import { rensTekst } from '../../../shared/tekst';
import { FELTNAVN } from '../../../shared/valider';

/** Codes that guarantee nothing was saved. INTERNAL_ERROR is deliberately not one of them. */
const BEKREFTENDE_KODER: readonly Feilkode[] = ['VALIDATION_FAILED', 'NOT_FOUND', 'STORE_CORRUPT', 'STORE_WRITE_FAILED'];

export interface BekreftetFeil {
  utfall: 'bekreftet-feil';
  status: number;
  /** Missing only for a 413 without a readable body. */
  code?: Feilkode;
  message?: string;
  /** Field details from VALIDATION_FAILED; empty when there are none. */
  felt: FeltfeilDetaljer['felt'];
}

export type Skriveutfall<T> = { utfall: 'lagret'; svar: T } | BekreftetFeil | { utfall: 'ukjent' };

export type Henteutfall = { utfall: 'hentet'; aktiviteter: Aktivitet[] } | { utfall: 'feil'; message?: string };

export interface Skrivekall<T> {
  url: string;
  metode: 'POST' | 'PUT' | 'DELETE';
  /** Sent as JSON; omitted for calls without a body. */
  kropp?: unknown;
  forventetStatus: number;
  /** The shape of a successful answer. An empty body is checked as undefined. */
  svarskjema: z.ZodType<T>;
}

/**
 * Runs a call with a client deadline. When the deadline expires, the wait is
 * aborted and `vedFrist` is the result, even if the call never settles.
 * `arbeid` must not reject.
 */
async function medFrist<T>(arbeid: (signal: AbortSignal) => Promise<T>, vedFrist: T): Promise<T> {
  const avbryter = new AbortController();
  let tidtaker: ReturnType<typeof setTimeout> | undefined;
  const frist = new Promise<T>((resolve) => {
    tidtaker = setTimeout(() => {
      resolve(vedFrist);
      avbryter.abort();
    }, LAGRING_FRIST_MS);
  });
  try {
    return await Promise.race([arbeid(avbryter.signal), frist]);
  } finally {
    clearTimeout(tidtaker);
  }
}

/** The body as JSON, undefined when empty. Throws when it cannot be read or parsed. */
async function lesKropp(res: Response): Promise<unknown> {
  const tekst = await res.text();
  return tekst === '' ? undefined : (JSON.parse(tekst) as unknown);
}

/** The server's error answer, or undefined when the body is not one. */
async function lesFeilsvar(res: Response): Promise<FeilSvar | undefined> {
  try {
    return FeilSvar.safeParse(await lesKropp(res)).data;
  } catch {
    return undefined;
  }
}

async function klassifiser<T>(res: Response, kall: Skrivekall<T>): Promise<Skriveutfall<T>> {
  if (res.status === kall.forventetStatus) {
    const svar = kall.svarskjema.safeParse(await lesKropp(res));
    return svar.success ? { utfall: 'lagret', svar: svar.data } : { utfall: 'ukjent' };
  }
  if (res.ok) return { utfall: 'ukjent' };

  const feil = await lesFeilsvar(res);
  if (res.status !== 413 && (feil === undefined || !BEKREFTENDE_KODER.includes(feil.code))) {
    return { utfall: 'ukjent' };
  }
  const detaljer = feil?.code === 'VALIDATION_FAILED' ? FeltfeilDetaljer.safeParse(feil.details).data : undefined;
  return {
    utfall: 'bekreftet-feil',
    status: res.status,
    ...(feil && { code: feil.code, message: feil.message }),
    felt: detaljer?.felt ?? {},
  };
}

/** One write call, never repeated. Never rejects. */
export function utforSkriving<T>(kall: Skrivekall<T>): Promise<Skriveutfall<T>> {
  const ukjent: Skriveutfall<T> = { utfall: 'ukjent' };
  return medFrist(async (signal) => {
    try {
      const res = await fetch(kall.url, {
        method: kall.metode,
        ...(kall.kropp !== undefined && {
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(kall.kropp),
        }),
        signal,
      });
      return await klassifiser(res, kall);
    } catch {
      return ukjent;
    }
  }, ukjent);
}

/** Fetches the whole plan, with the same deadline. Never rejects. */
export function hentPlan(): Promise<Henteutfall> {
  const mislyktes: Henteutfall = { utfall: 'feil' };
  return medFrist<Henteutfall>(async (signal) => {
    try {
      const res = await fetch('/api/activities', { cache: 'no-store', signal });
      if (res.status !== 200) {
        const feil = await lesFeilsvar(res);
        return feil ? { utfall: 'feil', message: feil.message } : mislyktes;
      }
      const plan = AktiviteterSvar.safeParse(await lesKropp(res));
      return plan.success ? { utfall: 'hentet', aktiviteter: plan.data.aktiviteter } : mislyktes;
    } catch {
      return mislyktes;
    }
  }, mislyktes);
}

export type Opprettingsavklaring =
  | { utfall: 'lagret'; aktivitet: Aktivitet }
  | { utfall: 'ikke-funnet' }
  | { utfall: 'uavklart' };

function likeFelt(a: AktivitetInput, b: AktivitetInput): boolean {
  return FELTNAVN.every((felt) => rensTekst(a[felt]) === rensTekst(b[felt]));
}

/**
 * Decides what happened to a new activity after an unknown outcome.
 * - lagret: exactly one new id has the submitted fields (compared after rensTekst).
 * - ikke-funnet: no new id has them and the plan is otherwise unchanged. It only
 *   says the activity is not in the plan now, not that saving failed.
 * - uavklart: every other case, including an unknown plan before the call.
 */
export function avklarOppretting(
  forrige: readonly Aktivitet[] | null,
  etter: readonly Aktivitet[],
  innsendt: AktivitetInput,
): Opprettingsavklaring {
  if (forrige === null) return { utfall: 'uavklart' };

  const forrigeEtterId = new Map(forrige.map((a) => [a.id, a]));
  const nye = etter.filter((a) => !forrigeEtterId.has(a.id));
  const treff = nye.filter((a) => likeFelt(a, innsendt));
  const [funnet] = treff;
  if (funnet !== undefined && treff.length === 1) return { utfall: 'lagret', aktivitet: funnet };

  const uendret =
    nye.length === 0 &&
    etter.length === forrige.length &&
    etter.every((a) => {
      const gammel = forrigeEtterId.get(a.id);
      return gammel !== undefined && likeFelt(gammel, a);
    });
  return uendret ? { utfall: 'ikke-funnet' } : { utfall: 'uavklart' };
}
