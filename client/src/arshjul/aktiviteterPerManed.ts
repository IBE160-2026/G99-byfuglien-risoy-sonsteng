/**
 * The activities that touch each month of a calendar year (FR-8, FR-11). Pure
 * calculation; the wheel shows the length of each list.
 */
import type { Aktivitet } from '../../../shared/api';
import { bererManed } from '../../../shared/dato';

/**
 * Twelve lists, January to December. An activity is in a list once however many
 * of the month's days it covers, and in the list of every month it touches.
 */
export function aktiviteterPerManed(aktiviteter: readonly Aktivitet[], ar: number): Aktivitet[][] {
  return Array.from({ length: 12 }, (_, indeks) =>
    aktiviteter.filter((a) => bererManed(a.startdato, a.sluttdato, ar, indeks + 1)),
  );
}
