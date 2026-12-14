import { utilgjengelig } from '../felles/utilgjengelig';
import { HINDRING_INNLEDNING, hindringsdeler, type GjennomgangForslag } from './regler';

/**
 * «Gå til oppsummering» in F7: unavailable with a visible reason while proposals are unprocessed or
 * approved proposals have fields to fix (Story 3.7b). The reason follows the review state.
 */
export function GaTilOppsummering({ forslag, onGaTil }: { forslag: readonly GjennomgangForslag[]; onGaTil: () => void }) {
  const { ubehandlet, medFeil } = hindringsdeler(forslag);
  const sperret = ubehandlet !== null || medFeil !== null;
  return (
    <div className="ga-til-oppsummering">
      <button
        type="button"
        className="button button--primary"
        {...utilgjengelig(sperret ? 'ga-til-oppsummering-arsak' : undefined)}
        onClick={() => {
          if (!sperret) onGaTil();
        }}
      >
        Gå til oppsummering
      </button>
      {/* Only the sentence about errors is a live region: the message in F7 is the announcement of a choice (UX-09),
          and the count of unprocessed suggestions changes at every one. The region is always present. */}
      <p id="ga-til-oppsummering-arsak" className="metadata">
        {sperret ? `${HINDRING_INNLEDNING} ` : ''}
        {ubehandlet}
        {ubehandlet !== null && medFeil !== null ? ' ' : ''}
        <span role="status">
          {/* A new node when the last suggestion is processed, so the errors that keep F8 closed are read again. */}
          {medFeil !== null && <span key={ubehandlet === null ? 'alle-behandlet' : 'gjenstar'}>{medFeil}</span>}
        </span>
      </p>
    </div>
  );
}
