/**
 * Date helpers (AD-5). Dates are plain calendar dates as the string
 * ÅÅÅÅ-MM-DD. Nothing here uses Date, time zones or clock times, so a date can
 * never move by one day.
 */

const DATO_MONSTER = /^(\d{4})-(\d{2})-(\d{2})$/;

export function erSkuddar(ar: number): boolean {
  return (ar % 4 === 0 && ar % 100 !== 0) || ar % 400 === 0;
}

/** Number of days in a month (1–12). */
export function dagerIManed(ar: number, maned: number): number {
  if (maned === 2) return erSkuddar(ar) ? 29 : 28;
  return [4, 6, 9, 11].includes(maned) ? 30 : 31;
}

/** True only for a real calendar date written exactly as ÅÅÅÅ-MM-DD. */
export function erGyldigDato(verdi: string): boolean {
  const treff = DATO_MONSTER.exec(verdi);
  if (treff === null) return false;
  const ar = Number(treff[1]);
  const maned = Number(treff[2]);
  const dag = Number(treff[3]);
  return maned >= 1 && maned <= 12 && dag >= 1 && dag <= dagerIManed(ar, maned);
}

/**
 * Compares two valid dates: negative if a is before b, 0 if equal, positive if
 * a is after b. The fixed-width format makes string order equal date order.
 */
export function sammenlignDato(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}
