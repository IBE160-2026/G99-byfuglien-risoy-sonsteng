import { describe, expect, it } from 'vitest';
import { aktiviteterPerManed } from '../../client/src/arshjul/aktiviteterPerManed';
import { kategorifordeling } from '../../client/src/arshjul/kategorifordeling';
import { KATEGORIKODER, type Kategorikode } from '../../shared/kategorier';
import { fordelt, MATRISE } from './planeksempler';

const tekst = (liste: readonly { kode: string; antall: number }[]) => liste.map((k) => `${k.kode} ${k.antall}`);

/** «Mars 2026, 6 aktiviteter: Ø 3, U 3» → ['Ø 3', 'U 3']. */
const iNavnet = (navn: string) => navn.split(': ')[1]?.split(', ') ?? [];

describe('kategorifordeling: matrisen for mars 2026', () => {
  it.each(MATRISE)('$navn', ({ aktiviteter, antall, merker, ovrige, tilgjengelig }) => {
    const mars = aktiviteterPerManed(aktiviteter(), 2026)[2] ?? [];
    const fordeling = kategorifordeling(mars);
    expect(mars).toHaveLength(antall);
    expect(tekst(fordeling.alle)).toEqual(iNavnet(tilgjengelig));
    expect(tekst(fordeling.storste)).toEqual(merker);
    expect(fordeling.ovrige).toBe(ovrige);
    expect(fordeling.storste.reduce((sum, k) => sum + k.antall, fordeling.ovrige)).toBe(antall);
  });

  it('over månedsskifte: én P 30.03–02.04 er «P 1» i både mars og april', () => {
    const perManed = aktiviteterPerManed(fordelt({ P: 1 }, '2026-03-30', '2026-04-02'), 2026);
    expect(perManed.map((liste) => tekst(kategorifordeling(liste).alle))).toEqual(
      Array.from({ length: 12 }, (_, i) => (i === 2 || i === 3 ? ['P 1'] : [])),
    );
  });
});

describe('kategorifordeling: sortering', () => {
  it('setter flest først, uansett plass i kategorilisten', () => {
    expect(tekst(kategorifordeling(fordelt({ Ø: 1, A: 3, F: 2 })).alle)).toEqual(['A 3', 'F 2', 'Ø 1']);
  });

  it('følger kategorilistens rekkefølge ved likt antall', () => {
    const alle = fordelt({ A: 1, F: 1, E: 1, L: 1, P: 1, M: 1, S: 1, U: 1, Ø: 1 });
    expect(kategorifordeling(alle).alle.map((k) => k.kode)).toEqual(KATEGORIKODER);
  });

  it('gir samme resultat uansett hvilken rekkefølge aktivitetene kommer i', () => {
    const aktiviteter = fordelt({ U: 4, M: 4, Ø: 3, F: 3, P: 2, L: 2, E: 2 });
    expect(kategorifordeling([...aktiviteter].reverse())).toEqual(kategorifordeling(aktiviteter));
  });

  it('endrer ikke listen den får', () => {
    const aktiviteter = fordelt({ U: 1, Ø: 2 });
    const for_ = [...aktiviteter];
    kategorifordeling(aktiviteter);
    expect(aktiviteter).toEqual(for_);
  });
});

describe('kategorifordeling: ukjent kode i planfilen', () => {
  // Only a hand-edited plan file can hold a code outside the list; the store reads it as a string.
  const ukjente = (antall: number) =>
    fordelt({ U: antall }).map((a) => ({ ...a, kategori: 'XX' as Kategorikode }));

  it.each([
    { navn: 'sammen med én kjent', aktiviteter: [...fordelt({ U: 1 }), ...ukjente(2)], merker: ['U 1'], ovrige: 2 },
    {
      navn: 'sammen med flere enn to kjente',
      aktiviteter: [...fordelt({ U: 3, M: 2, Ø: 1 }), ...ukjente(1)],
      merker: ['U 3', 'M 2'],
      ovrige: 2,
    },
    { navn: 'bare ukjente', aktiviteter: ukjente(2), merker: [], ovrige: 2 },
  ])('teller den med i øvrige: $navn', ({ aktiviteter, merker, ovrige }) => {
    const fordeling = kategorifordeling(aktiviteter);
    expect(tekst(fordeling.storste)).toEqual(merker);
    expect(fordeling.ovrige).toBe(ovrige);
  });
});
