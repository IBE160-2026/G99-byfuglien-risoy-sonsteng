/** Which field messages Story 1.6 shows, as pure functions. */
import { describe, expect, it } from 'vitest';
import {
  erEndret,
  feilliste,
  forsteFeil,
  medServerfeil,
  oppsummeringstittel,
  SKJEMAREKKEFOLGE,
  tellertekst,
  TOM_VISNING,
  vedForlatt,
  vedLagre,
} from '../../client/src/aktivitet/feltvisning';
import { FELTNAVN, type AktivitetFelter } from '../../shared/valider';

const TOMME: AktivitetFelter = { tittel: '', ansvarsomrade: '', startdato: '', sluttdato: '', kategori: '', merknader: '' };
const GYLDIG: AktivitetFelter = {
  tittel: 'Skyteøvelse',
  ansvarsomrade: '2. lag',
  startdato: '14.03.2026',
  sluttdato: '14.03.2026',
  kategori: 'Ø',
  merknader: '',
};
const med = (endring: Partial<AktivitetFelter>) => ({ ...GYLDIG, ...endring });
const FOR_SEN = { status: 'ugyldig', arsak: 'Sluttdato kan ikke være før startdato.' };
const SERVER = { status: 'ugyldig', arsak: 'serverens årsak' } as const;

describe('skjemarekkefølgen', () => {
  it('har alle feltene, med navn, i rekkefølgen i skjemaet', () => {
    expect(SKJEMAREKKEFOLGE.map((f) => f.etikett)).toEqual([
      'Tittel',
      'Startdato',
      'Sluttdato',
      'Kategori',
      'Ansvarsområde',
      'Merknader',
    ]);
    expect(SKJEMAREKKEFOLGE.map((f) => f.navn).sort()).toEqual([...FELTNAVN].sort());
  });
});

describe('synlige meldinger', () => {
  it('ingen før et felt er forlatt', () => {
    expect(TOM_VISNING.meldinger).toEqual({});
    expect(TOM_VISNING.oppsummering).toBe(false);
  });

  it('bare det forlatte feltet får melding, uten oppsummering', () => {
    const visning = vedForlatt(TOM_VISNING, 'tittel', TOMME);
    expect(Object.keys(visning.meldinger)).toEqual(['tittel']);
    expect(visning.oppsummering).toBe(false);
  });

  it('feil på sluttdato forsvinner når startdato rettes og forlates', () => {
    let visning = vedForlatt(TOM_VISNING, 'sluttdato', med({ startdato: '14.03.2026', sluttdato: '12.03.2026' }));
    expect(visning.meldinger).toEqual({ sluttdato: FOR_SEN });
    visning = vedForlatt(visning, 'startdato', med({ startdato: '12.03.2026', sluttdato: '12.03.2026' }));
    expect(visning.meldinger).toEqual({});
  });

  it('ubesøkt sluttdato får ingen melding før «Lagre»', () => {
    const felter = med({ startdato: '14.03.2026', sluttdato: '12.03.2026' });
    const visning = vedForlatt(TOM_VISNING, 'startdato', felter);
    expect(visning.meldinger).toEqual({});
    expect(vedLagre(visning, felter).meldinger).toEqual({ sluttdato: FOR_SEN });
  });

  it('«Lagre» viser alle feil og oppsummeringen, i skjemarekkefølge', () => {
    const visning = vedLagre(TOM_VISNING, med({ sluttdato: '12.03.2026', kategori: '', ansvarsomrade: ' ', merknader: 'a'.repeat(5001) }));
    expect(visning.oppsummering).toBe(true);
    expect(feilliste(visning.meldinger).map((f) => f.etikett)).toEqual(['Sluttdato', 'Kategori', 'Ansvarsområde', 'Merknader']);
    expect(forsteFeil(visning.meldinger)).toBe('sluttdato');
    expect(oppsummeringstittel(4)).toBe('! 4 felt må rettes før lagring:');
  });

  it('«Lagre» uten feil gir verken meldinger eller oppsummering', () => {
    const visning = vedLagre(vedLagre(TOM_VISNING, TOMME), GYLDIG);
    expect(visning.meldinger).toEqual({});
    expect(visning.oppsummering).toBe(false);
    expect(forsteFeil(visning.meldinger)).toBeUndefined();
  });

  it('rettede felt fjernes, og nye legges til så lenge oppsummeringen vises', () => {
    let visning = vedLagre(TOM_VISNING, med({ tittel: '' }));
    visning = vedForlatt(visning, 'kategori', med({ tittel: '', kategori: '' }));
    expect(feilliste(visning.meldinger).map((f) => f.navn)).toEqual(['tittel', 'kategori']);
    expect(visning.oppsummering).toBe(true);
    visning = vedForlatt(visning, 'kategori', GYLDIG);
    expect(visning.oppsummering).toBe(false);
    // Once gone, it only comes back with the next «Lagre».
    visning = vedForlatt(visning, 'kategori', med({ kategori: '' }));
    expect(Object.keys(visning.meldinger)).toEqual(['kategori']);
    expect(visning.oppsummering).toBe(false);
    expect(vedLagre(visning, med({ kategori: '' })).oppsummering).toBe(true);
  });
});

describe('serverens feltfeil', () => {
  it('vises med oppsummering, og står til verdien endres', () => {
    let visning = medServerfeil({ kategori: SERVER }, GYLDIG);
    expect(visning.meldinger).toEqual({ kategori: SERVER });
    expect(visning.oppsummering).toBe(true);
    visning = vedForlatt(visning, 'kategori', GYLDIG);
    expect(vedLagre(visning, GYLDIG).meldinger).toEqual({ kategori: SERVER });
    visning = vedForlatt(visning, 'tittel', med({ kategori: 'U' }));
    expect(visning.meldinger).toEqual({});
    // Gone for good, also if the old value is typed again.
    expect(vedLagre(visning, GYLDIG).meldinger).toEqual({});
  });

  // Both new values are valid, so no message from the client can take the server's place.
  it.each([
    ['startdato', '10.03.2026'],
    ['sluttdato', '20.03.2026'],
  ] as const)('på sluttdato forsvinner når %s endres', (navn, verdi) => {
    const visning = medServerfeil({ sluttdato: SERVER }, GYLDIG);
    expect(vedForlatt(visning, navn, med({ [navn]: verdi })).meldinger.sluttdato).toBeUndefined();
  });

  it('på startdato står når bare sluttdato endres', () => {
    const visning = medServerfeil({ startdato: SERVER }, GYLDIG);
    expect(vedForlatt(visning, 'sluttdato', med({ sluttdato: '20.03.2026' })).meldinger).toEqual({ startdato: SERVER });
  });

  it('vises ved siden av klientens meldinger på andre felt, som går foran for samme felt', () => {
    const visning = medServerfeil({ tittel: SERVER }, GYLDIG);
    expect(vedLagre(visning, med({ kategori: '' })).meldinger).toMatchObject({ tittel: SERVER, kategori: { status: 'manglende' } });
    expect(vedForlatt(visning, 'tittel', med({ tittel: '' })).meldinger.tittel?.status).toBe('manglende');
  });
});

describe('tellerteksten', () => {
  it.each([
    [0, '0 tegn · maks 5 000 tegn'],
    [1, '1 tegn · maks 5 000 tegn'],
    [5000, '5 000 tegn · maks 5 000 tegn'],
    [5001, '1 tegn over grensen · maks 5 000 tegn'],
    [5120, '120 tegn over grensen · maks 5 000 tegn'],
    [6200, '1 200 tegn over grensen · maks 5 000 tegn'],
  ])('%i tegn', (antall, tekst) => {
    expect(tellertekst('a'.repeat(antall))).toBe(tekst);
  });

  it('teller CRLF og et emoji som ett tegn hver', () => {
    expect(tellertekst('a\r\n👍')).toBe('3 tegn · maks 5 000 tegn');
  });
});

describe('«endret»', () => {
  it('er usant for startverdiene', () => {
    expect(erEndret(TOMME, TOMME)).toBe(false);
  });

  it.each(FELTNAVN)('er sant når %s avviker, også med bare et mellomrom', (navn) => {
    expect(erEndret({ ...TOMME, [navn]: ' ' }, TOMME)).toBe(true);
  });

  it('sammenligner tekst etter rensTekst', () => {
    expect(erEndret(med({ merknader: 'é\r\n' }), med({ merknader: 'é\n' }))).toBe(false);
  });
});
