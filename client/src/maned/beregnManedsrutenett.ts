/**
 * Which activities the month grid shows where (FR-10, FR-11, FR-13, UX-DR19).
 * Pure calculation, week row by week row; the day overview (Story 2.3) is to use
 * the same lists, so the order is the same there.
 */
import type { Aktivitet } from '../../../shared/api';
import { bererManed, manedFor, sammenlignDato, ukerIManed, type IsoUke } from '../../../shared/dato';

/** A day has room for this many blocks. */
const PLASSER_PER_DAG = 2;

/** One block: the days an activity covers in one week row. */
export interface Blokksegment {
  aktivitet: Aktivitet;
  /** The first and the last day of the block, both in the row. */
  forste: string;
  siste: string;
  /** The line of the block, 0 (upper) or 1; the same on all its days. */
  plass: number;
  /** The activity started before the block's first day. */
  fortsFra: boolean;
  /** The activity goes on after the row. */
  fortsTil: boolean;
  /** The block begins after the activity's first day in the row, because there was no room. */
  senStart: boolean;
}

export interface Dagberegning {
  dato: string;
  /** False for the days of the neighbouring months in the first and last row. */
  iManeden: boolean;
  /** Every activity of the day that touches the month, in order. */
  aktiviteter: Aktivitet[];
  /** The blocks that cover the day, in the order of their activities. */
  synlige: Blokksegment[];
  /** The N of «+N flere»; always 0 outside the month. */
  flere: number;
}

export interface Radberegning extends IsoUke {
  dager: Dagberegning[];
  /** The blocks of the row, by first day and then in the order of their activities. */
  blokker: Blokksegment[];
}

/** Start date, end date, title (Norwegian order) and id. */
function sammenlignAktiviteter(a: Aktivitet, b: Aktivitet): number {
  return (
    sammenlignDato(a.startdato, b.startdato) ||
    sammenlignDato(a.sluttdato, b.sluttdato) ||
    a.tittel.localeCompare(b.tittel, 'nb') ||
    (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)
  );
}

/**
 * Places are given out day by day from the left. A block keeps its place to the
 * end of its activity's period in the row; the free places of a day go to the
 * activities of the day that have no block yet, in order. So a day with at most
 * two activities always shows them all, an activity has at most one block in a
 * row, and one that has to wait begins on the first day with room.
 */
function beregnRad(aktiviteter: readonly Aktivitet[], datoer: readonly string[], maned: number) {
  const radslutt = datoer[datoer.length - 1]!;
  const blokker: Blokksegment[] = [];
  const dager = datoer.map((dato, indeks): Dagberegning => {
    const dekker = (start: string, slutt: string) => sammenlignDato(start, dato) <= 0 && sammenlignDato(dato, slutt) <= 0;
    const paDagen = aktiviteter.filter((a) => dekker(a.startdato, a.sluttdato));
    const dagensBlokker = () => blokker.filter((b) => dekker(b.forste, b.siste));

    for (const aktivitet of paDagen) {
      const opptatt = dagensBlokker().map((b) => b.plass);
      if (opptatt.length >= PLASSER_PER_DAG) break;
      if (blokker.some((b) => b.aktivitet === aktivitet)) continue;
      let plass = 0;
      while (opptatt.includes(plass)) plass += 1;
      const startetFor = sammenlignDato(aktivitet.startdato, dato) < 0;
      const fortsTil = sammenlignDato(aktivitet.sluttdato, radslutt) > 0;
      blokker.push({
        aktivitet,
        forste: dato,
        siste: fortsTil ? radslutt : aktivitet.sluttdato,
        plass,
        fortsFra: startetFor,
        fortsTil,
        // After Monday, an activity that had started was also on the day before, without a block.
        senStart: startetFor && indeks > 0,
      });
    }

    const synlige = dagensBlokker().sort((a, b) => sammenlignAktiviteter(a.aktivitet, b.aktivitet));
    const iManeden = manedFor(dato).maned === maned;
    return { dato, iManeden, aktiviteter: paDagen, synlige, flere: iManeden ? paDagen.length - synlige.length : 0 };
  });
  return { dager, blokker };
}

/** The week rows of the month (1–12), with the activities that touch the calendar month (M6-1). */
export function beregnManedsrutenett(aktiviteter: readonly Aktivitet[], ar: number, maned: number): Radberegning[] {
  const iUtvalget = aktiviteter
    .filter((a) => bererManed(a.startdato, a.sluttdato, ar, maned))
    .sort(sammenlignAktiviteter);
  return ukerIManed(ar, maned).map(({ uke, ar: isoAr, dager }) => ({
    uke,
    ar: isoAr,
    ...beregnRad(iUtvalget, dager, maned),
  }));
}
