import { describe, expect, it } from 'vitest';
import type { Aktivitet, AktivitetInput } from '../../../shared/api';
import {
  avklarFullforing,
  formaterAr,
  hindringer,
  hindringstekst,
  kalenderarEtterFullforing,
  oppsummer,
  tilCommitKropp,
  tilGjennomgangForslag,
  type Behandling,
  type GjennomgangForslag,
} from '../../../client/src/fullforing/regler';

const gyldig = {
  tittel: 'FIKTIV øvelse',
  ansvarsomrade: 'S3',
  startdato: '2026-03-10',
  sluttdato: '2026-03-12',
  kategori: 'Ø',
  merknader: '',
};

let nr = 0;
function f(behandling: Behandling, verdier: Partial<Record<keyof typeof gyldig, string | null>> = {}): GjennomgangForslag {
  return { id: ++nr, behandling, verdier: { ...gyldig, ...verdier } };
}

const akt = (id: string, felt: Partial<AktivitetInput> = {}): Aktivitet => ({ id, ...gyldig, ...felt });

describe('hindringer og årsak', () => {
  it('teller ubehandlede og godkjente med feil, og ignorerer avviste med feil', () => {
    const liste = [f('ubehandlet'), f('godkjent', { sluttdato: '2026-03-01' }), f('avvist', { tittel: '' }), f('godkjent')];
    expect(hindringer(liste)).toEqual({ ubehandlet: 1, medFeil: 1 });
  });

  it('nevner bare hindringene som finnes, med riktig entall og flertall', () => {
    const atte = Array.from({ length: 8 }, () => f('ubehandlet'));
    expect(hindringstekst([...atte, f('godkjent', { tittel: '' })])).toBe(
      'Kan ikke gå til oppsummering ennå: 8 forslag er ikke behandlet. 1 godkjent forslag har felt som må rettes.',
    );
    expect(hindringstekst([f('ubehandlet')])).toBe('Kan ikke gå til oppsummering ennå: 1 forslag er ikke behandlet.');
    expect(hindringstekst([f('godkjent', { tittel: '' }), f('godkjent', { kategori: null })])).toBe(
      'Kan ikke gå til oppsummering ennå: 2 godkjente forslag har felt som må rettes.',
    );
  });

  it('gir ingen årsak når alt er behandlet uten feil, også med bare avviste', () => {
    expect(hindringstekst([f('godkjent'), f('avvist', { tittel: '' })])).toBeNull();
    expect(hindringstekst([f('avvist')])).toBeNull();
  });

  it('behandler en dato som null som manglende', () => {
    expect(hindringer([f('godkjent', { startdato: null })]).medFeil).toBe(1);
  });
});

describe('oppsummering og commit-kropp', () => {
  it('teller lagres, forkastes og berørte kalenderår', () => {
    const liste = [f('godkjent'), f('godkjent', { startdato: '2026-12-30', sluttdato: '2027-01-02' }), f('avvist'), f('avvist')];
    expect(oppsummer(liste)).toEqual({ lagres: 2, forkastes: 2, ar: [2026, 2027] });
  });

  it('gir alle år i en aktivitet som varer over flere år', () => {
    expect(oppsummer([f('godkjent', { startdato: '2025-11-01', sluttdato: '2027-02-01' })]).ar).toEqual([2025, 2026, 2027]);
  });

  it('formaterer år', () => {
    expect(formaterAr([2026])).toBe('2026');
    expect(formaterAr([2026, 2027])).toBe('2026 og 2027');
    expect(formaterAr([2025, 2026, 2027])).toBe('2025, 2026 og 2027');
  });

  it('sender bare godkjente, med nøyaktig de seks feltene og tom streng for tom merknad', () => {
    const kropp = tilCommitKropp([f('avvist', { tittel: 'Avvist' }), f('godkjent', { merknader: null }), f('ubehandlet')]);
    expect(kropp).toEqual({ aktiviteter: [gyldig] });
    expect(Object.keys(kropp.aktiviteter[0]!).sort()).toEqual(Object.keys(gyldig).sort());
  });
});

describe('kalenderårregelen', () => {
  const a = (startdato: string, sluttdato: string): AktivitetInput => ({ ...gyldig, startdato, sluttdato });
  it('1: bare 2027 mens 2026 er valgt → 2027', () => {
    expect(kalenderarEtterFullforing(2026, [a('2027-02-01', '2027-02-03')])).toBe(2027);
  });
  it('2: 2026 og 2027 mens 2026 er valgt → 2026', () => {
    expect(kalenderarEtterFullforing(2026, [a('2026-05-01', '2026-05-02'), a('2027-02-01', '2027-02-03')])).toBe(2026);
  });
  it('3: 2025 og 2027 mens 2026 er valgt → året til tidligste startdato (2025)', () => {
    expect(kalenderarEtterFullforing(2026, [a('2027-02-01', '2027-02-03'), a('2025-02-01', '2025-02-03')])).toBe(2025);
  });
  it('en aktivitet som krysser årsskiftet beholder valgt år', () => {
    expect(kalenderarEtterFullforing(2027, [a('2026-12-30', '2027-01-02')])).toBe(2027);
  });
  it('en aktivitet fra 2025 til 2027 berører 2026', () => {
    expect(kalenderarEtterFullforing(2026, [a('2025-12-01', '2027-01-01')])).toBe(2026);
  });
});

describe('avklarFullforing (utfall uten svar)', () => {
  const forrige = [akt('1', { tittel: 'Gammel' })];
  const sendt: AktivitetInput[] = [{ ...gyldig, tittel: 'A' }, { ...gyldig, tittel: 'B' }];

  it('lagret: alle sendte finnes som nye og resten er uendret', () => {
    expect(avklarFullforing(forrige, [...forrige, akt('2', { tittel: 'B' }), akt('3', { tittel: 'A' })], sendt)).toBe('lagret');
  });
  it('lagret også med duplikate forslag (multisett)', () => {
    const dobbel = [sendt[0]!, sendt[0]!];
    expect(avklarFullforing(forrige, [...forrige, akt('2', { tittel: 'A' }), akt('3', { tittel: 'A' })], dobbel)).toBe('lagret');
    expect(avklarFullforing(forrige, [...forrige, akt('2', { tittel: 'A' })], dobbel)).toBe('uavklart');
  });
  it('ikke funnet: ingen nye og planen er uendret', () => {
    expect(avklarFullforing(forrige, [...forrige], sendt)).toBe('ikke-funnet');
  });
  it('uavklart: delvis treff', () => {
    expect(avklarFullforing(forrige, [...forrige, akt('2', { tittel: 'A' })], sendt)).toBe('uavklart');
  });
  it('uavklart: andre endringer i planen (for eksempel fra en annen fane)', () => {
    expect(avklarFullforing(forrige, [akt('1', { tittel: 'Endret' }), akt('2', { tittel: 'A' }), akt('3', { tittel: 'B' })], sendt)).toBe('uavklart');
    expect(avklarFullforing(forrige, [], sendt)).toBe('uavklart');
    expect(avklarFullforing(forrige, [...forrige, akt('9', { tittel: 'Annen' })], sendt)).toBe('uavklart');
  });
  it('uavklart: planen før kallet er ukjent', () => {
    expect(avklarFullforing(null, [], sendt)).toBe('uavklart');
  });
  it('sammenligner etter rensTekst (CRLF og NFC)', () => {
    const med: AktivitetInput[] = [{ ...gyldig, merknader: 'a\r\nb' }];
    expect(avklarFullforing([], [akt('2', { merknader: 'a\nb' })], med)).toBe('lagret');
  });
});

describe('tilGjennomgangForslag (fra gjennomgangstilstanden i 3.4)', () => {
  const felt = (verdi: string) => ({ verdi, status: 'ok' as const });
  const forslag = (id: number, tittel: string) => ({
    id,
    tittel: felt(tittel),
    ansvarsomrade: felt('S3'),
    startdato: felt('2026-03-10'),
    sluttdato: felt('2026-03-12'),
    kategori: felt('Ø'),
    merknader: felt(''),
    kildeutdrag: [],
  });

  it('henter verdier fra forslagene og behandling per id, ubehandlet når den mangler', () => {
    const r = tilGjennomgangForslag([forslag(1, 'A'), forslag(2, 'B')], { 1: 'godkjent' });
    expect(r.map((x) => [x.id, x.behandling, x.verdier.tittel])).toEqual([[1, 'godkjent', 'A'], [2, 'ubehandlet', 'B']]);
    expect(tilCommitKropp(r).aktiviteter).toEqual([{ tittel: 'A', ansvarsomrade: 'S3', startdato: '2026-03-10', sluttdato: '2026-03-12', kategori: 'Ø', merknader: '' }]);
  });

  it('bruker de redigerte verdiene i `redigering` (3.5), ikke øyeblikksbildet i `forslag`', () => {
    const rediger = { verdier: { ...gyldig, tittel: 'Rettet tittel', startdato: null } };
    const r = tilGjennomgangForslag([forslag(1, 'Original'), forslag(2, 'B')], { 1: 'godkjent', 2: 'godkjent' }, { 1: rediger });
    expect(r[0]!.verdier).toEqual(rediger.verdier);
    expect(r[1]!.verdier.tittel).toBe('B');
    expect(hindringer(r)).toEqual({ ubehandlet: 0, medFeil: 1 });
  });
});
