/**
 * The month grid (UX-DR18, UX-DR22): one row for every ISO 8601 week that touches
 * the month, Monday first, with the days outside the month marked. Story 2.2 puts
 * the activities in it; until then they only decide whether the month is empty.
 */
import type { Aktivitet } from '../../../shared/api';
import { bererManed, manedFor, ukerIManed } from '../../../shared/dato';
import { manedOgAr, manedstittel } from '../felles/manednavn';
import { Statusomrade } from '../felles/Statusomrade';
import './Manedsrutenett.css';

/** Column heading, and the full name a screen reader may use for it. */
const UKEDAGER = [
  ['Man', 'mandag'],
  ['Tir', 'tirsdag'],
  ['Ons', 'onsdag'],
  ['Tor', 'torsdag'],
  ['Fre', 'fredag'],
  ['Lør', 'lørdag'],
  ['Søn', 'søndag'],
] as const;

export interface ManedsrutenettEgenskaper {
  ar: number;
  /** The month, 1–12. */
  maned: number;
  /** The whole fetched plan. */
  aktiviteter: readonly Aktivitet[];
}

export function Manedsrutenett({ ar, maned, aktiviteter }: ManedsrutenettEgenskaper) {
  // Only activities that touch the calendar month count, not those in the neighbouring months' days (M6-1).
  const tom = !aktiviteter.some((a) => bererManed(a.startdato, a.sluttdato, ar, maned));

  return (
    <div>
      <Statusomrade
        className="manedsrutenett__status"
        tekst={tom ? `Ingen aktiviteter er lagt inn i ${manedOgAr({ ar, maned })}.` /* [FORELØPIG] */ : ''}
      />
      <table className="manedsrutenett tabular-nums" aria-label={manedstittel({ ar, maned })}>
        <thead>
          <tr>
            <th scope="col" className="manedsrutenett__ukekolonne">
              Uke
            </th>
            {UKEDAGER.map(([kort, langt]) => (
              <th key={kort} scope="col" abbr={langt}>
                {kort}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ukerIManed(ar, maned).map(({ uke, dager }) => (
            <tr key={dager[0]}>
              <th scope="row">{`Uke ${uke}`}</th>
              {dager.map((dato) => {
                const dagensManed = manedFor(dato).maned;
                const utenfor = dagensManed !== maned;
                const dag = Number(dato.slice(-2));
                return (
                  <td key={dato} className={`manedsrutenett__dag${utenfor ? ' manedsrutenett__dag--utenfor' : ''}`}>
                    {/* A day outside the month also says which month it is in: «23.2». */}
                    <time dateTime={dato}>{utenfor ? `${dag}.${dagensManed}` : dag}</time>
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
