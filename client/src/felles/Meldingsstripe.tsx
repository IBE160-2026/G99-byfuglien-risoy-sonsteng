import { useLayoutEffect, useRef, type ReactNode } from 'react';
import './Meldingsstripe.css';

interface MeldingsstripeProps {
  /** The message; null, undefined, a boolean or empty text when there is none. */
  children: ReactNode;
  onLukk: () => void;
}

/** Room below the strip for the focus ring (outline and offset). */
const RINGPLASS = 8;

/**
 * Full-width strip for confirmations (UX-DR41). Render it permanently and give
 * it the message when there is one, so the aria-live region announces it. It
 * never moves focus and never disappears by itself. It stays at the top of the
 * window when the page is scrolled past it; the page's scroll padding then
 * equals its height, so focus scrolled into view is not hidden behind it.
 */
export function Meldingsstripe({ children, onLukk }: MeldingsstripeProps) {
  const tom = children === null || children === undefined || typeof children === 'boolean' || children === '';
  const omradeRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const omrade = omradeRef.current;
    if (tom || !omrade) return;
    const rot = document.documentElement;
    // The message may wrap to more lines when the window or the text changes.
    const mal = () => {
      rot.style.scrollPaddingTop = `${omrade.offsetHeight + RINGPLASS}px`;
    };
    mal();
    // Focus may have been moved before the message appeared; bring it clear of the strip.
    const fokus = document.activeElement;
    if (fokus instanceof HTMLElement && fokus !== document.body && !omrade.contains(fokus)) {
      const stripe = omrade.getBoundingClientRect();
      const ramme = fokus.getBoundingClientRect();
      if (ramme.top - RINGPLASS < stripe.bottom && ramme.bottom > stripe.top) fokus.scrollIntoView?.({ block: 'start' });
    }
    const observator = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(mal);
    observator?.observe(omrade);
    return () => {
      observator?.disconnect();
      rot.style.scrollPaddingTop = '';
    };
  }, [tom]);
  return (
    <div aria-live="polite" ref={omradeRef} className={tom ? undefined : 'meldingsstripe-omrade'}>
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
