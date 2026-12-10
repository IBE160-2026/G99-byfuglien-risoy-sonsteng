/**
 * The client side of POST /api/analyze (Story 3.3b): sends the file as raw
 * bytes and sorts the answer into the outcomes F6 shows. Never throws. The plan
 * is never touched; the call has no deadline here (the wait limit is Story 4.2).
 */
import { AnalyzeResponse, FeilSvar, FILNAVN_HEADER, type Aktivitetsforslag } from '../../../shared/api';
import type { Feilkode } from '../../../shared/feilkoder';

/** Approved wording 6a (Sebastian Byfuglien 2026-12-06): fetch was rejected. */
export const MELDING_INGEN_FORBINDELSE =
  'Analysen kunne ikke fullføres fordi appen ikke fikk kontakt med serveren. Kontroller at appen kjører, og prøv igjen. Planen er uendret.';

/** Approved wording 6b (Sebastian Byfuglien 2026-12-06): the server answered, but not in a form we can read. */
export const MELDING_UGYLDIG_SVAR =
  'Analysen kunne ikke fullføres fordi svaret fra serveren ikke kunne leses. Prøv igjen. Planen er uendret.';

export type Analyseutfall =
  | { utfall: 'forslag'; demoMode: boolean; forslag: Aktivitetsforslag[] }
  | { utfall: 'ingen'; demoMode: boolean }
  | { utfall: 'feil'; kode: Feilkode; melding: string }
  | { utfall: 'ingen-forbindelse'; melding: string }
  | { utfall: 'ugyldig-svar'; melding: string };

const UGYLDIG: Analyseutfall = { utfall: 'ugyldig-svar', melding: MELDING_UGYLDIG_SVAR };

/** Uploads `fil` for analysis. One call; the caller guards against parallel calls. */
export async function analyserDokument(fil: File): Promise<Analyseutfall> {
  let svar: Response;
  let tekst: string;
  try {
    svar = await fetch('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/octet-stream', [FILNAVN_HEADER]: encodeURIComponent(fil.name) },
      body: fil,
    });
    // A connection that drops while the body is read is also «no contact».
    tekst = await svar.text();
  } catch {
    return { utfall: 'ingen-forbindelse', melding: MELDING_INGEN_FORBINDELSE };
  }

  let kropp: unknown;
  try {
    kropp = JSON.parse(tekst);
  } catch {
    return UGYLDIG;
  }

  if (svar.status === 200) {
    const analyse = AnalyzeResponse.safeParse(kropp);
    if (!analyse.success) return UGYLDIG;
    const { demoMode, forslag } = analyse.data;
    return forslag.length > 0 ? { utfall: 'forslag', demoMode, forslag } : { utfall: 'ingen', demoMode };
  }
  const feil = FeilSvar.safeParse(kropp);
  if (!svar.ok && feil.success) {
    return { utfall: 'feil', kode: feil.data.code, melding: feil.data.message };
  }
  return UGYLDIG;
}
