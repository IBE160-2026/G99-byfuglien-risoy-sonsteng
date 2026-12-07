/**
 * Story 4.4: the fasit format and the checks made before any call to the
 * model (testplan §7, beslutningsgrunnlag §4). No key, no network.
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { createTextExtractor } from '../../server/adapters/tekstuttrekk/index';
import { demoHash } from '../../server/adapters/demo/index';
import { formatFraInnhold } from '../../server/core/analyse';
import { kontrollerFasit, lesFasit, sha256, teksthash } from '../../scripts/eval/fasit';
import { rensTekst } from '../../shared/tekst';
import { fasitAktivitet, fasitDato, fasitFelt, HASH_A, HASH_B, lagFasit } from './eval-hjelp';

const FIL = 'FIKTIV-eksempel.fasit.json';
const TEKST = 'FIKTIVT DOKUMENT\nSkyteøvelse på Rena 14.04.2026–16.04.2026.\nInnlevering av rapport innen 20.04.2026.';
const BYTES = new TextEncoder().encode('fiktiv filinnhold');

/** A fasit whose hashes match BYTES and TEKST. */
function fasitMedRiktigeHasher(aktiviteter = [fasitAktivitet()]) {
  const fasit = lagFasit(aktiviteter);
  fasit.dokument.filhash = sha256(BYTES);
  fasit.dokument.teksthash = teksthash(TEKST);
  return fasit;
}
const kontroller = (fasit = fasitMedRiktigeHasher(), tekst = TEKST, filbytes: Uint8Array = BYTES) =>
  kontrollerFasit(fasit, { filnavn: FIL, filbytes, tekst });

describe('lesFasit', () => {
  it('godtar formatet fra beslutningsgrunnlaget med filhash og teksthash', () => {
    const resultat = lesFasit(JSON.parse(JSON.stringify(lagFasit())), FIL);
    expect(resultat).toHaveProperty('fasit');
  });

  it('avviser et ukjent felt, så en skrivefeil fanges', () => {
    const rå = { ...lagFasit(), ekstra: 1 };
    const resultat = lesFasit(rå, FIL);
    expect(resultat).toHaveProperty('feil');
    expect((resultat as { feil: string[] }).feil.join('\n')).toContain(FIL);
  });

  it('avviser sha256 uten filhash og teksthash (Lars sitt utkast er endret)', () => {
    const { filhash: _f, teksthash: _t, ...resten } = lagFasit().dokument;
    const rå = { ...lagFasit(), dokument: { ...resten, sha256: HASH_B } };
    expect(lesFasit(rå, FIL)).toHaveProperty('feil');
  });

  it('avviser en hash som ikke er 64 små heksadesimale tegn', () => {
    const fasit = lagFasit();
    fasit.dokument.filhash = 'ABC';
    expect(lesFasit(fasit, FIL)).toHaveProperty('feil');
  });

  it('avviser formatversjon annet enn 1', () => {
    expect(lesFasit({ ...lagFasit(), formatversjon: 2 }, FIL)).toHaveProperty('feil');
  });

  it('avviser status «ugyldig» med melding som nevner fil, aktivitet og feltet', () => {
    const rå = JSON.parse(JSON.stringify(lagFasit([fasitAktivitet({ id: 'A7' })])));
    rå.aktiviteter[0].sluttdato.status = 'ugyldig';
    const resultat = lesFasit(rå, FIL) as { feil: string[] };
    const tekst = resultat.feil.join('\n');
    expect(tekst).toContain(FIL);
    expect(tekst).toContain('A7');
    expect(tekst).toContain('ugyldig');
    expect(tekst).toContain('sluttdato');
  });

  it('avviser en datotype utenfor listen', () => {
    const rå = JSON.parse(JSON.stringify(lagFasit()));
    rå.aktiviteter[0].startdato.datotype = 'omtrent';
    expect(lesFasit(rå, FIL)).toHaveProperty('feil');
  });

  it('avviser en fasit uten aktiviteter og en id som brukes to ganger', () => {
    expect(lesFasit(lagFasit([]), FIL)).toHaveProperty('feil');
    const dobbel = lagFasit([fasitAktivitet({ id: 'A1' }), fasitAktivitet({ id: 'A1', kildeankre: ['annet'] })]);
    const resultat = lesFasit(dobbel, FIL) as { feil: string[] };
    expect(resultat.feil.join('\n')).toContain('A1');
  });
});

describe('kontrollerFasit', () => {
  it('godtar en fasit der hasher og ankre stemmer', () => {
    expect(kontroller()).toEqual([]);
  });

  it('avviser en endret fil med melding om filen, ikke om uttrekket', () => {
    const feil = kontroller(fasitMedRiktigeHasher(), TEKST, new TextEncoder().encode('endret'));
    expect(feil).toHaveLength(1);
    expect(feil[0]).toContain(FIL);
    expect(feil[0]).toMatch(/filen er endret/i);
  });

  it('skiller en endret tekst fra en endret fil: filen er uendret, men uttrekket er endret', () => {
    const feil = kontroller(fasitMedRiktigeHasher(), TEKST + ' ekstra');
    expect(feil.join('\n')).toMatch(/uttrekk/i);
    expect(feil.join('\n')).toMatch(/teksthash/i);
    expect(feil.join('\n')).not.toMatch(/filen er endret/i);
  });

  it('avviser et anker som ikke står ordrett i teksten, med aktivitets-id', () => {
    const fasit = fasitMedRiktigeHasher([fasitAktivitet({ id: 'A3', kildeankre: ['Skarpskyting på Rena'] })]);
    const feil = kontroller(fasit);
    expect(feil).toHaveLength(1);
    expect(feil[0]).toContain('A3');
    expect(feil[0]).toContain('Skarpskyting på Rena');
  });

  it('sammenligner ankre etter sammenligningsnokkel, så linjeskift og mellomrom ikke betyr noe', () => {
    const fasit = fasitMedRiktigeHasher([fasitAktivitet({ kildeankre: ['Skyteøvelse   på\nRena 14.04.2026'] })]);
    expect(kontroller(fasit)).toEqual([]);
  });

  it('avviser en aktivitet uten anker og et tomt anker', () => {
    expect(kontroller(fasitMedRiktigeHasher([fasitAktivitet({ id: 'A4', kildeankre: [] })])).join('\n')).toContain('A4');
    expect(kontroller(fasitMedRiktigeHasher([fasitAktivitet({ id: 'A5', kildeankre: ['  '] })])).join('\n')).toContain('A5');
  });

  it('avviser et anker som er inneholdt i, eller inneholder, et anker for en annen aktivitet', () => {
    const fasit = fasitMedRiktigeHasher([
      fasitAktivitet({ id: 'A1', kildeankre: ['Skyteøvelse på Rena'] }),
      fasitAktivitet({ id: 'A2', kildeankre: ['Skyteøvelse på Rena 14.04.2026–16.04.2026'] }),
    ]);
    const feil = kontroller(fasit).join('\n');
    expect(feil).toContain('A1');
    expect(feil).toContain('A2');
    expect(feil).toMatch(/entydig/i);
  });

  it('godtar to ankre for samme aktivitet som overlapper', () => {
    const fasit = fasitMedRiktigeHasher([
      fasitAktivitet({ id: 'A1', kildeankre: ['Skyteøvelse på Rena', 'Skyteøvelse på Rena 14.04.2026'] }),
    ]);
    expect(kontroller(fasit)).toEqual([]);
  });

  it('avviser en kategori utenfor listen, men godtar «A» (Annet)', () => {
    const ugyldig = fasitMedRiktigeHasher([fasitAktivitet({ id: 'A6', kategori: fasitFelt('X') })]);
    expect(kontroller(ugyldig).join('\n')).toMatch(/A6.*kategori/s);
    expect(kontroller(fasitMedRiktigeHasher([fasitAktivitet({ kategori: fasitFelt('A') })]))).toEqual([]);
  });

  it('avviser «manglende» med verdi eller med akseptert verdi', () => {
    const medVerdi = fasitMedRiktigeHasher([fasitAktivitet({ id: 'A8', ansvarsomrade: fasitFelt('2. tropp', 'manglende') })]);
    expect(kontroller(medVerdi).join('\n')).toMatch(/A8.*ansvarsomrade/s);
    const medAkseptert = fasitMedRiktigeHasher([
      fasitAktivitet({ id: 'A9', sluttdato: fasitDato('', 'manglende', 'ingen', ['2026-04-16']) }),
    ]);
    expect(kontroller(medAkseptert).join('\n')).toMatch(/A9.*sluttdato/s);
  });

  it('avviser en tom streng i akseptert og en dato som ikke finnes i kalenderen', () => {
    const tom = fasitMedRiktigeHasher([fasitAktivitet({ id: 'B1', tittel: fasitFelt('Skyteøvelse', 'ok', ['']) })]);
    expect(kontroller(tom).join('\n')).toMatch(/B1.*akseptert/s);
    const dato = fasitMedRiktigeHasher([fasitAktivitet({ id: 'B2', startdato: fasitDato('2026-02-30') })]);
    expect(kontroller(dato).join('\n')).toMatch(/B2.*startdato/s);
  });

  it('samler alle feil i stedet for å stoppe ved den første', () => {
    const fasit = fasitMedRiktigeHasher([
      fasitAktivitet({ id: 'C1', kategori: fasitFelt('X'), kildeankre: ['finnes ikke'] }),
    ]);
    expect(kontroller(fasit).length).toBeGreaterThanOrEqual(2);
  });
});

describe('hashene (AD-11)', () => {
  it('teksthash er samme hash som demo-adapteren bruker, også med CRLF og U+00A0', () => {
    const tekst = 'Linje en\r\nLinje to   med   mellomrom\n';
    expect(teksthash(tekst)).toBe(demoHash(rensTekst(tekst)));
    expect(teksthash(tekst)).toMatch(/^[0-9a-f]{64}$/);
  });

  it('sha256 av filen er SHA-256 i små heksadesimale tegn', () => {
    expect(sha256(new TextEncoder().encode('abc'))).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
    expect(HASH_A).toHaveLength(64);
  });

  it('teksthash av uttrukket tekst fra TEST-01–04 er lik hashen i testdata/demo/manifest.json', async () => {
    const rot = path.resolve(import.meta.dirname, '../../testdata');
    const manifest = JSON.parse(await readFile(path.join(rot, 'demo/manifest.json'), 'utf8')) as {
      dokumenter: { dokument: string; sha256: string }[];
    };
    const uttrekk = createTextExtractor();
    const sjekket: string[] = [];
    for (const { dokument, sha256: forventet } of manifest.dokumenter) {
      if (!dokument.startsWith('TEST-')) continue;
      const bytes = new Uint8Array(await readFile(path.join(rot, dokument)));
      const format = formatFraInnhold(bytes)!;
      const tekst = rensTekst(await uttrekk.trekkUt(bytes, format));
      expect(teksthash(tekst), dokument).toBe(forventet);
      sjekket.push(dokument);
    }
    expect(sjekket).toHaveLength(4);
  });
});

describe('rettelser etter code review (Story 4.4)', () => {
  const med = (over: Parameters<typeof fasitAktivitet>[0]) => kontroller(fasitMedRiktigeHasher([fasitAktivitet(over)])).join('\n');

  it('avviser en kategori utenfor listen også i akseptert', () => {
    expect(med({ id: 'D1', kategori: fasitFelt('Ø', 'ok', ['X']) })).toMatch(/D1.*kategori.*«X»/s);
    expect(med({ kategori: fasitFelt('Ø', 'ok', ['A']) })).toBe('');
  });

  it('avviser et anker som er kortere enn 10 tegn, så «Rena» ikke treffer tilfeldig', () => {
    expect(med({ id: 'D2', kildeankre: ['Rena'] })).toMatch(/D2.*for kort.*«Rena»/s);
    expect(med({ kildeankre: ['Skyteøvels'] })).toBe('');
  });

  it('avviser tittel og ansvarsområde uten verdi når statusen ikke er «manglende»', () => {
    expect(med({ id: 'D3', tittel: fasitFelt(' ') })).toMatch(/D3.*tittel.*mangler verdi/s);
    expect(med({ id: 'D4', ansvarsomrade: fasitFelt('', 'usikker') })).toMatch(/D4.*ansvarsomrade.*mangler verdi/s);
  });

  it('skriver avvisningene fra skjemaet på norsk', () => {
    const rå = JSON.parse(JSON.stringify(lagFasit())) as Record<string, unknown> & { aktiviteter: { startdato: { status: string } }[] };
    rå.aktiviteter[0]!.startdato.status = 'ugyldig';
    rå.ekstra = 1;
    delete rå.laget_av;
    const tekst = (lesFasit(rå, FIL) as { feil: string[] }).feil.join('\n');
    expect(tekst).not.toMatch(/Invalid|Unrecognized|expected/);
    expect(tekst).toMatch(/Ukjent nøkkel/);
  });
});

describe('lesFasit: den godkjente v0.3-formen', () => {
  /** Same content as lagFasit, laid out the way the approved v0.3 files are. */
  function v03(endre: (rå: Record<string, any>) => void = () => {}): Record<string, any> {
    const rå = structuredClone(lagFasit([fasitAktivitet()])) as Record<string, any>;
    const { fil, filhash, teksthash: tekst, beskrivelse } = rå.dokument;
    rå.dokument = { fil: fil.replace(/^testdata\//, ''), sha256: tekst, beskrivelse };
    rå.metadata = { fasitversjon: '0.3', fil_sha256: filhash };
    endre(rå);
    return rå;
  }

  const les = (rå: unknown) => lesFasit(rå, FIL);

  it('leser v0.3 uten å endre verdier: hashene og stien flyttes til sine felt', () => {
    const forventet = lagFasit([fasitAktivitet()]);
    expect(les(v03())).toEqual({ fasit: forventet });
  });

  it('leser null som manglende dato', () => {
    const manglende = { verdi: null, status: 'manglende', datotype: 'ingen', akseptert: [] };
    const resultat = les(v03((rå) => (rå.aktiviteter[0].sluttdato = manglende)));
    expect(resultat).toMatchObject({ fasit: { aktiviteter: [{ sluttdato: { verdi: '', status: 'manglende' } }] } });
  });

  it('null sammen med status «ok» avvises fortsatt av innholdskontrollen', () => {
    const resultat = les(v03((rå) => (rå.aktiviteter[0].startdato.verdi = null)));
    if (!('fasit' in resultat)) throw new Error('forventet lesbar form');
    const feil = kontrollerFasit(resultat.fasit, { filnavn: FIL, filbytes: BYTES, tekst: TEKST });
    expect(feil.join('\n')).toContain('felt «startdato»: «» er ikke en gyldig kalenderdato');
  });

  it('endrer ikke innlest objekt', () => {
    const rå = v03();
    const kopi = structuredClone(rå);
    les(rå);
    expect(rå).toEqual(kopi);
  });

  it('filer uten metadata.fasitversjon kontrolleres like strengt som før', () => {
    expect(les(v03((rå) => delete rå.metadata.fasitversjon))).toHaveProperty('feil');
    const medNull = structuredClone(lagFasit([fasitAktivitet()])) as Record<string, any>;
    medNull.aktiviteter[0].sluttdato.verdi = null;
    expect(les(medNull)).toHaveProperty('feil');
  });

  it.each([
    ['dokument mangler', (rå: Record<string, any>) => delete rå.dokument],
    ['dokument er en tekst', (rå: Record<string, any>) => (rå.dokument = 'x')],
    ['aktiviteter er et objekt', (rå: Record<string, any>) => (rå.aktiviteter = {})],
  ])('gir feilmelding og kaster ikke når %s', (_navn, endre) => {
    expect(les(v03(endre))).toHaveProperty('feil');
  });
});

describe('feilmeldingen for et ukjent felt inne i en aktivitet', () => {
  it('navngir aktiviteten og feltet uten å skrive ut objektet som «[object Object]»', () => {
    const rå = JSON.parse(JSON.stringify(lagFasit()));
    rå.aktiviteter[0].tittel.akseptrt = [];
    const tekst = (lesFasit(rå, FIL) as { feil: string[] }).feil.join('\n');
    expect(tekst).toContain('aktivitet «A1», felt «tittel»');
    expect(tekst).toContain('akseptrt');
    expect(tekst).not.toContain('[object Object]');
  });
});
