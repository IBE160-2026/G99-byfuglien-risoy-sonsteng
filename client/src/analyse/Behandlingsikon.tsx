/**
 * The icon in front of a review status or a button (Story 3.11, UX-04 and UX-06): check for approved,
 * cross for rejected, circle for unprocessed. Decorative: the text next to it carries the meaning, so
 * colour and icon are never the only information. It takes its colour from the text (currentColor).
 */
import type { Behandling } from './gjennomgangstilstand';

export type Ikontype = Behandling;

export function Behandlingsikon({ type }: { type: Ikontype }) {
  return (
    <svg className="behandlingsikon" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
      {type === 'godkjent' && <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />}
      {type === 'avvist' && <path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />}
      {type === 'ubehandlet' && <circle cx="12" cy="12" r="7" fill="none" stroke="currentColor" strokeWidth="3" />}
    </svg>
  );
}
