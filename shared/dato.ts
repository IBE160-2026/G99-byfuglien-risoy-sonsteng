/**
 * Date helpers (AD-5). Dates are plain calendar dates as the string
 * ÅÅÅÅ-MM-DD. Only idag() uses Date, to read today's local date from an
 * injected clock; nothing else uses Date, time zones or clock times, so a date
 * can never move by one day.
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

function fyll(tall: number, sifre: number): string {
  return String(tall).padStart(sifre, '0');
}

/** Today's date in local time as ÅÅÅÅ-MM-DD, read from the clock (AD-5). */
export function idag(klokke: () => Date = () => new Date()): string {
  const na = klokke();
  return `${fyll(na.getFullYear(), 4)}-${fyll(na.getMonth() + 1, 2)}-${fyll(na.getDate(), 2)}`;
}

/** True for the years that can be written with four digits. */
function harFireSifre(ar: number): boolean {
  return ar >= 0 && ar <= 9999;
}

/**
 * True if some day of the period (valid ÅÅÅÅ-MM-DD dates, start not after end)
 * is in the month (1–12) of the year.
 */
export function bererManed(startdato: string, sluttdato: string, ar: number, maned: number): boolean {
  if (!harFireSifre(ar)) return false;
  const manedIAret = `${fyll(ar, 4)}-${fyll(maned, 2)}`;
  return startdato.slice(0, 7) <= manedIAret && manedIAret <= sluttdato.slice(0, 7);
}

/** True if some day of the period is in the year. */
export function bererAr(startdato: string, sluttdato: string, ar: number): boolean {
  if (!harFireSifre(ar)) return false;
  const aret = fyll(ar, 4);
  return startdato.slice(0, 4) <= aret && aret <= sluttdato.slice(0, 4);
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
