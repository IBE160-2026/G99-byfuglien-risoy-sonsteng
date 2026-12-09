/**
 * The pure rules of the review commit (Story 3.7b): what blocks the summary, what F8 shows, the
 * body of POST /api/review/commit, the calendar year F1 shows afterwards, and what happened to a
 * commit with unknown outcome. No React, no fetch.
 *
 * `GjennomgangForslag` is the narrow shape this story needs from the review state (Story 3.5/3.6):
 * the processing status and the current values with dates in ISO form or null (architecture
 * decision 2026-12-08). The review state may hold more; it only has to satisfy this.
 */
import type { Aktivitet, AktivitetInput, Aktivitetsforslag } from '../../../shared/api';
import { bererAr, erGyldigDato } from '../../../shared/dato';
import { rensTekst } from '../../../shared/tekst';
import { FELTNAVN, valider, type Feltnavn } from '../../../shared/valider';
import { likPlanBortsettFra } from '../lagring/lagringsutfall';

export type Behandling = 'ubehandlet' | 'godkjent' | 'avvist';

export interface GjennomgangForslag {
  id: number;
  behandling: Behandling;
  /** Current values; a date that is empty or not yet valid is null or ''. */
  verdier: Record<Feltnavn, string | null>;
}

/**
 * The review state of Stories 3.4/3.5 (`GjennomgangTilstand`) as this story needs it. Since 3.5 the edited
 * values are in `redigering[id].verdier` (dates ISO or null) and `forslag` is the unchanged analysis answer,
 * so the values come from `redigering`, with the answer only as the fallback for a suggestion never edited.
 */
export function tilGjennomgangForslag(
  forslag: readonly Aktivitetsforslag[],
  behandling: Readonly<Record<number, Behandling>>,
  redigering: Readonly<Record<number, { verdier: GjennomgangForslag['verdier'] }>> = {},
): GjennomgangForslag[] {
  return forslag.map((f) => ({
    id: f.id,
    behandling: behandling[f.id] ?? 'ubehandlet',
    verdier: redigering[f.id]?.verdier ?? {
      tittel: f.tittel.verdi,
      ansvarsomrade: f.ansvarsomrade.verdi,
      startdato: f.startdato.verdi,
      sluttdato: f.sluttdato.verdi,
      kategori: f.kategori.verdi,
      merknader: f.merknader.verdi,
    },
  }));
}

function tilInput(verdier: GjennomgangForslag['verdier']): AktivitetInput {
  return {
    tittel: verdier.tittel ?? '',
    ansvarsomrade: verdier.ansvarsomrade ?? '',
    startdato: verdier.startdato ?? '',
    sluttdato: verdier.sluttdato ?? '',
    kategori: verdier.kategori ?? '',
    merknader: verdier.merknader ?? '',
  };
}

const godkjente = (forslag: readonly GjennomgangForslag[]) => forslag.filter((f) => f.behandling === 'godkjent');

/** Approved proposals that valider() says have a field to fix. */
function godkjenteMedFeil(forslag: readonly GjennomgangForslag[]): GjennomgangForslag[] {
  return godkjente(forslag).filter((f) => !valider(tilInput(f.verdier)).gyldig);
}

export interface Hindringer {
  ubehandlet: number;
  medFeil: number;
}

/** What stops «Gå til oppsummering». Rejected proposals never do (Story 3.7b). */
export function hindringer(forslag: readonly GjennomgangForslag[]): Hindringer {
  return {
    ubehandlet: forslag.filter((f) => f.behandling === 'ubehandlet').length,
    medFeil: godkjenteMedFeil(forslag).length,
  };
}

/** The reason shown with the unavailable button, or null when the summary can be opened. */
export function hindringstekst(forslag: readonly GjennomgangForslag[]): string | null {
  const { ubehandlet, medFeil } = hindringer(forslag);
  const deler: string[] = [];
  if (ubehandlet > 0) deler.push(ubehandlet === 1 ? '1 forslag er ikke behandlet.' : `${ubehandlet} forslag er ikke behandlet.`);
  if (medFeil > 0) {
    deler.push(medFeil === 1 ? '1 godkjent forslag har felt som må rettes.' : `${medFeil} godkjente forslag har felt som må rettes.`);
  }
  return deler.length === 0 ? null : `Kan ikke gå til oppsummering ennå: ${deler.join(' ')}`; // [FORELØPIG]
}

/** The years an activity touches, ascending. Dates are ISO and valid when this is called. */
function arIPerioden(startdato: string, sluttdato: string): number[] {
  if (!erGyldigDato(startdato) || !erGyldigDato(sluttdato)) return [];
  const fra = Number(startdato.slice(0, 4));
  const til = Number(sluttdato.slice(0, 4));
  return Array.from({ length: til - fra + 1 }, (_, i) => fra + i);
}

/** The approved proposals as they are sent: exactly the six fields, text as typed. */
export function tilCommitKropp(forslag: readonly GjennomgangForslag[]): { aktiviteter: AktivitetInput[] } {
  return { aktiviteter: godkjente(forslag).map((f) => tilInput(f.verdier)) };
}

export interface Oppsummering {
  lagres: number;
  forkastes: number;
  /** Calendar years that the approved activities touch, ascending. */
  ar: number[];
}

export function oppsummer(forslag: readonly GjennomgangForslag[]): Oppsummering {
  const ok = godkjente(forslag).map((f) => tilInput(f.verdier));
  const ar = [...new Set(ok.flatMap((a) => arIPerioden(a.startdato, a.sluttdato)))].sort((a, b) => a - b);
  return { lagres: ok.length, forkastes: forslag.length - ok.length, ar };
}

/** «2026», «2026 og 2027», «2025, 2026 og 2027». */
export function formaterAr(ar: readonly number[]): string {
  if (ar.length <= 1) return ar.join('');
  return `${ar.slice(0, -1).join(', ')} og ${ar.at(-1)}`;
}

/** The calendar year F1 shows after a successful commit. */
export function kalenderarEtterFullforing(valgtAr: number, nye: readonly AktivitetInput[]): number {
  if (nye.some((a) => bererAr(a.startdato, a.sluttdato, valgtAr))) return valgtAr;
  const forste = nye.filter((a) => erGyldigDato(a.startdato)).sort((a, b) => (a.startdato < b.startdato ? -1 : a.startdato > b.startdato ? 1 : 0))[0];
  return forste === undefined ? valgtAr : Number(forste.startdato.slice(0, 4));
}

export type Fullforingsavklaring = 'lagret' | 'ikke-funnet' | 'uavklart';

const noekkel = (a: AktivitetInput) => JSON.stringify(FELTNAVN.map((felt) => rensTekst(a[felt])));

/**
 * What happened to a commit with unknown outcome, from the plan before the call and the plan
 * fetched afterwards (the mechanism of Story 1.5, with the proposals as a multiset).
 * - lagret: the new activities are exactly the sent ones, and the rest of the plan is unchanged.
 * - ikke-funnet: there are no new activities, and the plan is unchanged. It only says they are
 *   not in the plan now, never that saving failed.
 * - uavklart: every other case, including an unknown plan before the call.
 */
export function avklarFullforing(
  forrige: readonly Aktivitet[] | null,
  etter: readonly Aktivitet[],
  innsendt: readonly AktivitetInput[],
): Fullforingsavklaring {
  if (forrige === null) return 'uavklart';
  const gamle = new Set(forrige.map((a) => a.id));
  const nye = etter.filter((a) => !gamle.has(a.id));
  const gamleIgjen = etter.filter((a) => gamle.has(a.id));
  const restUendret = gamleIgjen.length === forrige.length && likPlanBortsettFra(forrige, [...gamleIgjen]);
  if (!restUendret) return 'uavklart';
  if (nye.length === 0) return 'ikke-funnet';
  const sendt = innsendt.map(noekkel).sort();
  const funnet = nye.map(noekkel).sort();
  return sendt.length === funnet.length && sendt.every((n, i) => n === funnet[i]) ? 'lagret' : 'uavklart';
}
