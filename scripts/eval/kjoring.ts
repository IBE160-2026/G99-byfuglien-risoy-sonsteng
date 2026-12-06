/** The run loop: one document at a time, one analysis at a time (AD-8, Story 4.4). */
import type { Aktivitetsforslag } from '../../shared/api';
import type { FasitAktivitet } from './fasit';
import { oppsummerKjoring } from './feltvurdering';
import { matchForslag } from './matching';
import type { Bruk, DokumentResultat, FeiletKjoring, LastetFasit, VellykketKjoring } from './typer';

export function antallAnalyser(fasiter: readonly LastetFasit[], runs: number): number {
  return fasiter.length * runs;
}

export function byggVellykket(
  nr: number,
  forslag: Aktivitetsforslag[],
  aktiviteter: readonly FasitAktivitet[],
  tidMs: number,
  bruk: Bruk[],
): VellykketKjoring {
  const matching = matchForslag(forslag, aktiviteter);
  return { nr, utfall: 'vellykket', tidMs, bruk, forslag, matching, kvalitet: oppsummerKjoring(forslag, aktiviteter, matching) };
}

export function byggFeilet(nr: number, kode: string, tidMs: number, bruk: Bruk[]): FeiletKjoring {
  return { nr, utfall: 'feilet', kode, tidMs, bruk };
}

/** Collects the token counts that the adapter reports, per run. */
export function lagBrukssamler() {
  let samlet: Bruk[] = [];
  return {
    registrer(bruk: Bruk): void {
      samlet.push(bruk);
    },
    /** What was registered since last time; empties the collector. */
    tom(): Bruk[] {
      const ut = samlet;
      samlet = [];
      return ut;
    },
  };
}
export type Brukssamler = ReturnType<typeof lagBrukssamler>;

export interface KjorEvalValg {
  fasiter: readonly LastetFasit[];
  runs: number;
  analyse: { analyser(bytes: Uint8Array, signal: AbortSignal): Promise<Aktivitetsforslag[]> };
  brukssamler: Brukssamler;
  /** Milliseconds from a monotonic clock. */
  naa: () => number;
  /** The error code of a failed run, as the API would answer. */
  tilKode: (err: unknown) => string;
  /** Progress lines; never the document text or the suggestions. */
  logg?: (linje: string) => void;
}

export async function kjorEval(valg: KjorEvalValg): Promise<DokumentResultat[]> {
  const { fasiter, runs, analyse, brukssamler, naa, tilKode, logg } = valg;
  const resultat: DokumentResultat[] = [];
  const total = antallAnalyser(fasiter, runs);
  let ferdig = 0;
  brukssamler.tom();

  for (const dokument of fasiter) {
    const kjoringer: DokumentResultat['kjoringer'] = [];
    for (let nr = 1; nr <= runs; nr++) {
      const start = naa();
      let utfall: DokumentResultat['kjoringer'][number];
      try {
        const forslag = await analyse.analyser(dokument.bytes, new AbortController().signal);
        const tidMs = naa() - start;
        utfall = byggVellykket(nr, forslag, dokument.fasit.aktiviteter, tidMs, brukssamler.tom());
      } catch (err) {
        utfall = byggFeilet(nr, tilKode(err), naa() - start, brukssamler.tom());
      }
      kjoringer.push(utfall);
      ferdig++;
      logg?.(
        `[${ferdig}/${total}] ${dokument.filnavn}, kjøring ${nr} av ${runs}: ${utfall.utfall === 'vellykket' ? 'vellykket' : `feilet (${utfall.kode})`}, ${(utfall.tidMs / 1000).toFixed(1).replace('.', ',')} s`,
      );
    }
    resultat.push({ filnavn: dokument.filnavn, fasit: dokument.fasit, fasitSha256: dokument.fasitSha256, kjoringer });
  }
  return resultat;
}
