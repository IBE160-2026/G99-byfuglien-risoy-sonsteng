/**
 * What F7 computes from the review state (Story 3.4): the problem badges of a
 * suggestion, the counter and the reason under a field that must be fixed. None
 * of it is stored on its own; 3.5 computes it again after an edit.
 */
import type { Aktivitetsforslag } from '../../../shared/api';
import { FELTNAVN, valider, type Feltfeil, type Feltnavn } from '../../../shared/valider';
import { visDato } from '../felles/feltverdi';
import type { Behandling } from './gjennomgangstilstand';

export interface Problemmerke {
  /** Gives the frame type, so the badges can be told apart without colour. */
  type: 'ma-rettes' | 'usikker' | 'kilde';
  tekst: string;
}

const erBlokkerende = (status: string) => status === 'manglende' || status === 'ugyldig';

/**
 * Each badge on its own, in a fixed order. Counted from the field statuses of the
 * suggestion (the server's valider()), not computed again here.
 */
export function problemmerker(forslag: Aktivitetsforslag): Problemmerke[] {
  const merker: Problemmerke[] = [];
  const statuser = FELTNAVN.map((navn) => forslag[navn].status);
  const blokkerende = statuser.filter(erBlokkerende).length;
  if (blokkerende > 0) merker.push({ type: 'ma-rettes', tekst: `! ${blokkerende} må rettes` });
  if (statuser.includes('usikker')) merker.push({ type: 'usikker', tekst: '? Usikker' });
  if (forslag.kildeutdrag.some((u) => u.status === 'ikke verifisert')) {
    merker.push({ type: 'kilde', tekst: 'Kilde ikke verifisert' });
  }
  if (forslag.kildeutdrag.length === 0) merker.push({ type: 'kilde', tekst: 'Ingen kilde' });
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

/**
 * The status and reason under a field that is «manglende» or «ugyldig». The
 * status comes from the suggestion; the reason from valider() only when it
 * gives the same status for the field, and is empty otherwise. Undefined for a
 * field that is «ok» or «usikker».
 *
 * The reasons are the same as in F4 (epics.md › 3.4): the dates are shown as
 * with visDato (a real ISO date as dd.mm.åååå, anything else as stored) and
 * checked with the display format. The suggestion itself is not changed.
 */
export function feltarsak(forslag: Aktivitetsforslag, felt: Feltnavn): Feltfeil | undefined {
  const { status } = forslag[felt];
  if (status !== 'manglende' && status !== 'ugyldig') return undefined;
  const somVist = (navn: Feltnavn) => {
    const { verdi } = forslag[navn];
    return navn === 'startdato' || navn === 'sluttdato' ? visDato(verdi) : verdi;
  };
  const verdier = Object.fromEntries(FELTNAVN.map((navn) => [navn, somVist(navn)])) as Record<Feltnavn, string>;
  const fraValider = valider(verdier, { datoformat: 'visning' }).feltstatus[felt];
  return fraValider?.status === status ? fraValider : { status, arsak: '' };
}
