import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { buildNfr6PlanFile, NFR6_FILE_NAME } from '../../docs/testplan/planfiler/generate-nfr6-plan';
import { createJsonPlanStore } from '../../server/adapters/json-store';
import type { Aktivitet } from '../../shared/api';
import { bererAr, bererManed, leggTilDager, sammenlignDato } from '../../shared/dato';
import { MAX_NOTE_CHARS } from '../../shared/grenser';
import { KATEGORIKODER } from '../../shared/kategorier';
import { tellTegn } from '../../shared/tekst';
import { valider } from '../../shared/valider';

/** Den fiktive testmengden for NFR-6 (testplanen avsnitt 3.1; docs/testplan/planfiler/README.md). */
const filsti = path.resolve(import.meta.dirname, '../../docs/testplan/planfiler', NFR6_FILE_NAME);

function tellPerKategori(aktiviteter: readonly Aktivitet[]): Record<string, number> {
  const telt: Record<string, number> = {};
  for (const { kategori } of aktiviteter) telt[kategori] = (telt[kategori] ?? 0) + 1;
  return telt;
}

describe('fiktiv testmengde for NFR-6', () => {
  let aktiviteter: Aktivitet[] = [];

  beforeAll(async () => {
    // list() leser bare; fila skrives aldri.
    aktiviteter = await createJsonPlanStore({ filsti }).list();
  });

  it('har 300 aktiviteter med unike id-er, merket FIKTIV i filnavn og i hver tittel', () => {
    expect(NFR6_FILE_NAME).toContain('FIKTIV');
    expect(aktiviteter).toHaveLength(300);
    expect(new Set(aktiviteter.map((a) => a.id)).size).toBe(300);
    expect(aktiviteter.filter((a) => !a.tittel.includes('FIKTIV'))).toEqual([]);
  });

  it('består den felles valideringen for hver aktivitet', () => {
    expect(aktiviteter.filter((a) => !valider(a).gyldig)).toEqual([]);
  });

  it('er fordelt på 2025–2027 med ca. 150 aktiviteter i 2026', () => {
    expect(aktiviteter.filter((a) => a.startdato < '2025-01-01' || a.sluttdato > '2027-12-31')).toEqual([]);
    const iAret = (ar: number) => aktiviteter.filter((a) => bererAr(a.startdato, a.sluttdato, ar)).length;
    expect(iAret(2026)).toBeGreaterThanOrEqual(145);
    expect(iAret(2026)).toBeLessThanOrEqual(155);
    expect(iAret(2025)).toBeGreaterThanOrEqual(60);
    expect(iAret(2027)).toBeGreaterThanOrEqual(60);
  });

  it('har 20 aktiviteter i mars 2026, fordelt som i Story 1.4', () => {
    const mars = aktiviteter.filter((a) => bererManed(a.startdato, a.sluttdato, 2026, 3));
    expect(mars).toHaveLength(20);
    expect(tellPerKategori(mars)).toEqual({ U: 4, M: 4, Ø: 3, F: 3, P: 2, L: 2, E: 2 });
  });

  it('har minst én dag med minst 8 aktiviteter', () => {
    const perDag = new Map<string, number>();
    for (const { startdato, sluttdato } of aktiviteter) {
      for (let dag = startdato; sammenlignDato(dag, sluttdato) <= 0; dag = leggTilDager(dag, 1)) {
        perDag.set(dag, (perDag.get(dag) ?? 0) + 1);
      }
    }
    expect(Math.max(...perDag.values())).toBeGreaterThanOrEqual(8);
  });

  it('har flerdagsaktiviteter over månedsskifte og over årsskiftet 2026/2027', () => {
    const manedsskifte = aktiviteter.filter(
      (a) => a.startdato.slice(0, 4) === a.sluttdato.slice(0, 4) && a.startdato.slice(0, 7) !== a.sluttdato.slice(0, 7),
    );
    const arsskifte = aktiviteter.filter((a) => a.startdato.startsWith('2026-') && a.sluttdato.startsWith('2027-'));
    expect(manedsskifte.length).toBeGreaterThan(0);
    expect(arsskifte.length).toBeGreaterThan(0);
  });

  it('bruker alle ni kategoriene i hvert av årene', () => {
    expect(KATEGORIKODER).toHaveLength(9);
    for (const ar of [2025, 2026, 2027]) {
      const brukt = new Set(aktiviteter.filter((a) => bererAr(a.startdato, a.sluttdato, ar)).map((a) => a.kategori));
      expect([...brukt].sort()).toEqual([...KATEGORIKODER].sort());
    }
  });

  it('har noen merknader nær grensen, også én nøyaktig på grensen', () => {
    const lengder = aktiviteter.map((a) => tellTegn(a.merknader));
    expect(lengder.filter((n) => n >= MAX_NOTE_CHARS - 100).length).toBeGreaterThanOrEqual(3);
    expect(Math.max(...lengder)).toBe(MAX_NOTE_CHARS);
  });

  it('er lik det generatoren lager, tegn for tegn', async () => {
    expect(await readFile(filsti, 'utf8')).toBe(buildNfr6PlanFile());
    expect(buildNfr6PlanFile()).toBe(buildNfr6PlanFile());
  });
});
