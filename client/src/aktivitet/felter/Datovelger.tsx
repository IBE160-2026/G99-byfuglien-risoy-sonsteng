import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import {
  bererManed,
  forsteDagIManed,
  leggTilDager,
  leggTilManeder,
  manedFor,
  ukerIManed,
  type Maned,
} from '../../../../shared/dato';
import { manedsnavn, manedstittel } from '../../felles/manednavn';
import { UKEDAGNAVN } from '../../felles/ukedagnavn';
import './Datovelger.css';

/** The column headings; the full names are what a screen reader may use. */
const KORTE_UKEDAGER = ['Ma', 'Ti', 'On', 'To', 'Fr', 'Lø', 'Sø'];

/** Day offsets for the arrow keys. */
const PILER: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };

interface DatovelgerProps {
  navn: string;
  /** Today as ÅÅÅÅ-MM-DD. */
  idag: string;
  /** The date in the field, when valid (ÅÅÅÅ-MM-DD); the picker opens on it. */
  startdato?: string;
  /** The month the picker opens on without it; the month of today without both. */
  startmaned?: Maned;
  onVelg: (dato: string) => void;
}

/** The rows of the picker: the weeks of the month, with null for the days outside it. */
function dagrader({ ar, maned }: Maned): (string | null)[][] {
  return ukerIManed(ar, maned).map(({ dager }) => dager.map((dato) => (bererManed(dato, dato, ar, maned) ? dato : null)));
}

/** The day that has focus when the picker opens: the field's date, else today if it is in the month shown, otherwise the 1st. */
function forsteFokus(idag: string, startdato: string | undefined, startmaned: Maned | undefined): string {
  if (startdato !== undefined) return startdato;
  if (startmaned === undefined || bererManed(idag, idag, startmaned.ar, startmaned.maned)) return idag;
  return forsteDagIManed(startmaned.ar, startmaned.maned);
}

/**
 * The date picker. It opens on the month of the field's date, with focus on
 * that date; without a valid date on the current month, or on the start month
 * it is given (the month shown in the month view, UX-DR24), where today has
 * focus if it is in that month, otherwise the 1st. No date is selected. Arrow keys move
 * between days and Enter chooses. Esc is handled by the date field.
 *
 * [FORELØPIG] microcopy, awaiting approval (Sebastian): «Forrige måned»,
 * «Neste måned», and «Datovelger for …» / «Åpne datovelger for …» from the
 * date field.
 */
export function Datovelger({ navn, idag, startdato, startmaned, onVelg }: DatovelgerProps) {
  const overskriftId = useId();
  /** The one day that is a tab stop; it also decides which month is shown. */
  const [fokusdato, setFokusdato] = useState(() => forsteFokus(idag, startdato, startmaned));
  const flyttFokus = useRef(true);
  const rutenettRef = useRef<HTMLTableElement>(null);

  function fokuserDag(dato: string) {
    rutenettRef.current?.querySelector<HTMLElement>(`[data-dato="${dato}"]`)?.focus();
  }

  useEffect(() => {
    if (!flyttFokus.current) return;
    flyttFokus.current = false;
    fokuserDag(fokusdato);
  }, [fokusdato]);

  const vist = manedFor(fokusdato);
  const ar = vist.ar;
  const maned = manedsnavn(vist.maned);
  const overskrift = manedstittel(vist);

  function vedTast(e: KeyboardEvent, dato: string) {
    const forskyvning = PILER[e.key];
    if (forskyvning !== undefined) {
      // With these keys the arrows are shortcuts of the browser or the system.
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      const mal = leggTilDager(dato, forskyvning);
      // The tab stop may be there already; then nothing is rendered anew.
      if (mal === fokusdato) {
        fokuserDag(mal);
      } else {
        flyttFokus.current = true;
        setFokusdato(mal);
      }
    } else if (e.key === 'Enter') {
      // Also keeps the browser from clicking or submitting afterwards.
      e.preventDefault();
      // A held Enter, for example the one that opened the picker, chooses nothing.
      if (!e.repeat) onVelg(dato);
    }
  }

  return (
    <div
      className="datovelger"
      role="group"
      aria-label={navn}
      onMouseDown={(e) => {
        // A press beside the buttons must not move focus out of the date field and close the picker.
        if (!(e.target as Element).closest('button')) e.preventDefault();
      }}
    >
      <div className="datovelger__hode">
        <button
          type="button"
          className="button button--secondary"
          aria-label="Forrige måned"
          onClick={() => setFokusdato(leggTilManeder(fokusdato, -1))}
        >
          <span aria-hidden="true">◀</span>
        </button>
        <span className="datovelger__maned" id={overskriftId} aria-live="polite">
          {overskrift}
        </span>
        <button
          type="button"
          className="button button--secondary"
          aria-label="Neste måned"
          onClick={() => setFokusdato(leggTilManeder(fokusdato, 1))}
        >
          <span aria-hidden="true">▶</span>
        </button>
      </div>
      <table className="datovelger__rutenett tabular-nums" role="grid" aria-labelledby={overskriftId} ref={rutenettRef}>
        <thead>
          <tr>
            {KORTE_UKEDAGER.map((kort, indeks) => (
              <th key={kort} scope="col" abbr={UKEDAGNAVN[indeks]}>
                {kort}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {dagrader(vist).map((uke, ukenr) => (
            <tr key={ukenr}>
              {uke.map((dato, i) => (
                <td key={dato ?? `tom-${i}`}>
                  {dato !== null && (
                    <button
                      type="button"
                      className="datovelger__dag"
                      data-dato={dato}
                      tabIndex={dato === fokusdato ? 0 : -1}
                      aria-current={dato === idag ? 'date' : undefined}
                      aria-label={`${Number(dato.slice(8))}. ${maned} ${ar}`}
                      onClick={() => onVelg(dato)}
                      onKeyDown={(e) => vedTast(e, dato)}
                    >
                      {Number(dato.slice(8))}
                    </button>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
