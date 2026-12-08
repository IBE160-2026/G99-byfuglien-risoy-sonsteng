import { describe, expect, it } from 'vitest';
import { aktiviteterPerManed } from '../../client/src/arshjul/aktiviteterPerManed';
import { aktivitet, EKSEMPLER } from './planeksempler';

/** Number of activities per month, January first. */
function antall(ar: number, aktiviteter = EKSEMPLER): number[] {
  return aktiviteterPerManed(aktiviteter, ar).map((liste) => liste.length);
}

describe('aktiviteterPerManed (FR-8, FR-11)', () => {
  it('gir tolv lister, januar–desember, også for en tom plan', () => {
    expect(aktiviteterPerManed([], 2026)).toEqual(Array.from({ length: 12 }, () => []));
  });

  it('teller eksemplene fra epics.md i 2026', () => {
    // 15.11.2025–15.02.2027 i alle måneder, pluss 15.03, 29.09–02.10 og 30.12–02.01.
    expect(antall(2026)).toEqual([1, 1, 2, 1, 1, 1, 1, 1, 2, 2, 1, 2]);
  });

  it('teller eksemplene fra epics.md i 2027 og 2025', () => {
    expect(antall(2027)).toEqual([2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
    expect(antall(2025)).toEqual([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1]);
  });

  it('har aktivitetene som berører måneden i listene, hver bare én gang', () => {
    const lang = aktivitet('2026-03-01', '2026-03-31');
    const skifte = aktivitet('2026-03-31', '2026-04-01');
    const lister = aktiviteterPerManed([lang, skifte], 2026);
    expect(lister[2]).toEqual([lang, skifte]);
    expect(lister[3]).toEqual([skifte]);
    expect(lister[2]?.[0]).toBe(lang);
  });

  it('teller ikke aktiviteter utenfor året', () => {
    expect(antall(2026, [aktivitet('2024-05-01', '2024-05-02')])).toEqual(Array.from({ length: 12 }, () => 0));
  });
});
