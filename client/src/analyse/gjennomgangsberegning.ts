/**
 * What F7 computes from the review state (Story 3.4 and 3.5): the effective
 * status of each field, the problem badges, the counter, what blocks «Godkjenn»,
 * which suggestion comes next and the shape 3.7b needs. None of it is stored on
 * its own; it is computed again at every rendering.
 *
 * The effective status (Design Notes, Story 3.5): a field that must be fixed by
 * valider() on the current values always is; otherwise a field the user has not
 * changed keeps the status from the analysis (usikker or manglende; ugyldig only for a date that is null); otherwise
 * it is ok. «Changed» is a comparison with the unchanged snapshot (#50).
 */
import type { Aktivitetsforslag } from '../../../shared/api';
import { erGyldigDato, formaterDato } from '../../../shared/dato';
import { rensTekst } from '../../../shared/tekst';
import { FELTNAVN, arsakUtenGrunn, valider, type Feltfeil, type Feltnavn } from '../../../shared/valider';
import { SKJEMAREKKEFOLGE } from '../aktivitet/feltvisning';
import type { Behandling, Forslagsredigering, GjennomgangTilstand } from './gjennomgangstilstand';

export type Datofeltnavn = 'startdato' | 'sluttdato';

export const erDatofelt = (navn: Feltnavn): navn is Datofeltnavn => navn === 'startdato' || navn === 'sluttdato';

/**
 * The editable values a suggestion starts with: the values from the analysis,
 * with a date that is not a real ISO date as null and its text kept (#50).
 */
export function startredigering(forslag: Aktivitetsforslag): Forslagsredigering {
  const verdier = {} as Record<Feltnavn, string | null>;
  const datotekst: Forslagsredigering['datotekst'] = {};
  for (const navn of FELTNAVN) {
    const { verdi } = forslag[navn];
    if (!erDatofelt(navn)) {
      verdier[navn] = verdi;
    } else if (erGyldigDato(verdi)) {
      verdier[navn] = verdi;
    } else {
      verdier[navn] = null;
      if (verdi !== '') datotekst[navn] = verdi;
    }
  }
  return { verdier, datotekst, besokt: [] };
}

/** One suggestion: the snapshot from the analysis and what the user has done with it. */
export interface Forslagstilstand {
  forslag: Aktivitetsforslag;
  redigering: Forslagsredigering;
}

export function forslagstilstand(t: GjennomgangTilstand, id: number): Forslagstilstand {
  const forslag = t.forslag.find((f) => f.id === id)!;
  return { forslag, redigering: t.redigering[id] ?? startredigering(forslag) };
}

/** The values as text, the way the fields show them: dates as dd.mm.åååå or the text as typed. */
function somTekst(r: Forslagsredigering): Record<Feltnavn, string> {
  const tekst = {} as Record<Feltnavn, string>;
  for (const navn of FELTNAVN) {
    const verdi = r.verdier[navn];
    tekst[navn] = erDatofelt(navn) ? (r.datotekst[navn] ?? (verdi ? formaterDato(verdi) : '')) : (verdi ?? '');
  }
  return tekst;
}

export function visningsverdier({ redigering }: Forslagstilstand): Record<Feltnavn, string> {
  return somTekst(redigering);
}

/** True while the field differs from the value it had from the analysis (compared as in F4). */
export function erEndret({ forslag, redigering }: Forslagstilstand, felt: Feltnavn): boolean {
  return rensTekst(somTekst(redigering)[felt]) !== rensTekst(somTekst(startredigering(forslag))[felt]);
}

export type Effektivstatus = { status: 'ok' } | { status: 'usikker' } | Feltfeil;

export function effektivStatus(ft: Forslagstilstand, felt: Feltnavn): Effektivstatus {
  const blokk = valider(visningsverdier(ft), { datoformat: 'visning' }).feltstatus[felt];
  if (blokk) return blokk;
  if (!erEndret(ft, felt)) {
    const { status } = ft.forslag[felt];
    if (status === 'usikker') return { status: 'usikker' };
    if (status === 'manglende') return { status: 'manglende', arsak: arsakUtenGrunn(felt, 'manglende') };
    // A date that is not ISO is null in the state (#50), so valider() on its text may accept it; the status stays.
    // Other «ugyldig» fields are decided by valider(), so a dependent date is judged anew when the other is fixed.
    if (status === 'ugyldig' && erDatofelt(felt) && ft.redigering.verdier[felt] === null) return { status: 'ugyldig', arsak: arsakUtenGrunn(felt, 'ugyldig') };
  }
  return { status: 'ok' };
}

const erBlokkerende = (s: Effektivstatus): s is Feltfeil => s.status === 'manglende' || s.status === 'ugyldig';

/**
 * The status and reason of a field that must be fixed, with the reasons from
 * valider() as in F4; undefined for a field that is ok or usikker.
 */
export function feltarsak(ft: Forslagstilstand, felt: Feltnavn): Feltfeil | undefined {
  const s = effektivStatus(ft, felt);
  return erBlokkerende(s) ? s : undefined;
}

export interface Problemmerke {
  /** Gives the frame type, so the badges can be told apart without colour. */
  type: 'ma-rettes' | 'usikker' | 'kilde';
  tekst: string;
}

/** Each badge on its own, in a fixed order, from the effective statuses. */
export function problemmerker(ft: Forslagstilstand): Problemmerke[] {
  const merker: Problemmerke[] = [];
  const statuser = FELTNAVN.map((navn) => effektivStatus(ft, navn));
  const blokkerende = statuser.filter(erBlokkerende).length;
  if (blokkerende > 0) merker.push({ type: 'ma-rettes', tekst: `! ${blokkerende} må rettes` });
  if (statuser.some((s) => s.status === 'usikker')) merker.push({ type: 'usikker', tekst: '? Usikker' });
  const { kildeutdrag } = ft.forslag;
  if (kildeutdrag.some((u) => u.status === 'ikke verifisert')) merker.push({ type: 'kilde', tekst: 'Kilde ikke verifisert' });
  if (kildeutdrag.length === 0) merker.push({ type: 'kilde', tekst: 'Ingen kilde' });
  return merker;
}

export interface Telling {
  godkjent: number;
  avvist: number;
  ubehandlet: number;
}

export function telling(behandling: Record<number, Behandling>): Telling {
  const resultat: Telling = { godkjent: 0, avvist: 0, ubehandlet: 0 };
  for (const status of Object.values(behandling)) resultat[status] += 1;
  return resultat;
}

/** The fields that block «Godkjenn», in the order of the form, with the name used in the summary. */
export function godkjenningshinder(ft: Forslagstilstand): { navn: Feltnavn; etikett: string }[] {
  return SKJEMAREKKEFOLGE.filter(({ navn }) => feltarsak(ft, navn) !== undefined);
}

/** «Kan ikke godkjennes ennå: Sluttdato og Ansvarsområde må rettes.», or null. */
export function hindertekst(ft: Forslagstilstand): string | null {
  const navn = godkjenningshinder(ft).map((h) => h.etikett);
  if (navn.length === 0) return null;
  const liste = navn.length === 1 ? navn[0]! : `${navn.slice(0, -1).join(', ')} og ${navn.at(-1)!}`;
  return `Kan ikke godkjennes ennå: ${liste} må rettes.`;
}

/** The next unprocessed suggestion after the given one, else the first unprocessed; undefined when none is left. */
export function nesteUbehandlede(t: Pick<GjennomgangTilstand, 'forslag' | 'behandling'>, fraId: number): number | undefined {
  const indeks = t.forslag.findIndex((f) => f.id === fraId);
  const ubehandlet = (f: Aktivitetsforslag) => (t.behandling[f.id] ?? 'ubehandlet') === 'ubehandlet';
  return (t.forslag.slice(indeks + 1).find(ubehandlet) ?? t.forslag.find(ubehandlet))?.id;
}

/**
 * «Neste» (P05): the next unprocessed suggestion after the given one, else the first unprocessed one,
 * never the given one itself; undefined when no other is left.
 */
export function nesteAndreUbehandlede(t: Pick<GjennomgangTilstand, 'forslag' | 'behandling'>, fraId: number): number | undefined {
  const indeks = t.forslag.findIndex((f) => f.id === fraId);
  const ubehandlet = (f: Aktivitetsforslag) => f.id !== fraId && (t.behandling[f.id] ?? 'ubehandlet') === 'ubehandlet';
  return (t.forslag.slice(indeks + 1).find(ubehandlet) ?? t.forslag.find(ubehandlet))?.id;
}

/**
 * The shape Story 3.7b needs (`GjennomgangForslag` in client/src/fullforing/regler.ts):
 * every suggestion in order, with its status and the current values, dates as ISO or null.
 */
export interface GjennomgangForslag {
  id: number;
  behandling: Behandling;
  verdier: Record<Feltnavn, string | null>;
}

export function tilGjennomgangForslag(t: GjennomgangTilstand): GjennomgangForslag[] {
  return t.forslag.map((f) => ({
    id: f.id,
    behandling: t.behandling[f.id] ?? 'ubehandlet',
    verdier: { ...forslagstilstand(t, f.id).redigering.verdier },
  }));
}
