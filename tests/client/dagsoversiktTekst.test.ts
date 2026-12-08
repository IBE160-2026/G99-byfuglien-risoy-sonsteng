import { describe, expect, it } from 'vitest';
import { dagsoversiktOverskrift, radDetaljer, radNavn } from '../../client/src/maned/dagsoversiktTekst';
import type { Aktivitet } from '../../shared/api';
import { aktivitet } from './planeksempler';

describe('dagsoversiktens overskrift', () => {
  it.each([
    ['2026-03-16', 'Mandag 16. mars 2026 – 5 aktiviteter'],
    ['2026-03-17', 'Tirsdag 17. mars 2026 – 5 aktiviteter'],
    ['2026-03-18', 'Onsdag 18. mars 2026 – 5 aktiviteter'],
    ['2026-03-19', 'Torsdag 19. mars 2026 – 5 aktiviteter'],
    ['2026-03-20', 'Fredag 20. mars 2026 – 5 aktiviteter'],
    ['2026-03-21', 'Lørdag 21. mars 2026 – 5 aktiviteter'],
    ['2026-03-22', 'Søndag 22. mars 2026 – 5 aktiviteter'],
  ])('%s har ukedag, dag, måned og år', (dato, overskrift) => {
    expect(dagsoversiktOverskrift(dato, 5)).toBe(overskrift);
  });

  it.each([
    ['2026-03-18', 1, 'Onsdag 18. mars 2026 – 1 aktivitet'],
    ['2026-03-19', 3, 'Torsdag 19. mars 2026 – 3 aktiviteter'],
    ['2027-01-01', 1, 'Fredag 1. januar 2027 – 1 aktivitet'],
  ])('bøyer antallet og skriver dagen uten ledende null: %s med %i', (dato, antall, overskrift) => {
    expect(dagsoversiktOverskrift(dato, antall)).toBe(overskrift);
  });
});

describe('radteksten i dagsoversikten', () => {
  const med = (startdato: string, sluttdato: string, kategori: Aktivitet['kategori']): Aktivitet => ({
    ...aktivitet(startdato, sluttdato),
    tittel: 'Førstehjelpskurs',
    kategori,
  });

  it('har hele perioden med mellomrom rundt tankestreken og kategorikoden', () => {
    expect(radDetaljer(med('2026-03-18', '2026-03-19', 'U'))).toBe('18.03.2026 – 19.03.2026 · [U]');
  });

  it('har én dato for en éndagsaktivitet', () => {
    expect(radDetaljer(med('2026-03-18', '2026-03-18', 'M'))).toBe('18.03.2026 · [M]');
  });

  it('har fullt kategorinavn i det tilgjengelige navnet', () => {
    expect(radNavn(med('2026-03-18', '2026-03-19', 'U'))).toBe(
      'Førstehjelpskurs, 18.03.2026 – 19.03.2026 · [U], Utdanning og trening',
    );
  });

  it('viser en lagret kategori som ikke er i listen, som den er', () => {
    const ukjent = med('2026-03-18', '2026-03-18', 'X' as Aktivitet['kategori']);
    expect(radNavn(ukjent)).toBe('Førstehjelpskurs, 18.03.2026 · [X], X');
  });
});
