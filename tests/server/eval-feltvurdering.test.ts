/**
 * Story 4.4: field assessment (value and presented status judged separately,
 * beslutningsgrunnlag §5.3–5.4) and the figures for one run. Constructed
 * results only.
 */
import { describe, expect, it } from 'vitest';
import { matchForslag } from '../../scripts/eval/matching';
import { type Kode, oppsummerKjoring, vurderFelt, vurderForslag } from '../../scripts/eval/feltvurdering';
import type { Forslagsfelt } from '../../shared/api';
import { fasitAktivitet, fasitDato, fasitFelt, felt, forslag } from './eval-hjelp';

const sluttdato = (fasit: ReturnType<typeof fasitDato>, f: Forslagsfelt) => vurderFelt('sluttdato', fasit, f);

describe('feltkodene for en dato', () => {
  const ok = fasitDato('2026-04-16');
  const usikker = fasitDato('2026-04-16', 'usikker', 'uten-aar');
  const manglende = fasitDato('', 'manglende', 'uke');

  const tabell: [string, ReturnType<typeof fasitDato>, Forslagsfelt, Kode][] = [
    ['riktig og ok mot fasit ok', ok, felt('2026-04-16'), 'R'],
    ['riktig og usikker mot fasit ok: unødig usikker', ok, felt('2026-04-16', 'usikker'), 'OU'],
    ['riktig og ok mot fasit usikker: for sikker status', usikker, felt('2026-04-16'), 'OS'],
    ['riktig og usikker mot fasit usikker: korrekt markering', usikker, felt('2026-04-16', 'usikker'), 'R-m'],
    ['feil og ok: falsk sikkerhet', ok, felt('2026-04-17'), 'FS'],
    ['feil og usikker: feil, men varslet', ok, felt('2026-04-17', 'usikker'), 'FU'],
    ['manglende mot fasit ok: mistet verdi', ok, felt('', 'manglende'), 'FM'],
    ['manglende mot fasit manglende: korrekt markering', manglende, felt('', 'manglende'), 'R-m'],
    ['verdi og ok der fasit sier manglende: falsk sikkerhet', manglende, felt('2026-04-16'), 'FS'],
    ['verdi og usikker der fasit sier manglende: feil, men varslet', manglende, felt('2026-04-16', 'usikker'), 'FU'],
    ['ugyldig', ok, felt('2026-04-10', 'ugyldig'), 'FG'],
  ];

  it.each(tabell)('%s', (_navn, fasit, f, forventet) => {
    expect(sluttdato(fasit, f).kode).toBe(forventet);
  });

  it('en verdi fra akseptert-listen er like riktig som verdien', () => {
    const fasit = fasitDato('2026-03-15', 'usikker', 'uten-aar', ['2027-03-15']);
    expect(sluttdato(fasit, felt('2027-03-15', 'usikker')).kode).toBe('R-m');
    expect(sluttdato(fasit, felt('2027-03-15', 'usikker')).verdiRiktig).toBe(true);
  });

  it('ugyldig som er lik fasitens verdi meldes som mulig feil i fasiten', () => {
    const r = sluttdato(ok, felt('2026-04-16', 'ugyldig'));
    expect(r.kode).toBe('FG');
    expect(r.muligFasitfeil).toBe(true);
    expect(sluttdato(ok, felt('2026-04-10', 'ugyldig')).muligFasitfeil).toBe(false);
  });
});

describe('tittel og ansvarsområde er fritekst', () => {
  it('lik etter sammenligningsnokkel er riktig, og akseptert skrivemåte er riktig', () => {
    const fasit = fasitFelt('Innlevering av rapport', 'ok', ['Levere rapport']);
    expect(vurderFelt('tittel', fasit, felt('Innlevering  av\nrapport')).kode).toBe('R');
    expect(vurderFelt('tittel', fasit, felt('Levere rapport')).kode).toBe('R');
  });

  it('annen verdi er tekstavvik, uansett presentert status, og er ikke en feil før manuell vurdering', () => {
    const fasit = fasitFelt('Innlevering av rapport');
    expect(vurderFelt('tittel', fasit, felt('Rapportering')).kode).toBe('Tekstavvik');
    expect(vurderFelt('tittel', fasit, felt('Rapportering', 'usikker')).kode).toBe('Tekstavvik');
  });

  it('tom verdi mot fasit manglende er riktig, og en verdi mot fasit manglende er ikke tekstavvik', () => {
    const fasit = fasitFelt('', 'manglende');
    expect(vurderFelt('ansvarsomrade', fasit, felt('', 'manglende')).kode).toBe('R-m');
    expect(vurderFelt('ansvarsomrade', fasit, felt('Troppssjef')).kode).toBe('FS');
  });
});

describe('kategori', () => {
  it('er eksakt tekst, så feil kode er falsk sikkerhet og ikke tekstavvik', () => {
    expect(vurderFelt('kategori', fasitFelt('Ø'), felt('U')).kode).toBe('FS');
    expect(vurderFelt('kategori', fasitFelt('Ø'), felt('Ø')).kode).toBe('R');
    expect(vurderFelt('kategori', fasitFelt('A'), felt('A')).kode).toBe('R');
  });
});

describe('ett forslag mot én aktivitet', () => {
  const a = fasitAktivitet();

  it('et riktig forslag har ingen nødvendige feltendringer og intet kontrollbehov', () => {
    const v = vurderForslag(forslag({ id: 1 }), a);
    expect(Object.values(v.felter).map((f) => f.kode)).toEqual(['R', 'R', 'R', 'R', 'R']);
    expect(v.nodvendigeFeltendringer).toBe(0);
    expect(v.sarskiltKontrollbehov).toBe(0);
    expect(v.utdragKontroll).toBe(false);
  });

  it('nødvendig feltendring er manglende, ugyldig, falsk sikkerhet og feil verdi som er varslet; et korrekt markert manglende felt teller også', () => {
    const fasit = fasitAktivitet({ ansvarsomrade: fasitFelt('', 'manglende') });
    const f = forslag({
      id: 1,
      ansvarsomrade: felt('', 'manglende'), // R-m, men må fylles inn
      startdato: felt('2026-04-15'), // FS
      sluttdato: felt('2026-04-17', 'usikker'), // FU
      kategori: felt('U', 'ugyldig'), // FG
    });
    expect(vurderForslag(f, fasit).nodvendigeFeltendringer).toBe(4);
  });

  it('tekstavvik teller ikke som nødvendig endring, men telles og vises', () => {
    const v = vurderForslag(forslag({ id: 1, tittel: felt('Skarpskyting') }), a);
    expect(v.felter.tittel.kode).toBe('Tekstavvik');
    expect(v.nodvendigeFeltendringer).toBe(0);
    expect(v.tekstavvik).toEqual([{ felt: 'tittel', fasit: 'Skyteøvelse', forslag: 'Skarpskyting', presentert: 'ok' }]);
  });

  it('særskilt kontrollbehov er usikker med riktig verdi, og ikke-verifiserte utdrag eller ingen utdrag', () => {
    const usikkert = vurderForslag(forslag({ id: 1, sluttdato: felt('2026-04-16', 'usikker') }), a);
    expect(usikkert.sarskiltKontrollbehov).toBe(1);
    expect(usikkert.nodvendigeFeltendringer).toBe(0);
    const ikkeVerifisert = vurderForslag(
      forslag({ id: 1, kildeutdrag: [{ tekst: 'Skyteøvelse på Rena 14.04.2026', status: 'ikke verifisert' }] }),
      a,
    );
    expect(ikkeVerifisert.utdragKontroll).toBe(true);
    expect(vurderForslag(forslag({ id: 1, kildeutdrag: [] }), a).utdragKontroll).toBe(true);
  });
});

describe('tallene for én kjøring', () => {
  const frist = fasitAktivitet({
    id: 'A2',
    tittel: fasitFelt('Innlevering av rapport'),
    ansvarsomrade: fasitFelt('', 'manglende'),
    startdato: fasitDato('2026-04-20', 'usikker', 'uten-aar', ['2027-04-20']),
    sluttdato: fasitDato('2026-04-20', 'usikker', 'uten-aar', ['2027-04-20']),
    kategori: fasitFelt('F'),
    frist: true,
    kildeankre: ['Innlevering av rapport innen 20.04.2026'],
  });
  const annet = fasitAktivitet({
    id: 'A3',
    tittel: fasitFelt('Kaffe med sjefen'),
    kategori: fasitFelt('A'),
    startdato: fasitDato('2026-05-01'),
    sluttdato: fasitDato('2026-05-01'),
    kildeankre: ['Kaffe med sjefen 01.05.2026'],
  });
  const mistet = fasitAktivitet({ id: 'A4', kildeankre: ['Mistet aktivitet 02.06.2026'], startdato: fasitDato('2026-06-02') });
  const aktiviteter = [fasitAktivitet({ id: 'A1' }), frist, annet, mistet];

  const forslagene = [
    forslag({ id: 1 }), // A1 riktig
    forslag({
      id: 2,
      tittel: felt('Innlevering av rapport'),
      ansvarsomrade: felt('Troppssjef'), // fasit manglende, ok → FS
      startdato: felt('2027-04-20', 'usikker'), // akseptert
      sluttdato: felt('2026-04-21', 'usikker'), // FU
      kategori: felt('F'),
      kildeutdrag: [{ tekst: 'Innlevering av rapport innen 20.04.2026', status: 'verifisert' }],
    }),
    forslag({
      id: 3,
      tittel: felt('Kaffe'),
      kategori: felt('M'), // modellen sa M, fasit A
      startdato: felt('2026-05-01'),
      sluttdato: felt('2026-05-01'),
      ansvarsomrade: felt('', 'manglende'),
      kildeutdrag: [{ tekst: 'Kaffe med sjefen 01.05.2026', status: 'verifisert' }],
    }),
    forslag({
      id: 4, // feilaktig: to felt presentert ok, og et ikke-verifisert utdrag
      tittel: felt('Spøkelsesmarsj'),
      startdato: felt('2026-01-01'),
      kildeutdrag: [{ tekst: 'Spøkelsesmarsj', status: 'ikke verifisert' }],
    }),
    forslag({ id: 5, tittel: felt('Skyteøvelse på Rena'), ansvarsomrade: felt('', 'manglende') }), // duplikat av A1, senere i innholdsrekkefølgen
  ];
  const m = matchForslag(forslagene, aktiviteter);
  const q = oppsummerKjoring(forslagene, aktiviteter, m);

  it('teller aktiviteter, funnet, ikke funnet, feilaktige og duplikater', () => {
    expect(m.funnet.map((f) => f.aktivitetId)).toEqual(['A1', 'A2', 'A3']);
    expect(q).toMatchObject({ antallFasit: 4, funnet: 3, ikkeFunnet: 1, uavklart: 0, feilaktige: 1, tvetydige: 0, duplikater: 1 });
  });

  it('teller dato riktig for alle, for frister og for aktiviteter med ufullstendige datoer', () => {
    expect(q.datoer.alle).toEqual({ antall: 3, startdatoRiktig: 3, sluttdatoRiktig: 2 });
    expect(q.datoer.frister).toEqual({ antall: 1, startdatoRiktig: 1, sluttdatoRiktig: 0 });
    expect(q.datoer.ufullstendige).toEqual({ antall: 1, startdatoRiktig: 1, sluttdatoRiktig: 0 });
  });

  it('viser feltkodene for hovedtreff og for duplikater hver for seg, og falsk sikkerhet først', () => {
    // Forslag 2 har falsk sikkerhet i ansvarsområdet, forslag 3 i kategorien.
    expect(q.koder.hovedtreff.FS).toBe(2);
    expect(q.koder.hovedtreff.FU).toBe(1);
    expect(q.koder.duplikater.FS).toBe(0);
    expect(q.falskSikkerhet.hovedtreff).toBe(q.koder.hovedtreff.FS);
    expect(q.falskSikkerhet.duplikater).toBe(q.koder.duplikater.FS);
  });

  it('teller falsk sikkerhet i et feilaktig forslag som felt presentert som ok', () => {
    // Forslag 4 har tittel, ansvarsområde, sluttdato og kategori som ok (startdato også): fem felt.
    expect(q.falskSikkerhet.feilaktige).toBe(5);
  });

  it('teller kategori riktig og bruken av «Annet»', () => {
    expect(q.kategori).toEqual({
      riktig: 2,
      annetIForslag: 0,
      annetIFasit: 1,
      annetFeilIForslag: 0,
      annetMistet: 1,
    });
  });

  it('viser andelen forslag med manglende ansvarsområde av alle forslag', () => {
    expect(q.ansvarsomradeManglende).toEqual({ antall: 2, avForslag: 5 });
  });

  it('teller kildeutdrag verifisert og ikke verifisert over alle forslag', () => {
    expect(q.kildeutdrag).toEqual({ verifisert: 4, ikkeVerifisert: 1 });
  });

  it('regner kontrollarbeid per funnet forslag og samlet', () => {
    expect(q.kontrollarbeid.funnetForslag).toBe(3);
    expect(q.kontrollarbeid.nodvendigeFeltendringerPerForslag).toHaveLength(3);
    expect(q.kontrollarbeid.nodvendigeFeltendringer).toBe(
      q.kontrollarbeid.nodvendigeFeltendringerPerForslag.reduce((a, b) => a + b, 0),
    );
  });

  it('har en tom kjøring med alle aktiviteter som ikke funnet', () => {
    const tom = oppsummerKjoring([], aktiviteter, matchForslag([], aktiviteter));
    expect(tom).toMatchObject({ antallFasit: 4, funnet: 0, ikkeFunnet: 4, feilaktige: 0 });
    expect(tom.ansvarsomradeManglende).toEqual({ antall: 0, avForslag: 0 });
  });
});

describe('rettelser etter code review (Story 4.4)', () => {
  const kvalitet = (liste: ReturnType<typeof forslag>[], aktiviteter: ReturnType<typeof fasitAktivitet>[]) =>
    oppsummerKjoring(liste, aktiviteter, matchForslag(liste, aktiviteter));

  it('regner ikke en akseptert kategori som feil eller mistet «Annet»', () => {
    const annetAkseptert = fasitAktivitet({ kategori: fasitFelt('Ø', 'usikker', ['A']) });
    expect(kvalitet([forslag({ id: 1, kategori: felt('A', 'usikker') })], [annetAkseptert]).kategori.annetFeilIForslag).toBe(0);
    const annetIFasit = fasitAktivitet({ kategori: fasitFelt('A', 'usikker', ['Ø']) });
    expect(kvalitet([forslag({ id: 1 })], [annetIFasit]).kategori.annetMistet).toBe(0);
  });

  it('teller hvor mange frister og ufullstendige datoer fasiten har, også når ingen er funnet', () => {
    const aktiviteter = [
      fasitAktivitet({ id: 'A1', frist: true }),
      fasitAktivitet({ id: 'A2', sluttdato: fasitDato('', 'manglende', 'uke'), kildeankre: ['Noe annet i uke 5'] }),
    ];
    expect(kvalitet([], aktiviteter).iFasit).toEqual({ frister: 1, ufullstendige: 1 });
  });

  it('flagger utdragene til kontroll når ett ikke er verifisert, selv om et annet er det', () => {
    const f = forslag({
      id: 1,
      kildeutdrag: [
        { tekst: 'Skyteøvelse på Rena 14.04.2026', status: 'verifisert' },
        { tekst: 'Dette står ikke i dokumentet', status: 'ikke verifisert' },
      ],
    });
    expect(vurderForslag(f, fasitAktivitet()).utdragKontroll).toBe(true);
    expect(kvalitet([f], [fasitAktivitet()]).kontrollarbeid.utdragTilKontroll).toBe(1);
  });
});

describe('tellerne for «Annet» når modellen bruker kategorien', () => {
  const tell = (forslagKategori: string, fasitKategori: string) => {
    const liste = [forslag({ id: 1, kategori: felt(forslagKategori) })];
    const aktiviteter = [fasitAktivitet({ kategori: fasitFelt(fasitKategori) })];
    return oppsummerKjoring(liste, aktiviteter, matchForslag(liste, aktiviteter)).kategori;
  };

  it('teller «Annet» satt feil når fasiten har en annen kategori', () => {
    expect(tell('A', 'Ø')).toEqual({ riktig: 0, annetIForslag: 1, annetIFasit: 0, annetFeilIForslag: 1, annetMistet: 0 });
  });

  it('teller «Annet» riktig satt som verken feil eller mistet', () => {
    expect(tell('A', 'A')).toEqual({ riktig: 1, annetIForslag: 1, annetIFasit: 1, annetFeilIForslag: 0, annetMistet: 0 });
  });
});
