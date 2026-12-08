/**
 * F7, minimal version (Story 3.3b): a heading with focus and the suggestions as
 * «nr. tittel» in the order of the analysis. Approving, editing and source
 * excerpts come with 3.4–3.5. Titles come from a document and a model: plain text only (AD-13).
 */
import { useLayoutEffect, useRef } from 'react';
import type { Aktivitetsforslag } from '../../../shared/api';
import { ForkastGjennomgang } from './ForkastGjennomgang';
import './AnalyseModal.css';

export interface GjennomgangTilstand {
  forslag: Aktivitetsforslag[];
  /** From the analysis answer, never guessed by the client (AD-10). */
  demoMode: boolean;
  filnavn: string;
}

/** `onForkast` ends the review without saving anything (Story 3.8). */
export function Gjennomgang({ forslag, filnavn, onForkast }: GjennomgangTilstand & { onForkast: () => void }) {
  const overskriftRef = useRef<HTMLHeadingElement>(null);
  // A layout effect: F6 returns focus to its opener as it is removed, and this runs after that.
  useLayoutEffect(() => {
    overskriftRef.current?.focus();
  }, []);

  return (
    <section className="gjennomgang" aria-labelledby="gjennomgang-overskrift">
      {/* [FORELØPIG] */}
      <h1 className="page-title gjennomgang__overskrift" id="gjennomgang-overskrift" ref={overskriftRef} tabIndex={-1}>
        Gjennomgang av forslag
      </h1>
      <p className="metadata">
        {forslag.length === 1 ? '1 forslag' : `${forslag.length} forslag`} fra «{filnavn}».
      </p>
      <ol className="gjennomgang__liste">
        {forslag.map((f) => (
          <li key={f.id}>
            {f.id}. {f.tittel.verdi === '' ? '(uten tittel)' : f.tittel.verdi}
          </li>
        ))}
      </ol>
      <ForkastGjennomgang onForkast={onForkast} />
    </section>
  );
}
