import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { createJsonPlanStore } from '../../server/adapters/json-store';
import { bererManed } from '../../shared/dato';

/** The fictive plans for the manual checks of Story 1.4 (docs/testplan/planfiler/README.md). */
const mappe = path.resolve(import.meta.dirname, '../../docs/testplan/planfiler');

describe('fiktive planfiler for manuell kontroll', () => {
  it.each([
    ['FIKTIV-20-aktiviteter-sju-kategorier.json', 20, { U: 4, M: 4, Ø: 3, F: 3, P: 2, L: 2, E: 2 }],
    ['FIKTIV-tresifrede-tall.json', 325, { U: 120, M: 105, Ø: 100 }],
  ])('%s leses av planlageret med %i aktiviteter i mars 2026', async (fil, antall, perKategori) => {
    // list() only reads; the file is never written.
    const aktiviteter = await createJsonPlanStore({ filsti: path.join(mappe, fil) }).list();
    expect(aktiviteter).toHaveLength(antall);
    expect(new Set(aktiviteter.map((a) => a.id)).size).toBe(antall);
    expect(aktiviteter.every((a) => a.tittel.includes('FIKTIV'))).toBe(true);
    expect(aktiviteter.every((a) => bererManed(a.startdato, a.sluttdato, 2026, 3))).toBe(true);
    expect(aktiviteter.every((a) => a.startdato.startsWith('2026-03') && a.sluttdato.startsWith('2026-03'))).toBe(true);
    const telt: Record<string, number> = {};
    for (const { kategori } of aktiviteter) telt[kategori] = (telt[kategori] ?? 0) + 1;
    expect(telt).toEqual(perKategori);
  });
});
