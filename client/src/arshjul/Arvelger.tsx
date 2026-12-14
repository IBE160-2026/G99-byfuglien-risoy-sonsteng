/** Calendar year picker in the top bar: «‹ 2025 | 2026 | 2027 ›» (UX-DR16, Story 3.11 UX-01, P01), with no limits. One button per direction (arrow and year together): one tab stop each. */
import { Chevron } from '../felles/Chevron';
import '../felles/Periodeknapp.css';
import './Arvelger.css';

export interface ArvelgerEgenskaper {
  valgtAr: number;
  onByttAr: (ar: number) => void;
}

export function Arvelger({ valgtAr, onByttAr }: ArvelgerEgenskaper) {
  const forrige = valgtAr - 1;
  const neste = valgtAr + 1;
  // The keys name the position, not the year, so the focus stays on the same
  // button after a change; it then shows the next year in the row.
  // The accessible name contains the visible year; the arrow is decoration.
  return (
    <nav className="arvelger" aria-label="Kalenderår">
      <button
        key="forrige"
        type="button"
        className="arvelger__knapp periodeknapp"
        aria-label={`Forrige kalenderår, ${forrige}`}
        onClick={() => onByttAr(forrige)}
      >
        <Chevron retning="venstre" />
        <span>{forrige}</span>
      </button>
      <span key="skille-forrige" className="arvelger__skille" aria-hidden="true">
        |
      </span>
      <span key="valgt" className="arvelger__valgt" aria-current="page">
        {valgtAr}
      </span>
      <span key="skille-neste" className="arvelger__skille" aria-hidden="true">
        |
      </span>
      <button
        key="neste"
        type="button"
        className="arvelger__knapp periodeknapp"
        aria-label={`Neste kalenderår, ${neste}`}
        onClick={() => onByttAr(neste)}
      >
        <span>{neste}</span>
        <Chevron retning="hoyre" />
      </button>
    </nav>
  );
}
