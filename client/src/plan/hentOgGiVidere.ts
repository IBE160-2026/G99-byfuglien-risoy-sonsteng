import { hentPlan, type Henteutfall } from './hentPlan';
import type { Aktivitet } from '../../../shared/api';

/**
 * Called just before a fetch of the plan is started; the fetched plan is given
 * to the returned function, so the owner of the plan can drop an outdated answer
 * (usePlan.ts).
 */
export type StartHenting = () => (aktiviteter: Aktivitet[]) => void;

/** Fetches the plan and passes it on, also if the caller is gone meanwhile. */
export async function hentOgGiVidere(startHenting: StartHenting): Promise<Henteutfall> {
  const motta = startHenting();
  const henting = await hentPlan();
  if (henting.utfall === 'hentet') motta(henting.aktiviteter);
  return henting;
}
