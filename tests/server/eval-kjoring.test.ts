/**
 * Story 4.4: the run loop with an injected analysis and a fake clock. No
 * model, no key, no network.
 */
import { describe, expect, it } from 'vitest';
import { antallAnalyser, kjorEval, lagBrukssamler } from '../../scripts/eval/kjoring';
import type { Bruk, LastetFasit } from '../../scripts/eval/typer';
import type { Aktivitetsforslag } from '../../shared/api';
import { fasitAktivitet, forslag, lagFasit } from './eval-hjelp';

const doc = (navn: string, bytes: number[], tekst = 'FIKTIV TEKST'): LastetFasit => ({
  filnavn: `${navn}.fasit.json`,
  fasit: lagFasit([fasitAktivitet()]),
  fasitSha256: 'd'.repeat(64),
  bytes: new Uint8Array(bytes),
  tekst,
});

const KJENT_BRUK: Bruk = { innTokens: 100, utTokens: 50, stoppArsak: 'end_turn' };

/** A clock that moves 1000 ms for every reading. */
function klokke() {
  let t = 0;
  return () => (t += 1000);
}

describe('antallAnalyser', () => {
  it('er dokumenter ganger kjøringer', () => {
    expect(antallAnalyser([doc('a', [1]), doc('b', [2])], 5)).toBe(10);
  });
});

describe('kjorEval', () => {
  it('kjører hvert dokument --runs ganger, dokument for dokument og i rekkefølge', async () => {
    const kall: number[] = [];
    const resultat = await kjorEval({
      fasiter: [doc('a', [1]), doc('b', [2])],
      runs: 2,
      analyse: { analyser: async (bytes) => (kall.push(bytes[0]!), [forslag({ id: 1 })]) },
      brukssamler: lagBrukssamler(),
      naa: klokke(),
      tilKode: () => 'ANALYSIS_FAILED',
    });
    expect(kall).toEqual([1, 1, 2, 2]);
    expect(resultat.map((d) => d.kjoringer.map((k) => k.nr))).toEqual([[1, 2], [1, 2]]);
    expect(resultat.map((d) => d.filnavn)).toEqual(['a.fasit.json', 'b.fasit.json']);
  });

  it('kjører aldri to analyser samtidig (AD-8)', async () => {
    let aktive = 0;
    let høyest = 0;
    await kjorEval({
      fasiter: [doc('a', [1]), doc('b', [2])],
      runs: 3,
      analyse: {
        analyser: async () => {
          høyest = Math.max(høyest, ++aktive);
          await new Promise((r) => setTimeout(r, 1));
          aktive--;
          return [];
        },
      },
      brukssamler: lagBrukssamler(),
      naa: klokke(),
      tilKode: () => 'ANALYSIS_FAILED',
    });
    expect(høyest).toBe(1);
  });

  it('måler tiden rundt hver analyse med den injiserte klokken', async () => {
    const resultat = await kjorEval({
      fasiter: [doc('a', [1])],
      runs: 2,
      analyse: { analyser: async () => [] },
      brukssamler: lagBrukssamler(),
      naa: klokke(),
      tilKode: () => 'ANALYSIS_FAILED',
    });
    expect(resultat[0]!.kjoringer.map((k) => k.tidMs)).toEqual([1000, 1000]);
  });

  it('henter tokenbruken per kjøring og blander den ikke mellom kjøringer', async () => {
    const samler = lagBrukssamler();
    let n = 0;
    const resultat = await kjorEval({
      fasiter: [doc('a', [1])],
      runs: 2,
      analyse: {
        analyser: async () => {
          n++;
          samler.registrer({ ...KJENT_BRUK, innTokens: n * 100 });
          if (n === 1) samler.registrer(KJENT_BRUK); // et andre kall i første kjøring
          return [];
        },
      },
      brukssamler: samler,
      naa: klokke(),
      tilKode: () => 'ANALYSIS_FAILED',
    });
    expect(resultat[0]!.kjoringer.map((k) => k.bruk.map((b) => b.innTokens))).toEqual([[100, 100], [200]]);
  });

  it('tar med en feilet kjøring med kode, tid og kjent tokenbruk, og fortsetter med de neste', async () => {
    const samler = lagBrukssamler();
    let n = 0;
    const feil = new Error('intern detalj som ikke skal ut');
    const resultat = await kjorEval({
      fasiter: [doc('a', [1])],
      runs: 3,
      analyse: {
        analyser: async () => {
          samler.registrer(KJENT_BRUK);
          if (++n === 2) throw feil;
          return [forslag({ id: 1 })];
        },
      },
      brukssamler: samler,
      naa: klokke(),
      tilKode: (err) => (err === feil ? 'ANALYSIS_TIMEOUT' : 'ANALYSIS_FAILED'),
    });
    const [a, b, c] = resultat[0]!.kjoringer;
    expect(a!.utfall).toBe('vellykket');
    expect(b).toEqual({ nr: 2, utfall: 'feilet', kode: 'ANALYSIS_TIMEOUT', tidMs: 1000, bruk: [KJENT_BRUK] });
    expect(JSON.stringify(b)).not.toContain('intern detalj');
    expect(c!.utfall).toBe('vellykket');
  });

  it('en gyldig tom liste er en vellykket kjøring der alle aktivitetene er ikke funnet', async () => {
    const resultat = await kjorEval({
      fasiter: [doc('a', [1])],
      runs: 1,
      analyse: { analyser: async () => [] },
      brukssamler: lagBrukssamler(),
      naa: klokke(),
      tilKode: () => 'ANALYSIS_FAILED',
    });
    const k = resultat[0]!.kjoringer[0]!;
    expect(k.utfall).toBe('vellykket');
    if (k.utfall === 'vellykket') expect(k.kvalitet).toMatchObject({ antallFasit: 1, funnet: 0, ikkeFunnet: 1 });
  });

  it('skriver fremdriften uten dokumentteksten og uten forslagene', async () => {
    const linjer: string[] = [];
    const forslagMedTekst: Aktivitetsforslag[] = [forslag({ id: 1, tittel: { verdi: 'HEMMELIG TITTEL', status: 'ok' } })];
    await kjorEval({
      fasiter: [doc('a', [1], 'HEMMELIG DOKUMENTTEKST')],
      runs: 2,
      analyse: { analyser: async () => forslagMedTekst },
      brukssamler: lagBrukssamler(),
      naa: klokke(),
      tilKode: () => 'ANALYSIS_FAILED',
      logg: (linje) => linjer.push(linje),
    });
    expect(linjer.length).toBeGreaterThanOrEqual(2);
    expect(linjer.join('\n')).toContain('a.fasit.json');
    expect(linjer.join('\n')).not.toContain('HEMMELIG');
  });
});

describe('lagBrukssamler', () => {
  it('gir det som er registrert og tømmer seg', () => {
    const s = lagBrukssamler();
    s.registrer(KJENT_BRUK);
    expect(s.tom()).toEqual([KJENT_BRUK]);
    expect(s.tom()).toEqual([]);
  });
});

describe('en feil i skåringen', () => {
  it('stopper kjøringen og telles ikke som en feilet analyse', async () => {
    const koder: unknown[] = [];
    const kjoring = kjorEval({
      fasiter: [doc('a', [1])],
      runs: 2,
      // Not a suggestion: the analysis answers, and only the scoring can fail on it.
      analyse: { analyser: async () => [null as unknown as Aktivitetsforslag] },
      brukssamler: lagBrukssamler(),
      naa: klokke(),
      tilKode: (err) => {
        koder.push(err);
        return 'ANALYSIS_FAILED';
      },
    });
    await expect(kjoring).rejects.toThrow(TypeError);
    expect(koder).toEqual([]);
  });
});
