/**
 * Story 3.11, UX-08: when F7 goes to F8 by itself. Kept apart from the rest of the review logic so the
 * change can be reverted as one commit.
 *
 * It happens when a choice («Godkjenn» or «Avvis») takes the last unprocessed suggestion, and no approved
 * suggestion has a field that must be fixed. Editing a field or changing an earlier choice never makes the
 * number of unprocessed suggestions go from more than 0 to 0, so only a choice can trigger it.
 */
import { hindringer } from '../fullforing/regler';
import { tilGjennomgangForslag } from './gjennomgangsberegning';
import type { GjennomgangTilstand } from './gjennomgangstilstand';

export function skalGaTilOppsummering(fra: GjennomgangTilstand, til: GjennomgangTilstand): boolean {
  const ubehandletFor = hindringer(tilGjennomgangForslag(fra)).ubehandlet;
  const etter = hindringer(tilGjennomgangForslag(til));
  return ubehandletFor > 0 && etter.ubehandlet === 0 && etter.medFeil === 0;
}
