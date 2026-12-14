/**
 * The client side of POST /api/analyze (Story 3.3b): sends the file as raw
 * bytes and sorts the answer into the outcomes F6 shows. Never throws. The plan
 * is never touched. The wait is limited to ANALYSIS_CLIENT_WAIT_MS (Story 4.2): after that
 * the call is aborted and the outcome is the same as for ANALYSIS_TIMEOUT.
 */
import { AnalyzeResponse, FeilSvar, FILNAVN_HEADER, type Aktivitetsforslag } from '../../../shared/api';
import { ANALYSEMELDINGER, DEMO_SETNING, type Feilkode } from '../../../shared/feilkoder';
import { ANALYSIS_CLIENT_WAIT_MS } from '../../../shared/grenser';

/**
 * Approved wording 6a and 6b (Sebastian Byfuglien 2026-12-06). The demo sentence (approved 2026-11-22)
 * was added to both on 2026-12-13 because FR-20 requires it whenever the analysis fails
 * (wording approved by Sebastian Byfuglien 2026-12-13, decision B8 on PR #78).
 */
export const MELDING_INGEN_FORBINDELSE = `Analysen kunne ikke fullføres fordi appen ikke fikk kontakt med serveren. Kontroller at appen kjører, og prøv igjen. Planen er uendret. ${DEMO_SETNING}`;

/** Approved wording 6b (Sebastian Byfuglien 2026-12-06): the server answered, but not in a form we can read. */
export const MELDING_UGYLDIG_SVAR = `Analysen kunne ikke fullføres fordi svaret fra serveren ikke kunne leses. Prøv igjen. Planen er uendret. ${DEMO_SETNING}`;

export type Analyseutfall =
  | { utfall: 'forslag'; demoMode: boolean; forslag: Aktivitetsforslag[] }
  | { utfall: 'ingen'; demoMode: boolean }
  | { utfall: 'feil'; kode: Feilkode; melding: string }
  | { utfall: 'ingen-forbindelse'; melding: string }
  | { utfall: 'ugyldig-svar'; melding: string };

const UGYLDIG: Analyseutfall = { utfall: 'ugyldig-svar', melding: MELDING_UGYLDIG_SVAR };

const TIDSAVBRUDD: Analyseutfall = {
  utfall: 'feil',
  kode: 'ANALYSIS_TIMEOUT',
  melding: ANALYSEMELDINGER.ANALYSIS_TIMEOUT,
};

/**
 * Uploads `fil` for analysis. One call; the caller guards against parallel calls.
 * One deadline covers both the headers and the body; when it expires the request is
 * aborted, even if the call never settles.
 */
export async function analyserDokument(fil: File): Promise<Analyseutfall> {
  const avbryter = new AbortController();
  let tidtaker: ReturnType<typeof setTimeout> | undefined;
  const frist = new Promise<'frist'>((resolve) => {
    tidtaker = setTimeout(() => {
      resolve('frist');
      avbryter.abort();
    }, ANALYSIS_CLIENT_WAIT_MS);
  });
  const hent = async (): Promise<{ svar: Response; tekst: string } | null> => {
    try {
      const svar = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/octet-stream', [FILNAVN_HEADER]: encodeURIComponent(fil.name) },
        body: fil,
        signal: avbryter.signal,
      });
      // A connection that drops while the body is read is also «no contact».
      return { svar, tekst: await svar.text() };
    } catch {
      return null;
    }
  };

  let hentet: Awaited<ReturnType<typeof hent>> | 'frist';
  try {
    hentet = await Promise.race([hent(), frist]);
  } finally {
    clearTimeout(tidtaker);
  }
  if (hentet === 'frist') return TIDSAVBRUDD;
  if (hentet === null) return { utfall: 'ingen-forbindelse', melding: MELDING_INGEN_FORBINDELSE };
  const { svar, tekst } = hentet;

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
    const { code, message } = feil.data;
    // An unexpected server error is also a failed analysis (FR-20); the server message is shared with other endpoints.
    return { utfall: 'feil', kode: code, melding: code === 'INTERNAL_ERROR' ? `${message} ${DEMO_SETNING}` : message };
  }
  return UGYLDIG;
}
