import { describe, expect, it } from 'vitest';
import { beregnManedsrutenett, type Radberegning } from '../../client/src/maned/beregnManedsrutenett';
import type { Aktivitet } from '../../shared/api';
import { leggTilDager } from '../../shared/dato';
import { aktivitet } from './planeksempler';

const med = (tittel: string, startdato: string, sluttdato: string = startdato): Aktivitet => ({
  ...aktivitet(startdato, sluttdato),
  tittel,
});

const rad = (rader: Radberegning[], uke: number) => rader.find((r) => r.uke === uke)!;
const dag = (rader: Radberegning[], dato: string) => rader.flatMap((r) => r.dager).find((d) => d.dato === dato)!;

/** The blocks of a row as «Tittel dd–dd» with the continuation marks. */
const blokker = (rader: Radberegning[], uke: number) =>
  rad(rader, uke).blokker.map(
    (b) =>
      `${b.fortsFra ? '← ' : ''}${b.aktivitet.tittel} ${b.forste.slice(8)}–${b.siste.slice(8)}${b.fortsTil ? ' →' : ''}`,
  );

const synlige = (rader: Radberegning[], dato: string) => dag(rader, dato).synlige.map((b) => b.aktivitet.tittel);

describe('beregnManedsrutenett: rader og dager', () => {
  it('gir en rad per ISO-uke med sju dager og merker dagene i måneden', () => {
    const rader = beregnManedsrutenett([], 2026, 3);
    expect(rader.map((r) => r.uke)).toEqual([9, 10, 11, 12, 13, 14]);
    expect(rader.map((r) => r.dager.length)).toEqual([7, 7, 7, 7, 7, 7]);
    expect(rader[0]!.dager.map((d) => d.iManeden)).toEqual([false, false, false, false, false, false, true]);
    expect(rader.flatMap((r) => r.blokker)).toEqual([]);
    expect(rader.flatMap((r) => r.dager).every((d) => d.aktiviteter.length === 0 && d.flere === 0)).toBe(true);
  });
});

describe('beregnManedsrutenett: matrisen i spesifikasjonen', () => {
  it('én dag: én blokk i uke 13 tirsdag, uten merker', () => {
    const rader = beregnManedsrutenett([med('Skyteøvelse', '2026-03-24')], 2026, 3);
    expect(blokker(rader, 13)).toEqual(['Skyteøvelse 24–24']);
    expect(rader.flatMap((r) => r.blokker)).toHaveLength(1);
    expect(synlige(rader, '2026-03-24')).toEqual(['Skyteøvelse']);
  });

  it('to uker: «forts. →» i uke 10 (sju dager) og «← forts.» i uke 11 (man–fre)', () => {
    const rader = beregnManedsrutenett([med('Vinterøvelse', '2026-03-02', '2026-03-13')], 2026, 3);
    expect(blokker(rader, 10)).toEqual(['Vinterøvelse 02–08 →']);
    expect(blokker(rader, 11)).toEqual(['← Vinterøvelse 09–13']);
    expect(rad(rader, 11).blokker[0]!.senStart).toBe(false);
  });

  it('begge veier: uke 9 har begge merker, uke 10 «← forts.» (man–tir)', () => {
    const rader = beregnManedsrutenett([med('Lang', '2026-02-16', '2026-03-03')], 2026, 3);
    expect(blokker(rader, 9)).toEqual(['← Lang 23–01 →']);
    expect(blokker(rader, 10)).toEqual(['← Lang 02–03']);
  });

  it.each([
    ['månedsskifte', '2026-09-29', '2026-10-02', [[2026, 9], [2026, 10]], 40],
    ['årsskifte', '2026-12-30', '2027-01-02', [[2026, 12], [2027, 1]], 53],
  ] as const)('%s: uke %s–%s i begge månedene, alle dagene, én id', (_navn, startdato, sluttdato, maneder, uke) => {
    const en = med('Over skillet', startdato, sluttdato);
    for (const [ar, maned] of maneder) {
      const rader = beregnManedsrutenett([en], ar, maned);
      const alle = rader.flatMap((r) => r.blokker);
      expect(alle).toHaveLength(1);
      expect(rad(rader, uke).blokker).toEqual(alle);
      expect([alle[0]!.forste, alle[0]!.siste]).toEqual([startdato, sluttdato]);
      expect([alle[0]!.fortsFra, alle[0]!.fortsTil]).toEqual([false, false]);
      expect(alle[0]!.aktivitet.id).toBe(en.id);
    }
  });

  it('M6-1: bare i nabomånedens dager vises ikke i mars, men i april', () => {
    const planen = [med('April', '2026-04-01', '2026-04-02')];
    const mars = beregnManedsrutenett(planen, 2026, 3);
    expect(mars.flatMap((r) => r.blokker)).toEqual([]);
    expect(mars.flatMap((r) => r.dager).flatMap((d) => d.aktiviteter)).toEqual([]);
    expect(beregnManedsrutenett(planen, 2026, 4).flatMap((r) => r.blokker)).toHaveLength(1);
  });

  it.each([
    [0, 0, 0],
    [2, 2, 0],
    [3, 2, 1],
    [5, 2, 3],
  ])('%i aktiviteter samme dag: %i blokker og %i flere', (antall, blokkantall, flere) => {
    const planen = Array.from({ length: antall }, () => aktivitet('2026-03-18'));
    const dagen = dag(beregnManedsrutenett(planen, 2026, 3), '2026-03-18');
    expect(dagen.aktiviteter).toHaveLength(antall);
    expect(dagen.synlige).toHaveLength(blokkantall);
    expect(dagen.flere).toBe(flere);
  });

  it('plass frigjøres: X begynner tirsdag merket «← forts.», Y vises onsdag', () => {
    // Monday 09.03: P, Q and X; X runs to Wednesday; Y is on Wednesday.
    const rader = beregnManedsrutenett(
      [
        med('Y', '2026-03-11'),
        med('X', '2026-03-09', '2026-03-11'),
        med('Q', '2026-03-09'),
        med('P', '2026-03-09'),
      ],
      2026,
      3,
    );
    expect(synlige(rader, '2026-03-09')).toEqual(['P', 'Q']);
    expect(dag(rader, '2026-03-09').flere).toBe(1);
    expect(synlige(rader, '2026-03-10')).toEqual(['X']);
    expect(dag(rader, '2026-03-10').flere).toBe(0);
    expect(synlige(rader, '2026-03-11')).toEqual(['X', 'Y']);
    expect(dag(rader, '2026-03-11').flere).toBe(0);
    expect(blokker(rader, 11)).toEqual(['P 09–09', 'Q 09–09', '← X 10–11', 'Y 11–11']);
    expect(rad(rader, 11).blokker.map((b) => b.senStart)).toEqual([false, false, true, false]);
  });

  it('sen start i en rad der aktiviteten alt hadde begynt, merkes også som sen start', () => {
    // A long activity with no room on Monday: P and Q began earlier in the sort order.
    const rader = beregnManedsrutenett(
      [med('P', '2026-03-01', '2026-03-09'), med('Q', '2026-03-02', '2026-03-09'), med('R', '2026-03-03', '2026-03-12')],
      2026,
      3,
    );
    const r = rad(rader, 11).blokker.find((b) => b.aktivitet.tittel === 'R')!;
    expect([r.forste, r.siste, r.fortsFra, r.senStart]).toEqual(['2026-03-10', '2026-03-12', true, true]);
  });

  it('utenfor måneden: tre aktiviteter på en dag gir to blokker og ingen «+N flere»', () => {
    const planen = [1, 2, 3].map((n) => med(`A${n}`, '2026-02-28', '2026-03-01'));
    const rader = beregnManedsrutenett(planen, 2026, 3);
    const utenfor = dag(rader, '2026-02-28');
    expect(utenfor.aktiviteter).toHaveLength(3);
    expect(utenfor.synlige).toHaveLength(2);
    expect(utenfor.flere).toBe(0);
    expect(dag(rader, '2026-03-01').flere).toBe(1);
  });
});

describe('beregnManedsrutenett: rekkefølge og plass', () => {
  const MED_LIK_DATO = [
    med('Øvelse', '2026-03-18'),
    med('Aktivitet', '2026-03-18', '2026-03-19'),
    med('Åpning', '2026-03-18'),
    med('Zulu', '2026-03-18'),
    med('Ærlig', '2026-03-18'),
    med('Zulu', '2026-03-18'),
    med('Sist', '2026-03-17', '2026-03-18'),
  ];

  it('ordner etter startdato, sluttdato, tittel (norsk) og id', () => {
    const dagen = dag(beregnManedsrutenett([...MED_LIK_DATO].reverse(), 2026, 3), '2026-03-18');
    expect(dagen.aktiviteter.map((a) => a.tittel)).toEqual(['Sist', 'Zulu', 'Zulu', 'Ærlig', 'Øvelse', 'Åpning', 'Aktivitet']);
    expect(dagen.aktiviteter[1]!.id < dagen.aktiviteter[2]!.id).toBe(true);
  });

  it('beholder plassen til en blokk gjennom perioden, og gir øverste ledige plass til den neste', () => {
    const rader = beregnManedsrutenett(
      [med('Kort', '2026-03-09'), med('Lang', '2026-03-09', '2026-03-12'), med('Ny', '2026-03-10')],
      2026,
      3,
    );
    expect(rad(rader, 11).blokker.map((b) => [b.aktivitet.tittel, b.plass])).toEqual([
      ['Kort', 0],
      ['Lang', 1],
      ['Ny', 0],
    ]);
    expect(synlige(rader, '2026-03-10')).toEqual(['Lang', 'Ny']);
  });

  it('teller en aktivitet med flere blokker som én, per dag og i planen', () => {
    const lang = med('Lang', '2026-03-02', '2026-03-20');
    const rader = beregnManedsrutenett([lang], 2026, 3);
    const alle = rader.flatMap((r) => r.blokker);
    expect(alle).toHaveLength(3);
    expect(new Set(alle.map((b) => b.aktivitet.id)).size).toBe(1);
    for (const d of rader.flatMap((r) => r.dager)) {
      expect(d.aktiviteter.length).toBe(d.dato >= '2026-03-02' && d.dato <= '2026-03-20' ? 1 : 0);
    }
  });

  it('endrer ikke inndataene', () => {
    const planen = [...MED_LIK_DATO];
    beregnManedsrutenett(planen, 2026, 3);
    expect(planen).toEqual(MED_LIK_DATO);
  });
});

/** A small deterministic generator (mulberry32), so a failing plan can be made again. */
function tilfeldig(fro: number): () => number {
  let a = fro;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
}

/** 20 activities around March 2026: single days and periods of up to three weeks, some outside the month. */
function generertPlan(fro: number): Aktivitet[] {
  const r = tilfeldig(fro);
  const heltall = (under: number) => Math.floor(r() * under);
  return Array.from({ length: 20 }, () => {
    // Every other plan is crowded: all starts within two weeks.
    const startdato = leggTilDager('2026-02-20', fro % 2 === 0 ? heltall(14) + 12 : heltall(50));
    const lengde = r() < 0.5 ? 0 : heltall(r() < 0.8 ? 6 : 21);
    return med(`T${heltall(5)}`, startdato, leggTilDager(startdato, lengde));
  });
}

describe('beregnManedsrutenett: egenskaper for genererte planer', () => {
  const FRO = Array.from({ length: 200 }, (_, i) => i + 1);

  it.each(FRO)('plan %i', (fro) => {
    const planen = generertPlan(fro);
    const rader = beregnManedsrutenett(planen, 2026, 3);
    const iMars = planen.filter((a) => a.startdato <= '2026-03-31' && a.sluttdato >= '2026-03-01');
    const sett = new Set<string>();

    for (const { dager, blokker: radblokker } of rader) {
      // At most one block per activity in a row, and never two blocks in the same place on a day.
      expect(new Set(radblokker.map((b) => b.aktivitet.id)).size).toBe(radblokker.length);
      for (const d of dager) {
        const berorer = iMars.filter((a) => a.startdato <= d.dato && d.dato <= a.sluttdato);
        const synligeIder = radblokker.filter((b) => b.forste <= d.dato && d.dato <= b.siste).map((b) => b.aktivitet.id);
        expect(d.synlige.map((b) => b.aktivitet.id).sort()).toEqual([...synligeIder].sort());
        expect(new Set(d.synlige.map((b) => b.plass)).size).toBe(d.synlige.length);
        expect(d.synlige.length).toBeLessThanOrEqual(2);
        // The blocks of a day are in the same order as its activities.
        expect(d.synlige.map((b) => b.aktivitet.id)).toEqual(
          d.aktiviteter.map((a) => a.id).filter((id) => synligeIder.includes(id)),
        );
        expect(d.aktiviteter.map((a) => a.id).sort()).toEqual(berorer.map((a) => a.id).sort());
        if (berorer.length <= 2) {
          expect(d.synlige).toHaveLength(berorer.length);
          expect(d.flere).toBe(0);
        }
        if (d.iManeden) {
          expect(d.synlige.length + d.flere).toBe(berorer.length);
          berorer.forEach((a) => sett.add(a.id));
        } else {
          expect(d.flere).toBe(0);
        }
      }
      for (const b of radblokker) {
        expect(b.forste <= b.siste).toBe(true);
        expect(b.fortsFra).toBe(b.aktivitet.startdato < b.forste);
        // A block stays to the end of its period in the row.
        expect(b.siste).toBe(b.aktivitet.sluttdato < dager[6]!.dato ? b.aktivitet.sluttdato : dager[6]!.dato);
        expect(b.fortsTil).toBe(b.aktivitet.sluttdato > dager[6]!.dato);
        expect([0, 1]).toContain(b.plass);
        // The earlier days of the activity's period in the row; there are some only when the block starts late.
        const ventet = dager.filter((d) => b.aktivitet.startdato <= d.dato && d.dato < b.forste);
        expect(b.senStart).toBe(ventet.length > 0);
        // It begins on the first of those days with a free place: before that, two other blocks cover each day.
        for (const { dato } of ventet) {
          const andre = radblokker.filter((x) => x !== b && x.forste <= dato && dato <= x.siste);
          expect(andre).toHaveLength(2);
        }
      }
    }
    // No activity is hidden without being shown or counted on a day of the month (FR-13).
    expect([...sett].sort()).toEqual(iMars.map((a) => a.id).sort());
    // The order of the input does not matter.
    const r = tilfeldig(fro + 1000);
    const stokket = planen.map((a) => [r(), a] as const).sort((x, y) => x[0] - y[0]).map(([, a]) => a);
    expect(beregnManedsrutenett(stokket, 2026, 3)).toEqual(rader);
  });

  it('de genererte planene har dager med skjulte aktiviteter og sene starter', () => {
    const alle = FRO.flatMap((fro) => beregnManedsrutenett(generertPlan(fro), 2026, 3));
    expect(alle.some((rad) => rad.dager.some((d) => d.flere >= 3))).toBe(true);
    expect(alle.some((rad) => rad.blokker.some((b) => b.senStart))).toBe(true);
  });
});
