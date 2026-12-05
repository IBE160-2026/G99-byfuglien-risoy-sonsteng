import { describe, expect, it } from 'vitest';
import { KiStatus, RaattForslag, RaattSvar } from '../../shared/raaskjema';

/** A structurally valid raw suggestion; value rules are not checked here (AD-16). */
function gyldigForslag(): Record<string, unknown> {
  return {
    tittel: { verdi: 'Skyteøvelse', status: 'ok' },
    ansvarsomrade: { verdi: '', status: 'manglende' },
    startdato: { verdi: '2026-12-30', status: 'ok' },
    sluttdato: { verdi: '2027-01-02', status: 'usikker' },
    kategori: { verdi: 'Ø', status: 'usikker' },
    merknader: 'Første avsnitt.\n\nAndre avsnitt.',
    kildeutdrag: ['Skyteøvelse 30.12.2026–02.01.2027', 'Ansvar: ikke angitt'],
  };
}

describe('RaattForslag (AD-16)', () => {
  it('godtar et gyldig forslag', () => {
    expect(RaattForslag.safeParse(gyldigForslag()).success).toBe(true);
  });

  it('godtar forslag uten merknad og uten kildeutdrag', () => {
    const forslag = gyldigForslag();
    delete forslag.merknader;
    forslag.kildeutdrag = [];
    expect(RaattForslag.safeParse(forslag).success).toBe(true);
  });

  it('kontrollerer ikke verdiregler: ukjent kategori, umulig dato og lang merknad består', () => {
    const forslag = {
      ...gyldigForslag(),
      kategori: { verdi: 'X', status: 'ok' },
      startdato: { verdi: '2026-02-30', status: 'ok' },
      sluttdato: { verdi: '15. mars', status: 'ok' },
      merknader: 'x'.repeat(6000),
    };
    expect(RaattForslag.safeParse(forslag).success).toBe(true);
  });

  it('avviser ukjent KI-status, også «ugyldig», som modellen ikke kan gi', () => {
    for (const status of ['ugyldig', 'OK', '']) {
      const forslag = { ...gyldigForslag(), tittel: { verdi: 'x', status } };
      expect(RaattForslag.safeParse(forslag).success).toBe(false);
    }
    expect(KiStatus.options).toEqual(['ok', 'usikker', 'manglende']);
  });

  it('avviser manglende felt', () => {
    for (const felt of ['tittel', 'ansvarsomrade', 'startdato', 'sluttdato', 'kategori', 'kildeutdrag']) {
      const forslag = gyldigForslag();
      delete forslag[felt];
      expect(RaattForslag.safeParse(forslag).success, felt).toBe(false);
    }
    const utenStatus = { ...gyldigForslag(), kategori: { verdi: 'Ø' } };
    expect(RaattForslag.safeParse(utenStatus).success).toBe(false);
  });

  it('avviser feil type', () => {
    const tilfeller: Record<string, unknown>[] = [
      { ...gyldigForslag(), tittel: 'Skyteøvelse' },
      { ...gyldigForslag(), startdato: { verdi: 20261230, status: 'ok' } },
      { ...gyldigForslag(), merknader: 42 },
      { ...gyldigForslag(), kildeutdrag: 'Skyteøvelse' },
      { ...gyldigForslag(), kildeutdrag: [1, 2] },
    ];
    for (const forslag of tilfeller) {
      expect(RaattForslag.safeParse(forslag).success).toBe(false);
    }
  });

  it('avviser ukjente felt, slik at skrivefeil i demo-svar oppdages', () => {
    expect(RaattForslag.safeParse({ ...gyldigForslag(), merknad: 'skrivefeil' }).success).toBe(false);
    const ekstraIFelt = { ...gyldigForslag(), tittel: { verdi: 'x', status: 'ok', kilde: 'y' } };
    expect(RaattForslag.safeParse(ekstraIFelt).success).toBe(false);
  });
});

describe('RaattSvar', () => {
  it('godtar en tom liste (FR-19)', () => {
    expect(RaattSvar.safeParse([]).success).toBe(true);
  });

  it('godtar en liste med gyldige forslag', () => {
    expect(RaattSvar.safeParse([gyldigForslag(), gyldigForslag()]).success).toBe(true);
  });

  it('avviser svar som ikke er en liste, og lister med ett ugyldig forslag', () => {
    expect(RaattSvar.safeParse(gyldigForslag()).success).toBe(false);
    expect(RaattSvar.safeParse({ forslag: [] }).success).toBe(false);
    expect(RaattSvar.safeParse(null).success).toBe(false);
    expect(RaattSvar.safeParse([gyldigForslag(), { tittel: 'x' }]).success).toBe(false);
  });
});
