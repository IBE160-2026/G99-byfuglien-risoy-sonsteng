/**
 * The review status under the heading of F7 (FR-21; Story 3.11, P08): «✓ 8 godkjent · ✕ 4 avvist · ○ 0 ubehandlet ·
 * 12 av 12 behandlet» and a thin progress bar under it. Visible all the time while the review is active. Computed
 * from the review state, never stored on its own: the bar is drawn from the same counts as the text and is hidden
 * from screen readers, as the text says all of it. Not a live region: the message of the last choice is the one
 * announcement (UX-09), so nothing is read twice.
 */
import { Behandlingsikon } from './Behandlingsikon';
import { telling } from './gjennomgangsberegning';
import type { Behandling } from './gjennomgangstilstand';
import './Gjennomgang.css';

export function Gjennomgangsteller({ behandling }: { behandling: Record<number, Behandling> }) {
  const { godkjent, avvist, ubehandlet } = telling(behandling);
  const totalt = godkjent + avvist + ubehandlet;
  // The separators are for screen readers only; the gaps between the parts are drawn by the layout.
  const skille = <span className="visuelt-skjult"> · </span>;
  return (
    <div className="gjennomgangsteller">
      <p className="gjennomgangsteller__tekst tabular-nums">
        <span className="behandlingsstatus behandlingsstatus--godkjent">
          <Behandlingsikon type="godkjent" />
          {`${godkjent} godkjent`}
        </span>
        {skille}
        <span className="behandlingsstatus behandlingsstatus--avvist">
          <Behandlingsikon type="avvist" />
          {`${avvist} avvist`}
        </span>
        {skille}
        <span className="behandlingsstatus behandlingsstatus--ubehandlet">
          <Behandlingsikon type="ubehandlet" />
          {`${ubehandlet} ubehandlet`}
        </span>
        {skille}
        <span className="gjennomgangsteller__antall">{`${godkjent + avvist} av ${totalt} behandlet`}</span>
      </p>
      {/* The bar: green for approved, red for rejected, neutral grey for what is left. */}
      <div className="gjennomgangsteller__fremdrift" aria-hidden="true">
        {godkjent > 0 && <span className="gjennomgangsteller__del gjennomgangsteller__del--godkjent" style={{ flexGrow: godkjent }} />}
        {avvist > 0 && <span className="gjennomgangsteller__del gjennomgangsteller__del--avvist" style={{ flexGrow: avvist }} />}
        {ubehandlet > 0 && <span className="gjennomgangsteller__del gjennomgangsteller__del--ubehandlet" style={{ flexGrow: ubehandlet }} />}
      </div>
    </div>
  );
}
