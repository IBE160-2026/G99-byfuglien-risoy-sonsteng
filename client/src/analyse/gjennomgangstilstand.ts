/**
 * The review state of F7 (AD-2): it lives in App, above the views, and is never
 * stored. Badges and the counter are computed from it (gjennomgangsberegning.ts),
 * not stored on their own.
 */
import type { Aktivitetsforslag } from '../../../shared/api';

export type Behandling = 'ubehandlet' | 'godkjent' | 'avvist';

/**
 * A one-off focus target. The component that owns the target focuses it in a
 * layout effect and clears the field (Design Notes, Story 3.4).
 */
export type Fokusmal = 'overskrift' | 'liste' | 'vis-alle' | null;

export interface GjennomgangTilstand {
  /** The only source of the field values; 3.5 edits here, not in a copy. */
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
