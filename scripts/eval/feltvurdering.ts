/**
 * Field assessment (value and presented status judged separately,
 * beslutningsgrunnlag §5.3–5.4) and the figures for one run (Story 4.4). Pure
 * functions over a processed suggestion and the fasit.
 */
import type { Aktivitetsforslag, Forslagsfelt } from '../../shared/api';
import { KATEGORIER } from '../../shared/kategorier';
import { sammenligningsnokkel } from '../../shared/tekst';
import type { FasitAktivitet, FasitDato, FasitFelt } from './fasit';
import type { Matching } from './matching';

export type { Matching } from './matching';

export const KODER = ['R', 'R-m', 'FS', 'FU', 'FM', 'FG', 'OS', 'OU', 'Tekstavvik'] as const;
export type Kode = (typeof KODER)[number];

export const OBLIGATORISKE_FELT = ['tittel', 'ansvarsomrade', 'startdato', 'sluttdato', 'kategori'] as const;
export type Feltnavn = (typeof OBLIGATORISKE_FELT)[number];

const TEKSTFELT: readonly Feltnavn[] = ['tittel', 'ansvarsomrade'];

/** The code of «Annet», taken from the category list (AD-6). */
const ANNET: string = KATEGORIER.find((k) => k.navn === 'Annet')!.kode;

export interface Feltvurdering {
  kode: Kode;
  /** The value equals the fasit's value or one of its accepted values. */
  verdiRiktig: boolean;
  /** Presented as «ugyldig» while equal to the fasit: the fasit may be wrong. */
  muligFasitfeil: boolean;
  presentert: Forslagsfelt['status'];
  forslag: string;
  fasit: string;
}

function erLik(felt: Feltnavn, a: string, b: string): boolean {
  return TEKSTFELT.includes(felt) ? sammenligningsnokkel(a) === sammenligningsnokkel(b) : a === b;
}

/** Judges one field. The value and the presented status are two separate things. */
export function vurderFelt(felt: Feltnavn, fasit: FasitFelt | FasitDato, f: Forslagsfelt): Feltvurdering {
  const fasitManglende = fasit.status === 'manglende';
  const verdiRiktig = fasitManglende
    ? f.verdi.trim() === ''
    : [fasit.verdi, ...fasit.akseptert].some((v) => erLik(felt, v, f.verdi));
  const grunn = { verdiRiktig, muligFasitfeil: false, presentert: f.status, forslag: f.verdi, fasit: fasit.verdi };
  const som = (kode: Kode): Feltvurdering => ({ ...grunn, kode });

  if (f.status === 'ugyldig') return { ...som('FG'), muligFasitfeil: !fasitManglende && verdiRiktig };
  if (f.status === 'manglende') return som(fasitManglende ? 'R-m' : 'FM');

  if (fasitManglende) return som(f.status === 'ok' ? 'FS' : 'FU');
  if (verdiRiktig) {
    if (f.status === 'ok') return som(fasit.status === 'ok' ? 'R' : 'OS');
    return som(fasit.status === 'ok' ? 'OU' : 'R-m');
  }
  if (TEKSTFELT.includes(felt)) return som('Tekstavvik');
  return som(f.status === 'ok' ? 'FS' : 'FU');
}

export interface Forslagsvurdering {
  felter: Record<Feltnavn, Feltvurdering>;
  /** Mandatory fields the user must fix or fill in before saving, or that are wrong and flagged (FS, FU). */
  nodvendigeFeltendringer: number;
  /** Fields presented as «usikker» with a correct value; they ask for a check that turns out unnecessary or right. */
  sarskiltKontrollbehov: number;
  /** No excerpt, or one that is not verified: the user cannot trust where the suggestion comes from. */
  utdragKontroll: boolean;
  tekstavvik: { felt: Feltnavn; fasit: string; forslag: string; presentert: Forslagsfelt['status'] }[];
}

export function vurderForslag(f: Aktivitetsforslag, a: FasitAktivitet): Forslagsvurdering {
  const felter = Object.fromEntries(OBLIGATORISKE_FELT.map((n) => [n, vurderFelt(n, a[n], f[n])])) as Record<
    Feltnavn,
    Feltvurdering
  >;
  const vurderinger = Object.values(felter);
  return {
    felter,
    nodvendigeFeltendringer: vurderinger.filter(
      (v) => v.presentert === 'manglende' || v.presentert === 'ugyldig' || v.kode === 'FS' || v.kode === 'FU',
    ).length,
    sarskiltKontrollbehov: vurderinger.filter((v) => v.presentert === 'usikker' && (v.kode === 'R-m' || v.kode === 'OU')).length,
    utdragKontroll: f.kildeutdrag.length === 0 || f.kildeutdrag.some((u) => u.status !== 'verifisert'),
    tekstavvik: OBLIGATORISKE_FELT.flatMap((n) =>
      felter[n].kode === 'Tekstavvik' ? [{ felt: n, fasit: felter[n].fasit, forslag: felter[n].forslag, presentert: felter[n].presentert }] : [],
    ),
  };
}

type Kodetelling = Record<Kode, number>;
const nyTelling = (): Kodetelling => Object.fromEntries(KODER.map((k) => [k, 0])) as Kodetelling;

export interface Datotall {
  antall: number;
  startdatoRiktig: number;
  sluttdatoRiktig: number;
}

export interface Kvalitet {
  antallFasit: number;
  funnet: number;
  ikkeFunnet: number;
  uavklart: number;
  feilaktige: number;
  tvetydige: number;
  duplikater: number;
  /** Dates of the main matches: all, deadlines, and activities with an incomplete date. */
  datoer: { alle: Datotall; frister: Datotall; ufullstendige: Datotall };
  /** What the fasit holds, found or not: the denominators for deadlines and incomplete dates. */
  iFasit: { frister: number; ufullstendige: number };
  /** Field codes for main matches and duplicates, each on its own. */
  koder: { hovedtreff: Kodetelling; duplikater: Kodetelling };
  /** False certainty first: FS in main matches and duplicates, and every field shown as ok in a wrong suggestion. */
  falskSikkerhet: { hovedtreff: number; duplikater: number; feilaktige: number };
  kategori: { riktig: number; annetIForslag: number; annetIFasit: number; annetFeilIForslag: number; annetMistet: number };
  ansvarsomradeManglende: { antall: number; avForslag: number };
  kildeutdrag: { verifisert: number; ikkeVerifisert: number };
  kontrollarbeid: {
    funnetForslag: number;
    nodvendigeFeltendringerPerForslag: number[];
    nodvendigeFeltendringer: number;
    sarskiltKontrollbehov: number;
    utdragTilKontroll: number;
  };
  /** Per suggestion, for the report: what each main match and duplicate was judged as. */
  vurderinger: { forslag: number; aktivitetId: string; rolle: 'hovedtreff' | 'duplikat'; vurdering: Forslagsvurdering }[];
}

const nyttDatotall = (): Datotall => ({ antall: 0, startdatoRiktig: 0, sluttdatoRiktig: 0 });
const harUfullstendigDato = (a: FasitAktivitet) => a.startdato.datotype !== 'fullstendig' || a.sluttdato.datotype !== 'fullstendig';

/** The figures of one successful run. */
export function oppsummerKjoring(
  forslag: readonly Aktivitetsforslag[],
  aktiviteter: readonly FasitAktivitet[],
  m: Matching,
): Kvalitet {
  const fraId = new Map(forslag.map((f) => [f.id, f]));
  const aktivitet = new Map(aktiviteter.map((a) => [a.id, a]));
  const q: Kvalitet = {
    antallFasit: aktiviteter.length,
    funnet: m.funnet.length,
    ikkeFunnet: m.ikkeFunnet.length,
    uavklart: m.uavklart.length,
    feilaktige: m.feilaktige.length,
    tvetydige: m.tvetydige.length,
    duplikater: m.funnet.reduce((sum, f) => sum + f.duplikater.length, 0),
    datoer: { alle: nyttDatotall(), frister: nyttDatotall(), ufullstendige: nyttDatotall() },
    iFasit: { frister: aktiviteter.filter((a) => a.frist).length, ufullstendige: aktiviteter.filter(harUfullstendigDato).length },
    koder: { hovedtreff: nyTelling(), duplikater: nyTelling() },
    falskSikkerhet: { hovedtreff: 0, duplikater: 0, feilaktige: 0 },
    kategori: { riktig: 0, annetIForslag: 0, annetIFasit: 0, annetFeilIForslag: 0, annetMistet: 0 },
    ansvarsomradeManglende: {
      antall: forslag.filter((f) => f.ansvarsomrade.status === 'manglende').length,
      avForslag: forslag.length,
    },
    kildeutdrag: {
      verifisert: forslag.flatMap((f) => f.kildeutdrag).filter((u) => u.status === 'verifisert').length,
      ikkeVerifisert: forslag.flatMap((f) => f.kildeutdrag).filter((u) => u.status !== 'verifisert').length,
    },
    kontrollarbeid: {
      funnetForslag: m.funnet.length,
      nodvendigeFeltendringerPerForslag: [],
      nodvendigeFeltendringer: 0,
      sarskiltKontrollbehov: 0,
      utdragTilKontroll: 0,
    },
    vurderinger: [],
  };

  for (const funnet of m.funnet) {
    const a = aktivitet.get(funnet.aktivitetId)!;
    const hoved = fraId.get(funnet.hovedtreff)!;
    const v = vurderForslag(hoved, a);
    q.vurderinger.push({ forslag: hoved.id, aktivitetId: a.id, rolle: 'hovedtreff', vurdering: v });
    for (const felt of Object.values(v.felter)) q.koder.hovedtreff[felt.kode]++;

    const datoer = [q.datoer.alle, ...(a.frist ? [q.datoer.frister] : []), ...(harUfullstendigDato(a) ? [q.datoer.ufullstendige] : [])];
    for (const d of datoer) {
      d.antall++;
      if (v.felter.startdato.verdiRiktig) d.startdatoRiktig++;
      if (v.felter.sluttdato.verdiRiktig) d.sluttdatoRiktig++;
    }

    if (v.felter.kategori.verdiRiktig) q.kategori.riktig++;
    if (a.kategori.verdi === ANNET) {
      q.kategori.annetIFasit++;
      // An accepted alternative is neither lost nor wrong.
      if (hoved.kategori.verdi !== ANNET && !v.felter.kategori.verdiRiktig) q.kategori.annetMistet++;
    }
    if (hoved.kategori.verdi === ANNET) {
      q.kategori.annetIForslag++;
      if (!v.felter.kategori.verdiRiktig) q.kategori.annetFeilIForslag++;
    }

    q.kontrollarbeid.nodvendigeFeltendringerPerForslag.push(v.nodvendigeFeltendringer);
    q.kontrollarbeid.nodvendigeFeltendringer += v.nodvendigeFeltendringer;
    q.kontrollarbeid.sarskiltKontrollbehov += v.sarskiltKontrollbehov;
    if (v.utdragKontroll) q.kontrollarbeid.utdragTilKontroll++;

    for (const id of funnet.duplikater) {
      const dup = vurderForslag(fraId.get(id)!, a);
      q.vurderinger.push({ forslag: id, aktivitetId: a.id, rolle: 'duplikat', vurdering: dup });
      for (const felt of Object.values(dup.felter)) q.koder.duplikater[felt.kode]++;
    }
  }

  q.falskSikkerhet.hovedtreff = q.koder.hovedtreff.FS;
  q.falskSikkerhet.duplikater = q.koder.duplikater.FS;
  for (const id of m.feilaktige) {
    const f = fraId.get(id)!;
    q.falskSikkerhet.feilaktige += OBLIGATORISKE_FELT.filter((n) => f[n].status === 'ok').length;
  }
  return q;
}
