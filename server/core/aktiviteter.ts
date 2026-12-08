/** Operations on activities (FR-1, FR-2, FR-4 to FR-7). Knows only the PlanStore port. */
import { randomUUID } from 'node:crypto';
import type { Aktivitet, AktivitetInput } from '../../shared/api';
import { rensTekst } from '../../shared/tekst';
import { valider, type Feltstatuser } from '../../shared/valider';
import type { PlanStore } from './plan-store';

/** One or more fields must be fixed (VALIDATION_FAILED). */
export class ValideringsFeil extends Error {
  override name = 'ValideringsFeil';

  constructor(readonly feltstatus: Feltstatuser) {
    super('Aktiviteten har felt som må rettes.');
  }
}

export function hentAktiviteter(store: PlanStore): Promise<Aktivitet[]> {
  return store.list();
}

/**
 * Validates with valider() and builds a new activity with exactly the stored
 * fields and an id made by the server. Notes are normalised with rensTekst()
 * and never shortened. Nothing is stored.
 */
export function byggAktivitet(input: AktivitetInput, lagId: () => string = randomUUID): Aktivitet {
  const felter: AktivitetInput = { ...input, merknader: rensTekst(input.merknader) };
  const resultat = valider(felter);
  if (!resultat.gyldig) throw new ValideringsFeil(resultat.feltstatus);

  return {
    id: lagId(),
    tittel: felter.tittel,
    ansvarsomrade: felter.ansvarsomrade,
    startdato: felter.startdato,
    sluttdato: felter.sluttdato,
    kategori: felter.kategori,
    merknader: felter.merknader,
  };
}

/** Builds one activity with byggAktivitet() and stores it. */
export async function opprettAktivitet(
  store: PlanStore,
  input: AktivitetInput,
  lagId: () => string = randomUUID,
): Promise<Aktivitet> {
  const aktivitet = byggAktivitet(input, lagId);
  return store.endre((aktiviteter) => ({ aktiviteter: [...aktiviteter, aktivitet], resultat: aktivitet }));
}

/** No activity in the plan has the id (NOT_FOUND). */
export class FinnesIkkeFeil extends Error {
  override name = 'FinnesIkkeFeil';

  /** `handling` is what could not be done; the answer to the user depends on it. */
  constructor(readonly handling: 'lagring' | 'sletting' = 'lagring') {
    super('Aktiviteten finnes ikke i planen.');
  }
}

/**
 * Replaces all fields of the activity with the id, which is kept (FR-4). The
 * input is checked before the lookup. Throws FinnesIkkeFeil inside the change,
 * so nothing is written then.
 */
export async function oppdaterAktivitet(store: PlanStore, id: string, input: AktivitetInput): Promise<Aktivitet> {
  const aktivitet = byggAktivitet(input, () => id);
  return store.endre((aktiviteter) => {
    if (!aktiviteter.some((a) => a.id === id)) throw new FinnesIkkeFeil();
    return { aktiviteter: aktiviteter.map((a) => (a.id === id ? aktivitet : a)), resultat: aktivitet };
  });
}

/**
 * Removes the activity with the id (FR-5). Throws FinnesIkkeFeil inside the
 * change, so nothing is written then.
 */
export async function slettAktivitet(store: PlanStore, id: string): Promise<void> {
  await store.endre((aktiviteter) => {
    const igjen = aktiviteter.filter((a) => a.id !== id);
    if (igjen.length === aktiviteter.length) throw new FinnesIkkeFeil('sletting');
    return { aktiviteter: igjen, resultat: undefined };
  });
}
