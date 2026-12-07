/**
 * Story 4.4: deterministic matching of suggestions against the fasit
 * (testplan §7.1, spec «Matching»). Constructed results only.
 */
import { describe, expect, it } from 'vitest';
import { matchForslag } from '../../scripts/eval/matching';
import type { Aktivitetsforslag } from '../../shared/api';
import { fasitAktivitet, fasitDato, fasitFelt, felt, forslag } from './eval-hjelp';

const A1 = fasitAktivitet({ id: 'A1', kildeankre: ['Skyteøvelse på Rena 14.04.2026'] });
const A2 = fasitAktivitet({
  id: 'A2',
  tittel: fasitFelt('Innlevering av rapport'),
  startdato: fasitDato('2026-04-20'),
  sluttdato: fasitDato('2026-04-20'),
  kategori: fasitFelt('F'),
  frist: true,
  kildeankre: ['Innlevering av rapport innen 20.04.2026'],
});

const utdrag = (tekst: string, status: 'verifisert' | 'ikke verifisert' = 'verifisert') => [{ tekst, status }];

describe('kandidater fra kildeutdrag og ankre', () => {
  it('et verifisert utdrag som overlapper ett anker gir funnet', () => {
    const m = matchForslag([forslag({ id: 1 })], [A1, A2]);
    expect(m.funnet).toEqual([{ aktivitetId: 'A1', hovedtreff: 1, duplikater: [] }]);
    expect(m.ikkeFunnet).toEqual(['A2']);
    expect(m.feilaktige).toEqual([]);
    expect(m.tvetydige).toEqual([]);
    expect(m.uavklart).toEqual([]);
  });

  it('overlapp gjelder begge veier og ser bort fra mellomrom og linjeskift', () => {
    const kort = forslag({ id: 1, kildeutdrag: utdrag('Skyteøvelse på Rena') });
    const langt = forslag({ id: 2, kildeutdrag: utdrag('Innlevering  av\nrapport innen 20.04.2026 til staben') });
    const m = matchForslag([kort, langt], [A1, A2]);
    expect(m.funnet.map((f) => [f.aktivitetId, f.hovedtreff])).toEqual([
      ['A1', 1],
      ['A2', 2],
    ]);
  });

  it('bruker ikke et utdrag som ikke er verifisert, og forslaget blir feilaktig', () => {
    const f = forslag({
      id: 1,
      startdato: felt('2026-09-01'),
      kildeutdrag: utdrag('Skyteøvelse på Rena 14.04.2026', 'ikke verifisert'),
    });
    const m = matchForslag([f], [A1]);
    expect(m.feilaktige).toEqual([1]);
    expect(m.ikkeFunnet).toEqual(['A1']);
  });

  it('bruker ikke et utdrag med under 10 tegn, så «mai» ikke gir et tilfeldig treff', () => {
    const a = fasitAktivitet({ id: 'A1', kildeankre: ['Rydding i mai 2027'], startdato: fasitDato('2027-05-03') });
    const f = forslag({ id: 1, tittel: felt('Noe annet'), startdato: felt('2026-01-01'), kildeutdrag: utdrag('mai') });
    expect(matchForslag([f], [a]).feilaktige).toEqual([1]);
  });

  it('et forslag uten kildeutdrag og uten treff på dato og tittel er feilaktig', () => {
    const m = matchForslag([forslag({ id: 1, tittel: felt('Noe helt annet'), startdato: felt('2026-01-01'), kildeutdrag: [] })], [A1]);
    expect(m.feilaktige).toEqual([1]);
  });
});

describe('reserveregelen: lik startdato og felles ord i tittelen', () => {
  const uten = (over: Partial<Aktivitetsforslag> & { id: number }) => forslag({ kildeutdrag: [], ...over });

  it('treffer når startdatoen er lik og tittelen deler et ord på minst 4 tegn', () => {
    const m = matchForslag([uten({ id: 1, tittel: felt('Skyteøvelse for 2. tropp') })], [A1]);
    expect(m.funnet).toEqual([{ aktivitetId: 'A1', hovedtreff: 1, duplikater: [] }]);
  });

  it('godtar startdato og tittel fra akseptert-listen', () => {
    const a = fasitAktivitet({
      id: 'A1',
      startdato: fasitDato('2026-04-14', 'usikker', 'uten-aar', ['2027-04-14']),
      tittel: fasitFelt('Skyteøvelse', 'ok', ['Skarpskyting']),
      kildeankre: ['Skyteøvelse på Rena 14.04.2026'],
    });
    const f = uten({ id: 1, startdato: felt('2027-04-14'), tittel: felt('Skarpskyting Rena') });
    expect(matchForslag([f], [a]).funnet).toHaveLength(1);
  });

  it('treffer ikke ved ulik startdato, eller når bare korte ord er felles', () => {
    expect(matchForslag([uten({ id: 1, startdato: felt('2026-04-15') })], [A1]).feilaktige).toEqual([1]);
    const kort = uten({ id: 2, tittel: felt('Møte på Rena i 2. tropp') });
    const a = fasitAktivitet({ id: 'A1', tittel: fasitFelt('Tur i 2 kp') });
    expect(matchForslag([kort], [a]).feilaktige).toEqual([2]);
  });

  it('brukes ikke når et anker allerede har gitt treff', () => {
    const m = matchForslag([forslag({ id: 1, tittel: felt('Innlevering av rapport'), startdato: felt('2026-04-20') })], [A1, A2]);
    expect(m.funnet.map((f) => f.aktivitetId)).toEqual(['A1']);
  });
});

describe('duplikater', () => {
  // `b` er kortere og kommer først i innholdsrekkefølgen, men har feil startdato.
  const a = forslag({ id: 1, tittel: felt('Skyteøvelse på Rena') });
  const b = forslag({ id: 2, startdato: felt('2026-09-09') });

  it('ett hovedtreff per aktivitet, resten er duplikater', () => {
    const m = matchForslag([a, b], [A1]);
    expect(m.funnet).toHaveLength(1);
    expect(m.funnet[0]!.duplikater).toHaveLength(1);
    expect(m.feilaktige).toEqual([]);
  });

  it('hovedtreffet velges etter innhold, ikke etter hvilket forslag som er riktigst', () => {
    // «Skyteøvelse» (id 2, feil dato) kommer før «Skyteøvelse på Rena» (id 1, riktig) i innholdsrekkefølgen.
    const m = matchForslag([a, b], [A1]);
    expect(m.funnet[0]).toEqual({ aktivitetId: 'A1', hovedtreff: 2, duplikater: [1] });
  });

  it('gir samme resultat uansett rekkefølge', () => {
    const c = forslag({ id: 3, kildeutdrag: utdrag('Innlevering av rapport innen 20.04.2026'), tittel: felt('Rapport') });
    const d = forslag({ id: 4, tittel: felt('Helt annet'), startdato: felt('2026-01-01'), kildeutdrag: [] });
    const alle = [a, b, c, d];
    const forventet = matchForslag(alle, [A1, A2]);
    for (const rekkefolge of [[3, 2, 1, 0], [1, 3, 0, 2], [2, 0, 3, 1]]) {
      expect(matchForslag(rekkefolge.map((i) => alle[i]!), [A1, A2])).toEqual(forventet);
    }
  });
});

describe('tvetydige treff og uavklarte aktiviteter', () => {
  const bredt = forslag({
    id: 1,
    tittel: felt('Skyteøvelse og innlevering'),
    kildeutdrag: utdrag('Skyteøvelse på Rena 14.04.2026 og Innlevering av rapport innen 20.04.2026'),
  });

  it('et utdrag som treffer to aktiviteter gir et tvetydig forslag, verken funnet eller feilaktig', () => {
    const m = matchForslag([bredt], [A1, A2]);
    expect(m.tvetydige).toEqual([{ forslag: 1, kandidater: ['A1', 'A2'] }]);
    expect(m.feilaktige).toEqual([]);
    expect(m.funnet).toEqual([]);
  });

  it('aktivitetene uten entydig treff, men med en tvetydig kandidat, er uavklart og ikke «ikke funnet»', () => {
    const m = matchForslag([bredt], [A1, A2]);
    expect(m.uavklart).toEqual([
      { aktivitetId: 'A1', forslag: [1] },
      { aktivitetId: 'A2', forslag: [1] },
    ]);
    expect(m.ikkeFunnet).toEqual([]);
  });

  it('et tvetydig forslag hindrer ikke at en annen aktivitet er funnet entydig', () => {
    const entydig = forslag({ id: 2 });
    const m = matchForslag([bredt, entydig], [A1, A2]);
    expect(m.funnet.map((f) => f.aktivitetId)).toEqual(['A1']);
    expect(m.uavklart).toEqual([{ aktivitetId: 'A2', forslag: [1] }]);
  });
});

describe('uten forslag', () => {
  it('er alle aktivitetene ikke funnet, også for en gyldig tom liste', () => {
    const m = matchForslag([], [A1, A2]);
    expect(m).toEqual({ funnet: [], ikkeFunnet: ['A1', 'A2'], uavklart: [], feilaktige: [], tvetydige: [] });
  });
});

describe('rettelser etter code review (Story 4.4)', () => {
  it('velger samme hovedtreff når bare feltstatus skiller to forslag, uansett hvilken id modellen ga dem', () => {
    const hovedstatus = (forste: 'ok' | 'usikker', andre: 'ok' | 'usikker') => {
      const alle = [forslag({ id: 1, sluttdato: felt('2026-04-16', forste) }), forslag({ id: 2, sluttdato: felt('2026-04-16', andre) })];
      const id = matchForslag(alle, [A1]).funnet[0]!.hovedtreff;
      return alle.find((f) => f.id === id)!.sluttdato.status;
    };
    expect(hovedstatus('ok', 'usikker')).toBe(hovedstatus('usikker', 'ok'));
  });

  it('finner felles ord i en tittel i NFD (å som a + ring)', () => {
    const a = fasitAktivitet({ id: 'A1', tittel: fasitFelt('Måling') });
    const f = forslag({ id: 1, tittel: felt('Måling'.normalize('NFD')), kildeutdrag: [] });
    expect(matchForslag([f], [a]).funnet).toHaveLength(1);
  });
});
