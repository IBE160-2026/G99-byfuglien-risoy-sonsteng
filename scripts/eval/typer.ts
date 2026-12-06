/** Types shared by the eval modules (Story 4.4). */
import type { Tokenbruk } from '../../server/adapters/anthropic/index';
import type { Aktivitetsforslag } from '../../shared/api';
import type { Kvalitet, Matching } from './feltvurdering';
import type { Fasit } from './fasit';

/** Tokens and stop reason of one answer from the model; counts only. */
export type Bruk = Tokenbruk;

/** A fasit that passed all checks, with its document. */
export interface LastetFasit {
  /** File name of the fasit, for example `FIKTIV-eksempel.fasit.json`. */
  filnavn: string;
  fasit: Fasit;
  /** SHA-256 of the fasit file itself: which version of the fasit a report is scored against. */
  fasitSha256: string;
  bytes: Uint8Array;
  /** The cleaned text of the document, as the pipeline sees it. */
  tekst: string;
}

export interface VellykketKjoring {
  nr: number;
  utfall: 'vellykket';
  tidMs: number;
  bruk: Bruk[];
  /** The processed suggestions exactly as the API would return them, so a run can be scored again. */
  forslag: Aktivitetsforslag[];
  matching: Matching;
  kvalitet: Kvalitet;
}

export interface FeiletKjoring {
  nr: number;
  utfall: 'feilet';
  /** An error code from shared/feilkoder.ts; never the text of the error. */
  kode: string;
  tidMs: number;
  bruk: Bruk[];
}

export type Kjoring = VellykketKjoring | FeiletKjoring;

export interface DokumentResultat {
  filnavn: string;
  fasit: Fasit;
  fasitSha256: string;
  kjoringer: Kjoring[];
}
