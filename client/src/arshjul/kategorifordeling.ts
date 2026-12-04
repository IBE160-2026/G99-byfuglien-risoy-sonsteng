/**
 * The distribution of one month's activities on the categories (FR-12, FR-13).
 * Pure calculation; the wheel shows it and reads it out.
 */
import type { Aktivitet } from '../../../shared/api';
import { KATEGORIKODER, type Kategorikode } from '../../../shared/kategorier';

/** How many categories get a badge in the wheel; the rest are counted together. */
const ANTALL_MERKER = 2;

export interface Kategoriantall {
  kode: Kategorikode;
  antall: number;
}

export interface Kategorifordeling {
  /** Every category with at least one activity, the largest first. */
  alle: Kategoriantall[];
  /** The first two of `alle`, or fewer. */
  storste: Kategoriantall[];
  /** The number of activities in the other categories (not the number of categories). */
  ovrige: number;
}

/** Most activities first; categories with the same number keep the order of the category list. */
export function kategorifordeling(aktiviteter: readonly Aktivitet[]): Kategorifordeling {
  const alle = KATEGORIKODER.map((kode) => ({ kode, antall: aktiviteter.filter((a) => a.kategori === kode).length }))
    .filter(({ antall }) => antall > 0)
    // The sort is stable, so ties stay in list order.
    .sort((a, b) => b.antall - a.antall);
  return {
    alle,
    storste: alle.slice(0, ANTALL_MERKER),
    ovrige: alle.slice(ANTALL_MERKER).reduce((sum, { antall }) => sum + antall, 0),
  };
}
