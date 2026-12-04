/**
 * Date helpers (AD-5). Dates are plain calendar dates as the string
 * ÅÅÅÅ-MM-DD. Only idag() uses Date, to read today's local date from an
 * injected clock; nothing else uses Date, time zones or clock times, so a date
 * can never move by one day.
 */

const DATO_MONSTER = /^(\d{4})-(\d{2})-(\d{2})$/;
const VISNING_MONSTER = /^(\d{2})\.(\d{2})\.(\d{4})$/;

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

interface Datodeler {
  ar: number;
  maned: number;
  dag: number;
}

/** The parts of a valid ÅÅÅÅ-MM-DD date. */
function delOpp(dato: string): Datodeler {
  const [ar = 0, maned = 0, dag = 0] = dato.split('-').map(Number);
  return { ar, maned, dag };
}

function settSammen({ ar, maned, dag }: Datodeler): string {
  const to = (tall: number) => String(tall).padStart(2, '0');
  return `${String(ar).padStart(4, '0')}-${to(maned)}-${to(dag)}`;
}

/**
 * The only interpretation of a date typed by the user: exactly dd.mm.åååå and a
 * real calendar date; whitespace before and after is removed. Returns
 * ÅÅÅÅ-MM-DD, or undefined for anything else.
 */
export function tolkVisningsdato(tekst: string): string | undefined {
  const treff = VISNING_MONSTER.exec(tekst.trim());
  if (treff === null) return undefined;
  const dato = `${treff[3]}-${treff[2]}-${treff[1]}`;
  return erGyldigDato(dato) ? dato : undefined;
}

/** A valid date as dd.mm.åååå, for the user interface only. */
export function formaterDato(dato: string): string {
  const [ar, maned, dag] = dato.split('-');
  return `${dag}.${maned}.${ar}`;
}

/** «24.03.2026» for one day, otherwise «24.03.2026–25.03.2026». */
export function formaterPeriode(startdato: string, sluttdato: string): string {
  return startdato === sluttdato ? formaterDato(startdato) : `${formaterDato(startdato)}–${formaterDato(sluttdato)}`;
}

/*
 * Day arithmetic on the proleptic Gregorian calendar with whole numbers only:
 * a date is converted to a day number counted from 1970-01-01 and back
 * (the «days from civil» algorithm). The internal year starts on 1 March, so
 * the leap day is the last day of the year.
 */
function tilDagnummer({ ar, maned, dag }: Datodeler): number {
  const y = maned <= 2 ? ar - 1 : ar;
  const epoke = Math.floor(y / 400);
  const arIEpoke = y - epoke * 400;
  const dagIAr = Math.floor((153 * (maned > 2 ? maned - 3 : maned + 9) + 2) / 5) + dag - 1;
  const dagIEpoke = arIEpoke * 365 + Math.floor(arIEpoke / 4) - Math.floor(arIEpoke / 100) + dagIAr;
  return epoke * 146_097 + dagIEpoke - 719_468;
}

function fraDagnummer(dagnummer: number): Datodeler {
  const z = dagnummer + 719_468;
  const epoke = Math.floor(z / 146_097);
  const dagIEpoke = z - epoke * 146_097;
  const arIEpoke = Math.floor(
    (dagIEpoke - Math.floor(dagIEpoke / 1460) + Math.floor(dagIEpoke / 36_524) - Math.floor(dagIEpoke / 146_096)) / 365,
  );
  const dagIAr = dagIEpoke - (365 * arIEpoke + Math.floor(arIEpoke / 4) - Math.floor(arIEpoke / 100));
  const m = Math.floor((5 * dagIAr + 2) / 153);
  const dag = dagIAr - Math.floor((153 * m + 2) / 5) + 1;
  const maned = m < 10 ? m + 3 : m - 9;
  return { ar: arIEpoke + epoke * 400 + (maned <= 2 ? 1 : 0), maned, dag };
}

/** Weekday of a day number, Monday first. */
function ukedagFor(dagnummer: number): number {
  // 1970-01-01 (day number 0) was a Thursday, index 3.
  return (((dagnummer + 3) % 7) + 7) % 7;
}

/** Weekday of a valid date, Monday first: 0 = mandag … 6 = søndag. */
export function ukedag(dato: string): number {
  return ukedagFor(tilDagnummer(delOpp(dato)));
}

/** The date a number of days after (or, if negative, before) a valid date. */
export function leggTilDager(dato: string, antall: number): string {
  return settSammen(fraDagnummer(tilDagnummer(delOpp(dato)) + antall));
}

/**
 * The same day a number of months later (or earlier). A day that does not exist
 * in the new month becomes the last day of that month.
 */
export function leggTilManeder(dato: string, antall: number): string {
  const { ar, maned, dag } = delOpp(dato);
  const ny = flyttManed({ ar, maned }, antall);
  return settSammen({ ...ny, dag: Math.min(dag, dagerIManed(ny.ar, ny.maned)) });
}

/** A calendar month: the year and the month 1–12. */
export interface Maned {
  ar: number;
  maned: number;
}

/** The month a number of months later (or earlier), also across New Year. */
export function flyttManed({ ar, maned }: Maned, antall: number): Maned {
  const manednummer = ar * 12 + (maned - 1) + antall;
  const nyttAr = Math.floor(manednummer / 12);
  return { ar: nyttAr, maned: manednummer - nyttAr * 12 + 1 };
}

/** The month a valid date is in. */
export function manedFor(dato: string): Maned {
  const { ar, maned } = delOpp(dato);
  return { ar, maned };
}

/** The first day of a month as ÅÅÅÅ-MM-DD. */
export function forsteDagIManed(ar: number, maned: number): string {
  return settSammen({ ar, maned, dag: 1 });
}

/** An ISO 8601 week: its number and the ISO year it belongs to. */
export interface IsoUke {
  uke: number;
  ar: number;
}

/*
 * ISO 8601 weeks start on Monday. A week belongs to the year of its Thursday,
 * and week 1 is the week with the first Thursday of that year.
 */
function isoUkeFor(dagnummer: number): IsoUke {
  const torsdag = dagnummer - ukedagFor(dagnummer) + 3;
  const { ar } = fraDagnummer(torsdag);
  return { uke: Math.floor((torsdag - tilDagnummer({ ar, maned: 1, dag: 1 })) / 7) + 1, ar };
}

/** The ISO 8601 week of a valid date. The ISO year can differ from the calendar year. */
export function isoUke(dato: string): IsoUke {
  return isoUkeFor(tilDagnummer(delOpp(dato)));
}

/** A row in a month grid: the week and its seven dates, Monday first. */
export interface Ukerad extends IsoUke {
  dager: string[];
}

/** Every ISO week that has a day in the month (1–12), in order. */
export function ukerIManed(ar: number, maned: number): Ukerad[] {
  const forste = tilDagnummer({ ar, maned, dag: 1 });
  const siste = forste + dagerIManed(ar, maned) - 1;
  const uker: Ukerad[] = [];
  for (let mandag = forste - ukedagFor(forste); mandag <= siste; mandag += 7) {
    const dager = Array.from({ length: 7 }, (_, i) => settSammen(fraDagnummer(mandag + i)));
    uker.push({ ...isoUkeFor(mandag), dager });
  }
  return uker;
}
