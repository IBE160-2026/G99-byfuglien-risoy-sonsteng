/**
 * The month grid (UX-DR18, UX-DR19, UX-DR22): one row for every ISO 8601 week
 * that touches the month, Monday first, with the days outside the month marked.
 * Each day shows at most two activity blocks and then «+N flere»; which, is
 * worked out in beregnManedsrutenett.ts.
 *
 * It is a table, but the style lays each week out as a CSS grid so that a block
 * can reach over its days and all days of the week share the height of its two
 * lines. The table roles are therefore written out. A block stands in the cell
 * of its first day, which gives the tab order week by week, Monday to Sunday,
 * a day's blocks before its «+N flere».
 */
import { useEffect, useState } from 'react';
import type { Aktivitet } from '../../../shared/api';
import { bererManed, manedFor, ukedag } from '../../../shared/dato';
import type { ApneAktivitet } from '../aktivitet/apneAktivitet';
import { manedOgAr, manedsnavn, manedstittel } from '../felles/manednavn';
import { UKEDAGNAVN, ukedagsnavn } from '../felles/ukedagnavn';
import { Aktivitetsblokk } from './Aktivitetsblokk';
import { beregnManedsrutenett, type Dagberegning } from './beregnManedsrutenett';
import './Manedsrutenett.css';

/** The column headings; the full names are what a screen reader may use. */
const KORTE_UKEDAGER = ['Man', 'Tir', 'Ons', 'Tor', 'Fre', 'Lør', 'Søn'];

/** «+3 flere aktiviteter onsdag 18. mars 2026». The singular «+1 flere aktivitet …» is [FORELØPIG]. */
function flereNavn({ dato, flere }: Dagberegning): string {
  const { ar, maned } = manedFor(dato);
  const aktiviteter = flere === 1 ? 'aktivitet' : 'aktiviteter';
  return `+${flere} flere ${aktiviteter} ${ukedagsnavn(dato)} ${Number(dato.slice(-2))}. ${manedsnavn(maned)} ${ar}`;
}

export interface ManedsrutenettEgenskaper {
  ar: number;
  /** The month, 1–12. */
  maned: number;
  /** The whole fetched plan. */
  aktiviteter: readonly Aktivitet[];
  onApneAktivitet: ApneAktivitet;
  /** «+N flere» was chosen for a day; `utloser` is the button. */
  onApneDag: (dato: string, utloser: HTMLElement) => void;
  /** The date whose day overview is open, if any. */
  apenDato?: string | null;
}

export function Manedsrutenett({
  ar,
  maned,
  aktiviteter,
  onApneAktivitet,
  onApneDag,
  apenDato,
}: ManedsrutenettEgenskaper) {
  // Only activities that touch the calendar month count, not those in the neighbouring months' days (M6-1).
  const tom = !aktiviteter.some((a) => bererManed(a.startdato, a.sluttdato, ar, maned));

  // A status region must exist before its text, or a screen reader may not read it.
  const [montert, setMontert] = useState(false);
  useEffect(() => {
    setMontert(true);
  }, []);

  return (
    <div>
      <p className="manedsrutenett__status" role="status">
        {montert && tom ? `Ingen aktiviteter er lagt inn i ${manedOgAr({ ar, maned })}.` /* [FORELØPIG] */ : ''}
      </p>
      <table className="manedsrutenett tabular-nums" role="table" aria-label={manedstittel({ ar, maned })}>
        <thead role="rowgroup">
          <tr role="row">
            <th scope="col" role="columnheader">
              Uke
            </th>
            {KORTE_UKEDAGER.map((kort, indeks) => (
              <th key={kort} scope="col" role="columnheader" abbr={UKEDAGNAVN[indeks]}>
                {kort}
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup">
          {beregnManedsrutenett(aktiviteter, ar, maned).map(({ uke, dager, blokker }) => (
            <tr key={dager[0]!.dato} role="row">
              <th scope="row" role="rowheader">{`Uke ${uke}`}</th>
              {dager.map((dagen) => {
                const { dato, iManeden, flere } = dagen;
                const dag = Number(dato.slice(-2));
                return (
                  <td
                    key={dato}
                    role="cell"
                    className={`manedsrutenett__dag${iManeden ? '' : ' manedsrutenett__dag--utenfor'}`}
                  >
                    {/* A day outside the month also says which month it is in: «23.2». */}
                    <time className="manedsrutenett__dato" dateTime={dato}>
                      {iManeden ? dag : `${dag}.${manedFor(dato).maned}`}
                    </time>
                    {blokker
                      .filter((b) => b.forste === dato)
                      .map((b) => (
                        <Aktivitetsblokk
                          key={b.aktivitet.id}
                          segment={b}
                          // Both days are in the same week.
                          dager={ukedag(b.siste) - ukedag(b.forste) + 1}
                          onApneAktivitet={onApneAktivitet}
                        />
                      ))}
                    {flere > 0 && (
                      <button
                        type="button"
                        className="manedsrutenett__flere"
                        aria-label={flereNavn(dagen)}
                        aria-expanded={dato === apenDato}
                        onKeyDown={(e) => {
                          // Focus comes back here from the day overview; a held Enter must not open it again.
                          if (e.key === 'Enter' && e.repeat) e.preventDefault();
                        }}
                        onClick={(e) => onApneDag(dato, e.currentTarget)}
                      >
                        {`+${flere} flere`}
                      </button>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
