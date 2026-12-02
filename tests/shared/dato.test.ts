import { readFileSync } from 'node:fs';
import { bererAr, bererManed, idag } from '../../shared/dato';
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

/** Runs with process.env.TZ set; Node applies the change to Date at once. */
function medTidssone<T>(tidssone: string, kjor: () => T): T {
  const forrige = process.env.TZ;
  process.env.TZ = tidssone;
  try {
    return kjor();
  } finally {
    if (forrige === undefined) delete process.env.TZ;
    else process.env.TZ = forrige;
  }
}

describe('idag (lokal tid fra injisert klokke)', () => {
  // The offsets on 1 January prove that the time zone really changed. A solution
  // based on UTC fails in Oslo just after midnight and in New York just before it.
  describe.each([
    ['Europe/Oslo', -60],
    ['America/New_York', 300],
  ])('TZ=%s', (tidssone, forskyvning) => {
    it.each([
      [[2026, 10, 28, 12, 0], '2026-11-28'],
      [[2026, 11, 31, 23, 30], '2026-12-31'],
      [[2027, 0, 1, 0, 30], '2027-01-01'],
    ] as const)('lokal tid %j er %s', ([ar, maned, dag, time, minutt], ventet) => {
      medTidssone(tidssone, () => {
        expect(new Date(2027, 0, 1).getTimezoneOffset()).toBe(forskyvning);
        expect(idag(() => new Date(ar, maned, dag, time, minutt))).toBe(ventet);
      });
    });
  });

  it('fyller året til fire sifre', () => {
    const klokke = () => {
      const tid = new Date(2026, 2, 5, 12, 0);
      tid.setFullYear(999);
      return tid;
    };
    expect(idag(klokke)).toBe('0999-03-05');
  });

  it('bruker systemklokken uten injisert klokke', () => {
    expect(idag()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

/** The months (1–12) of a year that the period touches. */
function maneder(startdato: string, sluttdato: string, ar: number): number[] {
  return Array.from({ length: 12 }, (_, i) => i + 1).filter((maned) => bererManed(startdato, sluttdato, ar, maned));
}

const ALLE_MANEDER = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

describe('bererManed og bererAr', () => {
  it.each([
    ['månedsskifte', '2026-09-29', '2026-10-02', 2026, [9, 10]],
    ['årsskifte, første år', '2026-12-30', '2027-01-02', 2026, [12]],
    ['årsskifte, andre år', '2026-12-30', '2027-01-02', 2027, [1]],
    ['éndag', '2026-03-15', '2026-03-15', 2026, [3]],
    ['spenn over helt år, før', '2025-11-15', '2027-02-15', 2025, [11, 12]],
    ['spenn over helt år, midt i', '2025-11-15', '2027-02-15', 2026, ALLE_MANEDER],
    ['spenn over helt år, etter', '2025-11-15', '2027-02-15', 2027, [1, 2]],
    ['utenfor året', '2024-03-01', '2024-03-05', 2026, []],
    ['hele måneden fra første til siste dag', '2026-02-01', '2026-02-28', 2026, [2]],
    ['år under 1000', '0999-05-01', '0999-06-01', 999, [5, 6]],
  ])('%s: %s–%s i %i', (_navn, startdato, sluttdato, ar, ventet) => {
    expect(maneder(startdato, sluttdato, ar)).toEqual(ventet);
    expect(bererAr(startdato, sluttdato, ar)).toBe(ventet.length > 0);
  });

  it.each([
    ['2026-12-31', '2026-12-31', 2026, true],
    ['2027-01-01', '2027-01-01', 2026, false],
    ['2025-01-12', '2025-01-15', 2026, false],
    ['2026-12-30', '2027-01-02', 2028, false],
  ])('%s–%s berører året %i: %s', (startdato, sluttdato, ar, ventet) => {
    expect(bererAr(startdato, sluttdato, ar)).toBe(ventet);
  });

  it.each([-1, 10_000, 20_260])('år %i utenfor 0000–9999 berøres aldri', (ar) => {
    expect(bererAr('0000-01-01', '9999-12-31', ar)).toBe(false);
    expect(maneder('0000-01-01', '9999-12-31', ar)).toEqual([]);
  });
});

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

  it('bruker Date bare til å lese «i dag» i lokal tid, ellers verken Date, tidssone eller klokkeslett (AD-5)', () => {
    const kilde = readFileSync(new URL('../../shared/dato.ts', import.meta.url), 'utf8');
    const kode = kilde.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
    const idagKode = /export function idag\b[\s\S]*?\n\}/.exec(kode)?.[0] ?? '';
    expect(idagKode).toContain('klokke()');
    expect(idagKode).not.toMatch(/getUTC|getTime|getHours|getTimezoneOffset|Intl\.|toISOString|Date\.|new Date\([^)]/);
    expect(kode.replace(idagKode, '')).not.toMatch(/\bDate\b|getTimezoneOffset|Intl\.|toISOString/);
  });
});
