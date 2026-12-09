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
 * plan with hentPlan() and compares it with the plan it had before the call.
 */
import type { z } from 'zod';
import { FeilSvar, FeltfeilDetaljer, type Aktivitet, type AktivitetInput } from '../../../shared/api';
import type { Feilkode } from '../../../shared/feilkoder';
import { rensTekst } from '../../../shared/tekst';
import { FELTNAVN } from '../../../shared/valider';
import { medFrist } from './medFrist';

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
  /** The server's details as sent (the review commit lists proposals in it); missing when there were none. */
  details?: unknown;
}

export type Skriveutfall<T> = { utfall: 'lagret'; svar: T } | BekreftetFeil | { utfall: 'ukjent' };

export interface Skrivekall<T> {
  url: string;
  metode: 'POST' | 'PUT' | 'DELETE';
  /** Sent as JSON; omitted for calls without a body. */
  kropp?: unknown;
  forventetStatus: number;
  /** The shape of a successful answer. An empty body is checked as undefined. */
  svarskjema: z.ZodType<T>;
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
    ...(feil?.details !== undefined && { details: feil.details }),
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

/** What happened to a write with unknown outcome. */
export type Avklaring =
  | { utfall: 'lagret'; aktivitet: Aktivitet }
  | { utfall: 'ikke-funnet' }
  | { utfall: 'uavklart' };

export function likeFelt(a: AktivitetInput, b: AktivitetInput): boolean {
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
): Avklaring {
  if (forrige === null) return { utfall: 'uavklart' };

  const forrigeEtterId = new Map(forrige.map((a) => [a.id, a]));
  const nye = etter.filter((a) => !forrigeEtterId.has(a.id));
  const treff = nye.filter((a) => likeFelt(a, innsendt));
  const [funnet] = treff;
  if (funnet !== undefined && treff.length === 1) return { utfall: 'lagret', aktivitet: funnet };

  return likPlanBortsettFra(forrige, etter) ? { utfall: 'ikke-funnet' } : { utfall: 'uavklart' };
}

export function likPlanBortsettFra(forrige: readonly Aktivitet[], etter: readonly Aktivitet[]): boolean {
  const forrigeEtterId = new Map(forrige.map((a) => [a.id, a]));
  return (
    etter.length === forrige.length &&
    etter.every((a) => {
      const gammel = forrigeEtterId.get(a.id);
      return gammel !== undefined && likeFelt(gammel, a);
    })
  );
}

/**
 * Decides what happened to a changed activity after an unknown outcome.
 * - lagret: the activity with the id has the submitted fields (compared after rensTekst).
 * - ikke-funnet: the plan, with the activity's old values, is unchanged. It only
 *   says the change is not in the plan now, not that saving failed.
 * - uavklart: every other case: the activity is gone or has other values, the
 *   plan has other changes, or the plan before the call is unknown.
 */
export function avklarRedigering(
  forrige: readonly Aktivitet[] | null,
  etter: readonly Aktivitet[],
  id: string,
  innsendt: AktivitetInput,
): Avklaring {
  const funnet = etter.find((a) => a.id === id);
  if (funnet !== undefined && likeFelt(funnet, innsendt)) return { utfall: 'lagret', aktivitet: funnet };
  const uendret = forrige !== null && funnet !== undefined && likPlanBortsettFra(forrige, etter);
  return uendret ? { utfall: 'ikke-funnet' } : { utfall: 'uavklart' };
}

/** What happened to a deletion with unknown outcome. */
export interface Sletteavklaring {
  utfall: Avklaring['utfall'];
}

/**
 * Decides what happened to a deletion after an unknown outcome. «lagret» means
 * that the deletion is in the plan.
 * - lagret: no activity has the id.
 * - ikke-funnet: the plan, with the activity, is unchanged. It only says the
 *   activity is still there now, not that the deletion failed.
 * - uavklart: every other case: the activity or the plan has other changes, or
 *   the plan before the call is unknown.
 */
export function avklarSletting(
  forrige: readonly Aktivitet[] | null,
  etter: readonly Aktivitet[],
  id: string,
): Sletteavklaring {
  if (!etter.some((a) => a.id === id)) return { utfall: 'lagret' };
  const uendret = forrige !== null && likPlanBortsettFra(forrige, etter);
  return { utfall: uendret ? 'ikke-funnet' : 'uavklart' };
}
