/**
 * Deterministic matching of suggestions against the fasit (testplan §7.1,
 * Story 4.4). Exact comparison after sammenligningsnokkel; never fuzzy. The
 * result does not depend on the order of the suggestions, and an ambiguous
 * suggestion is shown as such, never forced into a match.
 */
import type { Aktivitetsforslag } from '../../shared/api';
import { rensTekst, sammenligningsnokkel } from '../../shared/tekst';
import type { FasitAktivitet } from './fasit';

/** [FORELØPIG] A shorter excerpt says too little to point at an activity. */
export const MIN_UTDRAG_TEGN = 10;
/** [FORELØPIG] Shortest word that counts as shared in the fallback rule. */
export const MIN_ORD_TEGN = 4;

export interface FunnetAktivitet {
  aktivitetId: string;
  /** The suggestion first in the fixed content order, whether or not it is the most correct. */
  hovedtreff: number;
  /** The other suggestions that point at the same activity, in content order. */
  duplikater: number[];
}

export interface Matching {
  funnet: FunnetAktivitet[];
  ikkeFunnet: string[];
  /** No suggestion points at it, but an ambiguous suggestion has it as a candidate. */
  uavklart: { aktivitetId: string; forslag: number[] }[];
  /** No candidate: the suggestion matches nothing in the fasit. */
  feilaktige: number[];
  /** Two or more candidates: neither found nor wrong. */
  tvetydige: { forslag: number; kandidater: string[] }[];
}

const nokkel = (tekst: string) => sammenligningsnokkel(tekst);

function ord(tekst: string): Set<string> {
  const treff = rensTekst(tekst).toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
  return new Set(treff.filter((o) => [...o].length >= MIN_ORD_TEGN));
}

function felles(a: Set<string>, b: Set<string>): boolean {
  for (const o of a) if (b.has(o)) return true;
  return false;
}

/** Candidate activities of one suggestion, in the order of the fasit. */
function kandidater(f: Aktivitetsforslag, aktiviteter: readonly FasitAktivitet[]): string[] {
  const utdrag = f.kildeutdrag
    .filter((u) => u.status === 'verifisert')
    .map((u) => nokkel(u.tekst))
    .filter((u) => [...u].length >= MIN_UTDRAG_TEGN);

  const fraAnker = aktiviteter.filter((a) =>
    a.kildeankre.some((anker) => {
      const k = nokkel(anker);
      return k !== '' && utdrag.some((u) => u.includes(k) || k.includes(u));
    }),
  );
  if (fraAnker.length > 0) return fraAnker.map((a) => a.id);

  // Fallback: the same start date and a shared word in the title.
  if (f.startdato.verdi === '') return [];
  const forslagsord = ord(f.tittel.verdi);
  return aktiviteter
    .filter((a) => {
      if (a.startdato.status === 'manglende') return false;
      if (![a.startdato.verdi, ...a.startdato.akseptert].includes(f.startdato.verdi)) return false;
      return [a.tittel.verdi, ...a.tittel.akseptert].some((t) => felles(forslagsord, ord(t)));
    })
    .map((a) => a.id);
}

/**
 * The fixed order that picks the main match: content only. The id follows the
 * order of the model's answer, so it only separates suggestions that are scored
 * the same in every way.
 */
function innholdsnokkel(f: Aktivitetsforslag): string {
  return [
    f.tittel.verdi,
    f.startdato.verdi,
    f.sluttdato.verdi,
    f.kategori.verdi,
    f.ansvarsomrade.verdi,
    f.kildeutdrag.map((u) => u.tekst).join('\u0001'),
  ]
    .map(nokkel)
    .join('\u0000');
}

function sorter(a: Aktivitetsforslag, b: Aktivitetsforslag): number {
  return sammenlign(innholdsnokkel(a), innholdsnokkel(b)) || sammenlign(alleFelt(a), alleFelt(b)) || a.id - b.id;
}

const sammenlign = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

/** Every value and status as given: what separates two suggestions with the same content key. */
function alleFelt(f: Aktivitetsforslag): string {
  return JSON.stringify([
    ...[f.tittel, f.ansvarsomrade, f.startdato, f.sluttdato, f.kategori].map((x) => [x.verdi, x.status]),
    f.kildeutdrag.map((u) => [u.tekst, u.status]),
  ]);
}

export function matchForslag(forslag: readonly Aktivitetsforslag[], aktiviteter: readonly FasitAktivitet[]): Matching {
  const iInnholdsrekkefolge = [...forslag].sort(sorter);
  const pekerPa = new Map<string, number[]>();
  const tvetydigPa = new Map<string, number[]>();
  const feilaktige: number[] = [];
  const tvetydige: Matching['tvetydige'] = [];

  for (const f of iInnholdsrekkefolge) {
    const k = kandidater(f, aktiviteter);
    if (k.length === 0) feilaktige.push(f.id);
    else if (k.length === 1) pekerPa.set(k[0]!, [...(pekerPa.get(k[0]!) ?? []), f.id]);
    else {
      tvetydige.push({ forslag: f.id, kandidater: k });
      for (const id of k) tvetydigPa.set(id, [...(tvetydigPa.get(id) ?? []), f.id]);
    }
  }

  const funnet: FunnetAktivitet[] = [];
  const ikkeFunnet: string[] = [];
  const uavklart: Matching['uavklart'] = [];
  for (const a of aktiviteter) {
    const peker = pekerPa.get(a.id);
    if (peker !== undefined) {
      funnet.push({ aktivitetId: a.id, hovedtreff: peker[0]!, duplikater: peker.slice(1) });
    } else if (tvetydigPa.has(a.id)) {
      uavklart.push({ aktivitetId: a.id, forslag: [...tvetydigPa.get(a.id)!].sort((x, y) => x - y) });
    } else {
      ikkeFunnet.push(a.id);
    }
  }

  return {
    funnet,
    ikkeFunnet,
    uavklart,
    feilaktige: feilaktige.sort((x, y) => x - y),
    tvetydige: tvetydige.sort((x, y) => x.forslag - y.forslag),
  };
}
