import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { dagerIManed, leggTilDager, leggTilManeder, ukedag } from '../../../../shared/dato';
import './Datovelger.css';

const MANEDER = [
  'januar',
  'februar',
  'mars',
  'april',
  'mai',
  'juni',
  'juli',
  'august',
  'september',
  'oktober',
  'november',
  'desember',
];

const UKEDAGER = [
  ['Ma', 'mandag'],
  ['Ti', 'tirsdag'],
  ['On', 'onsdag'],
  ['To', 'torsdag'],
  ['Fr', 'fredag'],
  ['Lø', 'lørdag'],
  ['Sø', 'søndag'],
] as const;

/** Day offsets for the arrow keys. */
const PILER: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };

interface DatovelgerProps {
  navn: string;
  /** Today as ÅÅÅÅ-MM-DD. */
  idag: string;
  onVelg: (dato: string) => void;
}

/** The weeks of the month of a date, Monday first; null for days outside the month. */
function ukerIManeden(dato: string): (string | null)[][] {
  const forste = `${dato.slice(0, 8)}01`;
  const antall = dagerIManed(Number(dato.slice(0, 4)), Number(dato.slice(5, 7)));
  const celler: (string | null)[] = Array.from({ length: ukedag(forste) }, () => null);
  for (let i = 0; i < antall; i++) celler.push(leggTilDager(forste, i));
  while (celler.length % 7 !== 0) celler.push(null);
  return Array.from({ length: celler.length / 7 }, (_, uke) => celler.slice(uke * 7, uke * 7 + 7));
}

/**
 * The date picker. It always opens on the current month with no date selected;
 * today has focus. Arrow keys move between days and Enter chooses. Esc is
 * handled by the date field.
 *
 * [FORELØPIG] microcopy, awaiting approval (Sebastian): «Forrige måned»,
 * «Neste måned», and «Datovelger for …» / «Åpne datovelger for …» from the
 * date field.
 */
export function Datovelger({ navn, idag, onVelg }: DatovelgerProps) {
  const overskriftId = useId();
  /** The one day that is a tab stop; it also decides which month is shown. */
  const [fokusdato, setFokusdato] = useState(idag);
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

  const ar = Number(fokusdato.slice(0, 4));
  const maned = MANEDER[Number(fokusdato.slice(5, 7)) - 1]!;
  const overskrift = `${maned.charAt(0).toUpperCase()}${maned.slice(1)} ${ar}`;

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
            {UKEDAGER.map(([kort, langt]) => (
              <th key={kort} scope="col" abbr={langt}>
                {kort}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ukerIManeden(fokusdato).map((uke, ukenr) => (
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
