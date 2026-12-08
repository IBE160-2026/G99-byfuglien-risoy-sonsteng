/** Variation, time, tokens and cost as pure functions (Story 4.4). */
import type { Kvalitet } from './feltvurdering';
import type { Bruk } from './typer';

export interface Spenn {
  min: number;
  max: number;
}

/** Lowest and highest value; undefined without values, so an empty list never looks like zero. */
export function variasjon(verdier: readonly number[]): Spenn | undefined {
  if (verdier.length === 0) return undefined;
  return { min: Math.min(...verdier), max: Math.max(...verdier) };
}

export interface Tokensum {
  innTokens: number;
  utTokens: number;
  kall: number;
  /** Calls whose stop reason is not `end_turn`, so a cut answer (`max_tokens`) shows. */
  avkuttet: number;
}

export function summerBruk(bruk: readonly Bruk[]): Tokensum {
  return {
    innTokens: bruk.reduce((s, b) => s + b.innTokens, 0),
    utTokens: bruk.reduce((s, b) => s + b.utTokens, 0),
    kall: bruk.length,
    avkuttet: bruk.filter((b) => b.stoppArsak !== 'end_turn').length,
  };
}

export interface Priser {
  /** Price per million input tokens. */
  inn: number;
  /** Price per million output tokens. */
  ut: number;
}

/** In the unit of the prices; undefined without prices, since prices are never hard-coded. */
export function kostnad(tokens: Pick<Tokensum, 'innTokens' | 'utTokens'>, priser: Priser | undefined): number | undefined {
  if (priser === undefined) return undefined;
  return (tokens.innTokens * priser.inn + tokens.utTokens * priser.ut) / 1_000_000;
}

export function tregeste(tiderMs: readonly number[], fristMs: number): { tregesteMs: number; andel: number } | undefined {
  if (tiderMs.length === 0) return undefined;
  const tregesteMs = Math.max(...tiderMs);
  return { tregesteMs, andel: tregesteMs / fristMs };
}

/** The numbers of a run as a flat object with stable, dotted names. Lists are left out. */
export function tallForKvalitet(q: Kvalitet): Record<string, number> {
  const ut: Record<string, number> = {};
  const gaGjennom = (verdi: unknown, sti: string) => {
    if (typeof verdi === 'number') ut[sti] = verdi;
    else if (typeof verdi === 'object' && verdi !== null && !Array.isArray(verdi)) {
      for (const [navn, v] of Object.entries(verdi)) gaGjennom(v, sti === '' ? navn : `${sti}.${navn}`);
    }
  };
  const { vurderinger: _vurderinger, ...tall } = q;
  gaGjennom(tall, '');
  return ut;
}

/** Lowest and highest value of every number across the successful runs. */
export function variasjonPerTall(kjoringer: readonly Kvalitet[]): Record<string, Spenn> {
  const tall = kjoringer.map(tallForKvalitet);
  const navn = [...new Set(tall.flatMap((t) => Object.keys(t)))];
  return Object.fromEntries(navn.map((n) => [n, variasjon(tall.map((t) => t[n] ?? 0))!]));
}
