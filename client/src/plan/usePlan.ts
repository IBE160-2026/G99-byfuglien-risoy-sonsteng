/** The plan as App holds it: fetched once at startup, then replaced as a whole. */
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
  /** Numbers fetches by when they start and changes by when they happen. */
  const teller = useRef(0);
  /** The number of the fetch or change that the shown plan comes from. */
  const vist = useRef(0);

  /** Shows a plan, unless the one shown comes from a later fetch or change. */
  const vis = useCallback((nummer: number, aktiviteter: Aktivitet[]) => {
    if (nummer < vist.current) return;
    vist.current = nummer;
    setPlan({ status: 'klar', aktiviteter });
  }, []);

  /**
   * Call just before a fetch is started, and give the fetched plan to the
   * returned function. An answer that is outdated by then is dropped.
   */
  const startHenting = useCallback(() => {
    const nummer = ++teller.current;
    return (aktiviteter: Aktivitet[]) => vis(nummer, aktiviteter);
  }, [vis]);

  /** Replaces the whole plan after a change, for example a saved activity. */
  const settAktiviteter = useCallback((aktiviteter: Aktivitet[]) => vis(++teller.current, aktiviteter), [vis]);

  // One call per instance. The ref survives the repeated effect in StrictMode,
  // so the second run listens to the same call instead of making a new one.
  const oppstart = useRef<{ motta: (aktiviteter: Aktivitet[]) => void; svar: Promise<Henteutfall> } | undefined>(undefined);

  useEffect(() => {
    let aktiv = true;
    oppstart.current ??= { motta: startHenting(), svar: hentPlan() };
    const { motta, svar } = oppstart.current;
    void svar.then((utfall) => {
      if (!aktiv) return;
      if (utfall.utfall === 'hentet') motta(utfall.aktiviteter);
      // A failure never replaces a plan that has been shown meanwhile.
      else setPlan((forrige) => (forrige.status === 'henter' ? fraUtfall(utfall) : forrige));
    });
    return () => {
      aktiv = false;
    };
  }, [startHenting]);

  return { plan, settAktiviteter, startHenting };
}
