import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  dagerIManed,
  erGyldigDato,
  formaterDato,
  formaterPeriode,
  leggTilDager,
  leggTilManeder,
  sammenlignDato,
  tolkVisningsdato,
  ukedag,
} from '../../shared/dato';

describe('erGyldigDato (AD-5)', () => {
  it.each(['2026-03-24', '2028-02-29', '2026-12-31', '2000-02-29', '2026-01-01'])('%s er gyldig', (dato) => {
    expect(erGyldigDato(dato)).toBe(true);
  });

  it.each([
    '2026-02-29',
    '2026-02-30',
    '2026-13-01',
    '2026-00-10',
    '2026-04-31',
    '2026-01-00',
    '2100-02-29',
    '2026-3-1',
    '24.03.2026',
    '2026-03-24T00:00',
    ' 2026-03-24',
    '2026-03-24 ',
    '２０２６-03-24',
    '',
  ])('«%s» er ugyldig', (dato) => {
    expect(erGyldigDato(dato)).toBe(false);
  });
});

describe('tolkVisningsdato (dd.mm.åååå)', () => {
  it.each([
    ['24.03.2026', '2026-03-24'],
    ['29.02.2028', '2028-02-29'],
    [' 24.03.2026 ', '2026-03-24'],
    ['01.01.2027', '2027-01-01'],
  ])('«%s» tolkes til %s', (tekst, dato) => {
    expect(tolkVisningsdato(tekst)).toBe(dato);
  });

  it.each([
    '30.02.2026',
    '29.02.2026',
    '1.3.2026',
    '24.3.2026',
    '2026-03-14',
    '24.03.26',
    '24/03/2026',
    '24. 03.2026',
    '24.13.2026',
    '00.03.2026',
    '24.03.2026.',
    '２４.03.2026',
    '',
    '   ',
  ])('«%s» gir ingen dato', (tekst) => {
    expect(tolkVisningsdato(tekst)).toBeUndefined();
  });
});

describe('formatering for visning', () => {
  it('skriver en dato som dd.mm.åååå', () => {
    expect(formaterDato('2026-03-04')).toBe('04.03.2026');
    expect(formaterDato('2028-02-29')).toBe('29.02.2028');
  });

  it('skriver én dato for en éndagsperiode', () => {
    expect(formaterPeriode('2026-03-24', '2026-03-24')).toBe('24.03.2026');
  });

  it('skriver start og slutt med tankestrek for en flerdagsperiode, også over årsskiftet', () => {
    expect(formaterPeriode('2026-03-24', '2026-03-25')).toBe('24.03.2026–25.03.2026');
    expect(formaterPeriode('2026-12-30', '2027-01-02')).toBe('30.12.2026–02.01.2027');
  });
});

describe('ukedag (mandag først)', () => {
  it.each([
    ['2026-03-23', 0],
    ['2026-03-24', 1],
    ['2026-03-01', 6],
    ['2026-12-02', 2],
    ['1970-01-01', 3],
    ['2000-02-29', 1],
    ['2028-02-29', 1],
    ['1900-01-01', 0],
  ])('%s har indeks %i', (dato, indeks) => {
    expect(ukedag(dato)).toBe(indeks);
  });
});

describe('dagforskyvning', () => {
  it.each([
    ['2026-03-24', 1, '2026-03-25'],
    ['2026-03-31', 1, '2026-04-01'],
    ['2026-03-01', -1, '2026-02-28'],
    ['2028-02-28', 1, '2028-02-29'],
    ['2028-03-01', -1, '2028-02-29'],
    ['2026-12-31', 1, '2027-01-01'],
    ['2027-01-03', -7, '2026-12-27'],
    ['2026-03-24', 7, '2026-03-31'],
    ['2026-03-24', 0, '2026-03-24'],
    ['2026-01-01', 365, '2027-01-01'],
    ['2028-01-01', 366, '2029-01-01'],
  ])('leggTilDager(%s, %i) = %s', (dato, antall, ventet) => {
    expect(leggTilDager(dato, antall)).toBe(ventet);
  });

  it('går sammenhengende gjennom flere år, med ukedagene i rekkefølge', () => {
    let dato = '1999-12-31';
    for (let i = 0; i < 1500; i++) {
      const neste = leggTilDager(dato, 1);
      expect(erGyldigDato(neste)).toBe(true);
      expect(sammenlignDato(neste, dato)).toBeGreaterThan(0);
      expect(ukedag(neste)).toBe((ukedag(dato) + 1) % 7);
      expect(leggTilDager(neste, -1)).toBe(dato);
      dato = neste;
    }
  });

  it.each([
    ['2026-03-24', 1, '2026-04-24'],
    ['2026-03-24', -1, '2026-02-24'],
    ['2026-01-31', 1, '2026-02-28'],
    ['2028-03-31', -1, '2028-02-29'],
    ['2026-12-15', 1, '2027-01-15'],
    ['2027-01-15', -1, '2026-12-15'],
  ])('leggTilManeder(%s, %i) = %s (dagen begrenses til månedens lengde)', (dato, antall, ventet) => {
    expect(leggTilManeder(dato, antall)).toBe(ventet);
  });
});

describe('dato-hjelpere', () => {
  it('kjenner antall dager i månedene og skuddår', () => {
    expect(dagerIManed(2026, 2)).toBe(28);
    expect(dagerIManed(2028, 2)).toBe(29);
    expect(dagerIManed(1900, 2)).toBe(28);
    expect(dagerIManed(2026, 4)).toBe(30);
    expect(dagerIManed(2026, 12)).toBe(31);
  });

  it('sammenligner datoer også over årsskiftet', () => {
    expect(sammenlignDato('2026-12-30', '2027-01-02')).toBeLessThan(0);
    expect(sammenlignDato('2026-03-24', '2026-03-24')).toBe(0);
    expect(sammenlignDato('2026-03-25', '2026-03-24')).toBeGreaterThan(0);
  });

  it('bruker verken Date, tidssone eller klokkeslett (AD-5)', () => {
    const kilde = readFileSync(new URL('../../shared/dato.ts', import.meta.url), 'utf8');
    const kode = kilde.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
    expect(kode).not.toMatch(/\bDate\b|getTimezoneOffset|Intl\.|toISOString/);
  });
});
