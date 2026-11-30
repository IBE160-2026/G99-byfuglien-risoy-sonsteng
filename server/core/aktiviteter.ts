/** Operations on activities (FR-1, FR-2, FR-6, FR-7). Knows only the PlanStore port. */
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
 * Validates with valider() and stores a new activity with an id made by the
 * server. Notes are normalised with rensTekst() and never shortened.
 */
export async function opprettAktivitet(
  store: PlanStore,
  input: AktivitetInput,
  lagId: () => string = randomUUID,
): Promise<Aktivitet> {
  const felter: AktivitetInput = { ...input, merknader: rensTekst(input.merknader) };
  const resultat = valider(felter);
  if (!resultat.gyldig) throw new ValideringsFeil(resultat.feltstatus);

  const aktivitet: Aktivitet = {
    id: lagId(),
    tittel: felter.tittel,
    ansvarsomrade: felter.ansvarsomrade,
    startdato: felter.startdato,
    sluttdato: felter.sluttdato,
    kategori: felter.kategori,
    merknader: felter.merknader,
  };
  return store.endre((aktiviteter) => ({ aktiviteter: [...aktiviteter, aktivitet], resultat: aktivitet }));
}
