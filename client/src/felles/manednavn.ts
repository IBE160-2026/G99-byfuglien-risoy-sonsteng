/** Month names in Bokmål, for text in the user interface only. */
import type { Maned } from '../../../shared/dato';

const NAVN = [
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

/** The name of a month (1–12) as written inside a sentence: «mars». */
export function manedsnavn(maned: number): string {
  return NAVN[maned - 1]!;
}

/** A month and its year inside a sentence: «mars 2026». */
export function manedOgAr({ ar, maned }: Maned): string {
  return `${manedsnavn(maned)} ${ar}`;
}

/** A month and its year as a title or a name: «Mars 2026». */
export function manedstittel(maned: Maned): string {
  const tekst = manedOgAr(maned);
  return `${tekst.charAt(0).toUpperCase()}${tekst.slice(1)}`;
}
