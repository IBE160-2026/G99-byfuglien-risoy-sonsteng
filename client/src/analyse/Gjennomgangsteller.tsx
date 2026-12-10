/**
 * «Godkjent · Avvist · Ubehandlet» in the top bar, always visible while a review is
 * active (FR-21). Computed from the review state, not stored on its own. A live
 * region, so a change from 3.5 is announced.
 */
import { telling } from './gjennomgangsberegning';
import type { Behandling } from './gjennomgangstilstand';
import './Gjennomgang.css';

export function Gjennomgangsteller({ behandling }: { behandling: Record<number, Behandling> }) {
  const { godkjent, avvist, ubehandlet } = telling(behandling);
  return (
    <p className="gjennomgangsteller tabular-nums" role="status">
      {`Godkjent ${godkjent} · Avvist ${avvist} · Ubehandlet ${ubehandlet}`}
    </p>
  );
}
