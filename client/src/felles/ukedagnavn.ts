/** Weekday names in Bokmål, for text in the user interface only. */
import { ukedag } from '../../../shared/dato';

/** The names as written inside a sentence, Monday first. */
export const UKEDAGNAVN = ['mandag', 'tirsdag', 'onsdag', 'torsdag', 'fredag', 'lørdag', 'søndag'] as const;

/** The weekday of a valid date: «onsdag». */
export function ukedagsnavn(dato: string): string {
  return UKEDAGNAVN[ukedag(dato)]!;
}
