import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { dagerIManed, erGyldigDato, sammenlignDato } from '../../shared/dato';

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
