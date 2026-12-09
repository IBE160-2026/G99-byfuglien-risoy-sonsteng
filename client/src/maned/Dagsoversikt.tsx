/**
 * The day overview (UX-DR21): every activity of one day, in the month view under
 * the grid. It is not a modal and holds no focus. Which day is open, and where
 * focus goes, is up to Manedsvisning.
 */
import { useId, type Ref } from 'react';
import type { Aktivitet } from '../../../shared/api';
import type { ApneAktivitet } from '../aktivitet/apneAktivitet';
import { stoppHoldtEnter } from '../felles/stoppHoldtEnter';
import { dagsoversiktOverskrift, radDetaljer, radNavn } from './dagsoversiktTekst';
import './Dagsoversikt.css';

export interface DagsoversiktEgenskaper {
  dato: string;
  /** The activities of the day, in the order of the grid. */
  aktiviteter: readonly Aktivitet[];
  overskriftRef: Ref<HTMLHeadingElement>;
  onApneAktivitet: ApneAktivitet;
  onLukk: () => void;
}

export function Dagsoversikt({ dato, aktiviteter, overskriftRef, onApneAktivitet, onLukk }: DagsoversiktEgenskaper) {
  const overskriftId = useId();
  return (
    <section className="dagsoversikt" aria-labelledby={overskriftId}>
      {/* Focusable by script only: it is not a tab stop. data-fokusmaal lets other
          parts of the month view find it when their own return target is gone. */}
      <h2
        className="dagsoversikt__tittel section-title tabular-nums"
        id={overskriftId}
        ref={overskriftRef}
        tabIndex={-1}
        data-fokusmaal="dagsoversikt"
      >
        {dagsoversiktOverskrift(dato, aktiviteter.length)}
      </h2>
      <ul className="dagsoversikt__liste">
        {aktiviteter.map((aktivitet) => (
          <li key={aktivitet.id}>
            <button
              type="button"
              className="dagsoversikt__rad"
              aria-label={radNavn(aktivitet)}
              onKeyDown={stoppHoldtEnter}
              onClick={(e) => onApneAktivitet(aktivitet.id, e.currentTarget)}
            >
              <span className="dagsoversikt__radtittel">{aktivitet.tittel}</span>
              <span className="dagsoversikt__detaljer metadata tabular-nums">{radDetaljer(aktivitet)}</span>
            </button>
          </li>
        ))}
      </ul>
      <div className="dagsoversikt__handlinger">
        <button type="button" className="button button--secondary" onClick={onLukk}>
          Lukk
        </button>
      </div>
    </section>
  );
}
