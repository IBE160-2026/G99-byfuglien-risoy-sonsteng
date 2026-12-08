/**
 * Story 4.4: variation, time, tokens and cost as pure functions. Constructed
 * results only.
 */
import { describe, expect, it } from 'vitest';
import { oppsummerKjoring } from '../../scripts/eval/feltvurdering';
import { matchForslag } from '../../scripts/eval/matching';
import { kostnad, summerBruk, tallForKvalitet, tregeste, variasjon, variasjonPerTall } from '../../scripts/eval/statistikk';
import { fasitAktivitet, fasitDato, forslag } from './eval-hjelp';

describe('variasjon', () => {
  it('er laveste og høyeste verdi', () => {
    expect(variasjon([3, 1, 2])).toEqual({ min: 1, max: 3 });
    expect(variasjon([4])).toEqual({ min: 4, max: 4 });
  });

  it('er udefinert uten verdier, så en tom liste ikke ser ut som null', () => {
    expect(variasjon([])).toBeUndefined();
  });
});

describe('tokens', () => {
  it('summerer inn og ut over alle kall i en kjøring, og teller kall som ikke endte normalt', () => {
    const sum = summerBruk([
      { innTokens: 1000, utTokens: 200, stoppArsak: 'end_turn' },
      { innTokens: 1000, utTokens: 16000, stoppArsak: 'max_tokens' },
    ]);
    expect(sum).toEqual({ innTokens: 2000, utTokens: 16200, kall: 2, avkuttet: 1 });
  });

  it('er null for en kjøring uten kjente kall', () => {
    expect(summerBruk([])).toEqual({ innTokens: 0, utTokens: 0, kall: 0, avkuttet: 0 });
  });
});

describe('kostnad', () => {
  it('regner pris per million tokens for inn og ut', () => {
    expect(kostnad({ innTokens: 1_000_000, utTokens: 500_000 }, { inn: 2, ut: 10 })).toBeCloseTo(7, 10);
    expect(kostnad({ innTokens: 10_000, utTokens: 8_000 }, { inn: 0.1, ut: 0.5 })).toBeCloseTo(0.005, 10);
  });

  it('er udefinert uten priser, i stedet for 0', () => {
    expect(kostnad({ innTokens: 1_000_000, utTokens: 1 }, undefined)).toBeUndefined();
  });

  it('er 0 uten tokens når prisene er oppgitt', () => {
    expect(kostnad({ innTokens: 0, utTokens: 0 }, { inn: 2, ut: 10 })).toBe(0);
  });
});

describe('tregeste kjøring', () => {
  it('gir den tregeste tiden og dens andel av fristen', () => {
    expect(tregeste([30_000, 90_000, 60_000], 120_000)).toEqual({ tregesteMs: 90_000, andel: 0.75 });
  });

  it('er udefinert uten tider', () => {
    expect(tregeste([], 120_000)).toBeUndefined();
  });
});

describe('variasjon per tall mellom kjøringer', () => {
  const aktiviteter = [
    fasitAktivitet({ id: 'A1' }),
    fasitAktivitet({ id: 'A2', kildeankre: ['Annet anker 15.05.2026'], startdato: fasitDato('2026-05-15') }),
  ];
  const kjor = (...ider: number[]) => {
    const f = ider.map((id) => forslag({ id }));
    return oppsummerKjoring(f, aktiviteter, matchForslag(f, aktiviteter));
  };

  it('flater kvaliteten til tall med stabile navn', () => {
    const tall = tallForKvalitet(kjor(1));
    expect(tall).toMatchObject({ antallFasit: 2, funnet: 1, ikkeFunnet: 1, feilaktige: 0 });
    expect(Object.values(tall).every((v) => typeof v === 'number')).toBe(true);
    expect(tall).toHaveProperty('falskSikkerhet.hovedtreff');
    expect(tall).toHaveProperty('datoer.alle.startdatoRiktig');
  });

  it('gir laveste og høyeste verdi for hvert tall', () => {
    const v = variasjonPerTall([kjor(1), kjor(), kjor(1, 2)]);
    // Forslag 2 har samme anker som forslag 1, så det blir et duplikat.
    expect(v.funnet).toEqual({ min: 0, max: 1 });
    expect(v.ikkeFunnet).toEqual({ min: 1, max: 2 });
    expect(v.duplikater).toEqual({ min: 0, max: 1 });
  });

  it('er tom uten kjøringer', () => {
    expect(variasjonPerTall([])).toEqual({});
  });
});
