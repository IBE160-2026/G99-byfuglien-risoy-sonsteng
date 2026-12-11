/**
 * The review indicator in F1 and F2 (Story 3.6): full width under the top bar,
 * cannot be closed. The text is in a live region that exists before the text is
 * set, so a change of N is announced.
 */
import { Statusomrade } from '../felles/Statusomrade';
import { telling } from './gjennomgangsberegning';
import type { Behandling } from './gjennomgangstilstand';
import './Gjennomgangsindikator.css';

export interface GjennomgangsindikatorEgenskaper {
  behandling: Record<number, Behandling>;
  onGaTil: () => void;
}

export function Gjennomgangsindikator({ behandling, onGaTil }: GjennomgangsindikatorEgenskaper) {
  const { godkjent, avvist, ubehandlet } = telling(behandling);
  const antall = godkjent + avvist + ubehandlet;
  return (
    <div className="gjennomgangsindikator">
      {/* [FORELØPIG] */}
      <Statusomrade
        className="gjennomgangsindikator__tekst tabular-nums"
        tekst={`Gjennomgang pågår: ${ubehandlet} av ${antall} forslag gjenstår`}
      />
      <button type="button" className="button button--secondary" onClick={onGaTil}>
        Gå til gjennomgangen
      </button>
    </div>
  );
}
