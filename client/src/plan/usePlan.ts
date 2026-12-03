/** The plan as App holds it: fetched once, then replaced as a whole. */
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Aktivitet } from '../../../shared/api';
import type { Feilkode } from '../../../shared/feilkoder';
import { hentPlan, type Henteutfall } from './hentPlan';

export type Plantilstand =
  | { status: 'henter' }
  | { status: 'klar'; aktiviteter: Aktivitet[] }
  | { status: 'feil'; code?: Feilkode; message?: string };

function fraUtfall(utfall: Henteutfall): Plantilstand {
  if (utfall.utfall === 'hentet') return { status: 'klar', aktiviteter: utfall.aktiviteter };
  return { status: 'feil', code: utfall.code, message: utfall.message };
}

export function usePlan() {
  const [plan, setPlan] = useState<Plantilstand>({ status: 'henter' });
  // One call per instance. The ref survives the repeated effect in StrictMode,
  // so the second run listens to the same call instead of making a new one.
  const kall = useRef<Promise<Henteutfall> | undefined>(undefined);

  useEffect(() => {
    let aktiv = true;
    kall.current ??= hentPlan();
    void kall.current.then((utfall) => {
      // A plan set from outside while waiting is newer than this answer.
      if (aktiv) setPlan((forrige) => (forrige.status === 'henter' ? fraUtfall(utfall) : forrige));
    });
    return () => {
      aktiv = false;
    };
  }, []);

  /** Replaces the whole plan, for example after a change has been saved. */
  const settAktiviteter = useCallback((aktiviteter: Aktivitet[]) => {
    setPlan({ status: 'klar', aktiviteter });
  }, []);

  return { plan, settAktiviteter };
}
