import { useLayoutEffect, useRef, type MouseEvent, type ReactNode } from 'react';
import './Meldingsstripe.css';

interface MeldingsstripeProps {
  /** The message; null, undefined, a boolean or empty text when there is none. */
  children: ReactNode;
  /** The click tells mouse use (detail > 0) from the keyboard. */
  onLukk: (hendelse: MouseEvent<HTMLButtonElement>) => void;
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
    let hoyde = -1;
    // Run when the message appears and when it wraps to more lines.
    const mal = () => {
      const ny = omrade.offsetHeight;
      const plass = `${ny + RINGPLASS}px`;
      rot.style.scrollPaddingTop = plass;
      // The strip's own controls are never behind it; focusing them must not scroll.
      omrade.style.setProperty('--stripe-rulleplass', plass);
      const vokst = ny > hoyde;
      hoyde = ny;
      if (!vokst) return;
      // Focus may have been moved before the strip took this height; bring it clear.
      const fokus = document.activeElement;
      // Not only HTML elements: the wheel's sectors are SVG. A dialog lies above the strip.
      if (!fokus || fokus === document.body || omrade.contains(fokus) || fokus.closest('[role="dialog"]')) return;
      const stripe = omrade.getBoundingClientRect();
      // Below the top of the window the strip is in its ordinary place and covers nothing.
      if (stripe.top > 0) return;
      const ramme = fokus.getBoundingClientRect();
      if (ramme.top - RINGPLASS < stripe.bottom && ramme.bottom > stripe.top) fokus.scrollIntoView?.({ block: 'start' });
    };
    mal();
    const observator = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(mal);
    observator?.observe(omrade);
    return () => {
      observator?.disconnect();
      rot.style.scrollPaddingTop = '';
      omrade.style.removeProperty('--stripe-rulleplass');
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
