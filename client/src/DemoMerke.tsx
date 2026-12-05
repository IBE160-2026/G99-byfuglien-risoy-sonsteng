import { useEffect, useState } from 'react';
import { StatusSvar } from '../../shared/api';

/** Approved wording (Sebastian Byfuglien 2026-11-22, UX-DR30). */
export const DEMO_MERKETEKST = 'DEMO-MODUS – forhåndsdefinerte forslag, ingen språkmodell';

/**
 * Demo mode as reported by GET /api/status (AD-10). true only for a successful
 * response that matches StatusSvar with demoMode: true; network errors, error
 * statuses and invalid bodies give false. The client never guesses the mode.
 */
async function hentDemoModus(signal: AbortSignal): Promise<boolean> {
  try {
    const res = await fetch('/api/status', { signal });
    if (!res.ok) return false;
    const svar = StatusSvar.safeParse(await res.json());
    return svar.success && svar.data.demoMode;
  } catch {
    return false;
  }
}

/**
 * false until the server has answered demoMode: true. There is no separate
 * loading state: F1 is shown without the badge until then (AD-10, 2026-11-30).
 */
export function useDemoModus(): boolean {
  const [demoModus, setDemoModus] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    void hentDemoModus(controller.signal).then((verdi) => {
      if (!controller.signal.aborted) setDemoModus(verdi);
    });
    return () => controller.abort();
  }, []);
  return demoModus;
}

/** Fixed badge in the top bar: text with a dashed frame, no colour meaning, cannot be closed. */
export function DemoMerke() {
  return <span className="demo-merke">{DEMO_MERKETEKST}</span>;
}
