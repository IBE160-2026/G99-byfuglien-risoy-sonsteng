/** Calendar year picker in the top bar: «‹ 2025 | 2026 | 2027 ›» (UX-DR16, Story 3.11 UX-01), with no limits. One button per direction (arrow and year together): one tab stop each. */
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
        className="arvelger__knapp"
        aria-label={`Forrige kalenderår, ${forrige}`}
        onClick={() => onByttAr(forrige)}
      >
        <span aria-hidden="true">‹ </span>
        {forrige}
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
        className="arvelger__knapp"
        aria-label={`Neste kalenderår, ${neste}`}
        onClick={() => onByttAr(neste)}
      >
        {neste}
        <span aria-hidden="true"> ›</span>
      </button>
    </nav>
  );
}
