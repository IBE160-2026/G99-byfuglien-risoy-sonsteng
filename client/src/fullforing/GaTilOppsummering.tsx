import { utilgjengelig } from '../felles/utilgjengelig';
import { hindringstekst, type GjennomgangForslag } from './regler';

/**
 * «Gå til oppsummering» in F7: unavailable with a visible reason while proposals are unprocessed or
 * approved proposals have fields to fix (Story 3.7b). The reason follows the review state.
 */
export function GaTilOppsummering({ forslag, onGaTil }: { forslag: readonly GjennomgangForslag[]; onGaTil: () => void }) {
  const arsak = hindringstekst(forslag);
  return (
    <div className="ga-til-oppsummering">
      <button
        type="button"
        className="button button--primary"
        {...utilgjengelig(arsak === null ? undefined : 'ga-til-oppsummering-arsak')}
        onClick={() => {
          if (arsak === null) onGaTil();
        }}
      >
        Gå til oppsummering
      </button>
      {/* Always present, so a change of reason is announced. */}
      <p id="ga-til-oppsummering-arsak" className="metadata" role="status">
        {arsak ?? ''}
      </p>
    </div>
  );
}
