/** Completing a review: the approved activities are stored together (FR-25, FR-26, NFR-1). */
import { randomUUID } from 'node:crypto';
import type { Aktivitet, AktivitetInput } from '../../shared/api';
import type { Feltstatuser } from '../../shared/valider';
import { byggAktivitet, ValideringsFeil } from './aktiviteter';
import type { PlanStore } from './plan-store';

export interface AktivitetFeil {
  /** 0-based position in the request. */
  indeks: number;
  feltstatus: Feltstatuser;
}

/** One or more activities have fields that must be fixed. Thrown before anything is stored. */
export class FullforingsFeil extends Error {
  override name = 'FullforingsFeil';

  constructor(readonly feil: readonly AktivitetFeil[]) {
    super('Noen av aktivitetene har felt som må rettes.');
  }
}

/** Builds every activity, and collects the errors from all of them before giving up. */
function byggAlle(inputs: readonly AktivitetInput[], lagId: () => string): Aktivitet[] {
  const nye: Aktivitet[] = [];
  const feil: AktivitetFeil[] = [];
  inputs.forEach((input, indeks) => {
    try {
      nye.push(byggAktivitet(input, lagId));
    } catch (err) {
      if (!(err instanceof ValideringsFeil)) throw err;
      feil.push({ indeks, feltstatus: err.feltstatus });
    }
  });
  if (feil.length > 0) throw new FullforingsFeil(feil);
  return nye;
}

/**
 * Builds every activity with the same rules as for a single one, and adds them
 * after the existing ones in one PlanStore operation. An empty list does not
 * touch the plan.
 */
export async function fullforGjennomgang(
  store: PlanStore,
  inputs: readonly AktivitetInput[],
  lagId: () => string = randomUUID,
): Promise<Aktivitet[]> {
  const nye = byggAlle(inputs, lagId);
  if (nye.length === 0) return nye;
  // The new plan is built only from the plan endre() passes in, so activities
  // saved while this call waited in the queue are kept.
  return store.endre((aktiviteter) => ({ aktiviteter: [...aktiviteter, ...nye], resultat: nye }));
}
