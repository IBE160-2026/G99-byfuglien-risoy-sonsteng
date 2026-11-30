import { describe, expect, it } from 'vitest';
import { erKategorikode, KATEGORIER, KATEGORIKODER } from '../../shared/kategorier';

describe('kategorilisten (AD-6)', () => {
  it('har nøyaktig ni kategorier i vedtatt rekkefølge', () => {
    expect(KATEGORIER).toEqual([
      { kode: 'Ø', navn: 'Øvelser og oppdrag' },
      { kode: 'U', navn: 'Utdanning og trening' },
      { kode: 'S', navn: 'Seremonier og oppstillinger' },
      { kode: 'M', navn: 'Møter og planlegging' },
      { kode: 'P', navn: 'Personell og velferd' },
      { kode: 'L', navn: 'Materiell og logistikk' },
      { kode: 'E', navn: 'Inspeksjon og evaluering' },
      { kode: 'F', navn: 'Frister' },
      { kode: 'A', navn: 'Annet' },
    ]);
    expect(KATEGORIKODER).toEqual(['Ø', 'U', 'S', 'M', 'P', 'L', 'E', 'F', 'A']);
  });

  it('lagrer Ø som tegnet U+00D8 (to byte i UTF-8), ikke som O eller en sammensatt form', () => {
    expect(KATEGORIKODER[0]).toBe('Ø');
    expect(Buffer.from(KATEGORIKODER[0] ?? '', 'utf8')).toEqual(Buffer.from([0xc3, 0x98]));
  });

  it.each(['Ø', 'U', 'A'])('godtar koden %s', (kode) => expect(erKategorikode(kode)).toBe(true));
  it.each(['X', 'Øvelser', 'ø', 'O', '', ' Ø'])('avviser «%s»', (kode) => expect(erKategorikode(kode)).toBe(false));
});
