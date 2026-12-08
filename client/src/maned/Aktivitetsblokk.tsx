/**
 * One block in the month grid (UX-DR19): «Tittel [Kode]», marked «← forts.» and
 * «forts. →» when the activity covers days before or after it. It is a button
 * whose name says the same in words, with the full category name and the period.
 * It stands in the cell of its first day and reaches over the following days.
 */
import type { CSSProperties } from 'react';
import { formaterPeriode } from '../../../shared/dato';
import type { ApneAktivitet } from '../aktivitet/apneAktivitet';
import { kategorinavn } from '../felles/kategorinavn';
import { stoppHoldtEnter } from '../felles/stoppHoldtEnter';
import type { Blokksegment } from './beregnManedsrutenett';
import './Aktivitetsblokk.css';

/** The accessible name. The wording of the continuation is [FORELØPIG]. */
function tilgjengeligNavn({ aktivitet, fortsFra, fortsTil, senStart }: Blokksegment): string {
  const { tittel, kategori, startdato, sluttdato } = aktivitet;
  // The title and code as they are shown come first, so the name contains the visible text.
  const deler = [`${tittel} [${kategori}]`, kategorinavn(kategori), formaterPeriode(startdato, sluttdato)];
  if (senStart) deler.push('startet tidligere');
  else if (fortsFra) deler.push('fortsetter fra forrige uke');
  if (fortsTil) deler.push('fortsetter i neste uke');
  return deler.join(', ');
}

export interface AktivitetsblokkEgenskaper {
  segment: Blokksegment;
  /** The number of days the block covers, 1–7. */
  dager: number;
  onApneAktivitet: ApneAktivitet;
}

export function Aktivitetsblokk({ segment, dager, onApneAktivitet }: AktivitetsblokkEgenskaper) {
  const { aktivitet, plass, fortsFra, fortsTil } = segment;
  return (
    <button
      type="button"
      className="aktivitetsblokk"
      aria-label={tilgjengeligNavn(segment)}
      // So focus can find the block again after the activity was moved (useApenAktivitet.ts).
      data-aktivitetsblokk={aktivitet.id}
      // Row 1 of the week is the dates; the blocks have the two rows under it.
      style={{ gridRow: plass + 2, '--blokk-dager': dager } as CSSProperties}
      onKeyDown={stoppHoldtEnter}
      onClick={(e) => onApneAktivitet(aktivitet.id, e.currentTarget)}
    >
      {fortsFra && <span className="aktivitetsblokk__forts">← forts. </span>}
      {`${aktivitet.tittel} [${aktivitet.kategori}]`}
      {fortsTil && <span className="aktivitetsblokk__forts"> forts. →</span>}
    </button>
  );
}
