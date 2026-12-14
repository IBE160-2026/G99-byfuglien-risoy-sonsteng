/**
 * The review state of F7 (AD-2): it lives in App, above the views, and is never
 * stored. Badges, the counter, field statuses and what blocks «Godkjenn» are
 * computed from it (gjennomgangsberegning.ts), not stored on their own.
 */
import type { Aktivitetsforslag } from '../../../shared/api';
import type { Feltnavn } from '../../../shared/valider';
import {
  erDatofelt,
  forslagstilstand,
  hindertekst,
  nesteAndreUbehandlede,
  nesteUbehandlede,
  startredigering,
  type Datofeltnavn,
} from './gjennomgangsberegning';

export type Behandling = 'ubehandlet' | 'godkjent' | 'avvist';

/**
 * A one-off focus target. The component that owns the target focuses it in a
 * layout effect and clears the field (Design Notes, Story 3.4).
 */
export type Fokusmal = 'overskrift' | 'liste' | 'vis-alle' | 'aktivt-forslag' | null;

/** What the user has done with one suggestion (Story 3.5, #50). Only in memory. */
export interface Forslagsredigering {
  /** The current values. Dates are ÅÅÅÅ-MM-DD or null, never anything else. */
  verdier: Record<Feltnavn, string | null>;
  /** Date text that is not a valid date, kept so it stays when another suggestion is shown. */
  datotekst: Partial<Record<Datofeltnavn, string>>;
  /** Fields that have been left since they were last changed. */
  besokt: Feltnavn[];
}

export interface GjennomgangTilstand {
  /** The unchanged snapshot of the analysis answer (#50). Edited values are in `redigering`. */
  forslag: Aktivitetsforslag[];
  /** From the analysis answer, never guessed by the client (AD-10). */
  demoMode: boolean;
  filnavn: string;
  /** The id of the active suggestion, not a position. */
  aktivId: number;
  /** Remembered while the review is active, also when another suggestion becomes active. */
  oversiktSkjult: boolean;
  /** Keyed by suggestion id. */
  behandling: Record<number, Behandling>;
  /** Keyed by suggestion id. */
  redigering: Record<number, Forslagsredigering>;
  /** The last choice, for the live region; `nr` grows so the same text is announced again. */
  kunngjoring: { tekst: string; nr: number } | null;
  fokusmal: Fokusmal;
}

export type Gjennomgangsendring = (tilstand: GjennomgangTilstand) => GjennomgangTilstand;

/** The start of a review. Invariant: the answer has at least one suggestion. */
export function startGjennomgang(
  svar: { demoMode: boolean; forslag: Aktivitetsforslag[] },
  filnavn: string,
): GjennomgangTilstand {
  return {
    forslag: svar.forslag,
    demoMode: svar.demoMode,
    filnavn,
    aktivId: svar.forslag[0]!.id,
    oversiktSkjult: false,
    behandling: Object.fromEntries(svar.forslag.map((f) => [f.id, 'ubehandlet' as const])),
    redigering: Object.fromEntries(svar.forslag.map((f) => [f.id, startredigering(f)])),
    kunngjoring: null,
    fokusmal: 'overskrift',
  };
}

/** From the list: the focus stays where it is. */
export const aktiver =
  (id: number): Gjennomgangsendring =>
  (t) => ({ ...t, aktivId: id, fokusmal: null });

/** «Skjul»: the button disappears, so «Vis alle forslag» takes the focus. */
export const skjulOversikt: Gjennomgangsendring = (t) => ({ ...t, oversiktSkjult: true, fokusmal: 'vis-alle' });

/** «Vis alle forslag»: the active suggestion's button takes the focus. */
export const visOversikt: Gjennomgangsendring = (t) => ({ ...t, oversiktSkjult: false, fokusmal: 'liste' });

/** Called by the component that has focused the target. */
export const fokusHandtert: Gjennomgangsendring = (t) => (t.fokusmal === null ? t : { ...t, fokusmal: null });

function medRedigering(t: GjennomgangTilstand, id: number, endre: (r: Forslagsredigering) => Forslagsredigering): GjennomgangTilstand {
  return { ...t, redigering: { ...t.redigering, [id]: endre(forslagstilstand(t, id).redigering) } };
}

/**
 * A field is changed. For a date, `verdi` is ÅÅÅÅ-MM-DD or null and `datotekst`
 * what is typed; text that is not a valid date is kept, the value is null. The
 * message under the field waits until it is left again.
 */
export const endreFelt =
  (id: number, felt: Feltnavn, verdi: string | null, datotekst?: string): Gjennomgangsendring =>
  (t) =>
    medRedigering(t, id, (r) => {
      const tekst = { ...r.datotekst };
      if (erDatofelt(felt)) {
        if (verdi === null && datotekst !== undefined && datotekst !== '') tekst[felt] = datotekst;
        else delete tekst[felt];
      }
      return {
        verdier: { ...r.verdier, [felt]: erDatofelt(felt) ? verdi : (verdi ?? '') },
        datotekst: tekst,
        besokt: r.besokt.filter((navn) => navn !== felt),
      };
    });

/** A field is left: its message from valider() is shown from now on. */
export const forlatFelt =
  (id: number, felt: Feltnavn): Gjennomgangsendring =>
  (t) => {
    const r = forslagstilstand(t, id).redigering;
    return r.besokt.includes(felt) ? t : medRedigering(t, id, () => ({ ...r, besokt: [...r.besokt, felt] }));
  };

/* [FORELØPIG] */
const VALGORD: Record<Exclude<Behandling, 'ubehandlet'>, string> = { godkjent: 'godkjent', avvist: 'avvist' };
export const ALLE_BEHANDLET = 'Alle forslag er behandlet.'; // [FORELØPIG]

/** Registers a choice, announces it and makes the next unprocessed suggestion active. */
function registrer(t: GjennomgangTilstand, id: number, valg: Exclude<Behandling, 'ubehandlet'>): GjennomgangTilstand {
  const behandling = { ...t.behandling, [id]: valg };
  const neste = nesteUbehandlede({ forslag: t.forslag, behandling }, id);
  const nummer = t.forslag.findIndex((f) => f.id === id) + 1;
  const tekst = `Forslag ${nummer} er ${VALGORD[valg]}.` + (neste === undefined ? ` ${ALLE_BEHANDLET}` : '');
  return {
    ...t,
    behandling,
    aktivId: neste ?? id,
    kunngjoring: { tekst, nr: (t.kunngjoring?.nr ?? 0) + 1 },
    fokusmal: 'aktivt-forslag',
  };
}

/** «Godkjenn»: does nothing while a field must be fixed. */
export const godkjenn =
  (id: number): Gjennomgangsendring =>
  (t) =>
    hindertekst(forslagstilstand(t, id)) === null ? registrer(t, id, 'godkjent') : t;

/** «Avvis»: always possible, without confirmation. */
export const avvis =
  (id: number): Gjennomgangsendring =>
  (t) =>
    registrer(t, id, 'avvist');

/**
 * «Neste» (P05): makes the next unprocessed suggestion active without choosing anything for this one. Nothing is
 * changed but the active suggestion, the focus and the text of the last choice's message, which is cleared. Does
 * nothing when no other suggestion is unprocessed. It never opens F8: that follows only from a choice (UX-08).
 */
export const nesteForslag =
  (fraId: number): Gjennomgangsendring =>
  (t) => {
    const neste = nesteAndreUbehandlede(t, fraId);
    // The message of the last choice is about another suggestion now: its text is cleared (same nr, so the
  // region is not announced again), and the status line stays the only record (a11y review, 12.12).
    return neste === undefined
      ? t
      : { ...t, aktivId: neste, fokusmal: 'aktivt-forslag', kunngjoring: t.kunngjoring === null ? null : { ...t.kunngjoring, tekst: '' } };
  };
