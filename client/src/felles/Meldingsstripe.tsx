import type { ReactNode } from 'react';
import './Meldingsstripe.css';

interface MeldingsstripeProps {
  /** The message; null, undefined, a boolean or empty text when there is none. */
  children: ReactNode;
  onLukk: () => void;
}

/**
 * Full-width strip for confirmations (UX-DR41). Render it permanently and give
 * it the message when there is one, so the aria-live region announces it. It
 * never moves focus and never disappears by itself.
 */
export function Meldingsstripe({ children, onLukk }: MeldingsstripeProps) {
  const tom = children === null || children === undefined || typeof children === 'boolean' || children === '';
  return (
    <div aria-live="polite">
      {!tom && (
        <div className="meldingsstripe">
          <div className="meldingsstripe__innhold">{children}</div>
          <button type="button" className="button button--secondary" onClick={onLukk}>
            Lukk
          </button>
        </div>
      )}
    </div>
  );
}
