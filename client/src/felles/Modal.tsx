import { useId, useLayoutEffect, useRef, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import './Modal.css';

interface ModalProps {
  tittel: string;
  /** Called on Esc. The parent closes the modal by no longer rendering it. */
  onLukk: () => void;
  /** Esc does nothing while true. */
  escSperret?: boolean;
  /** Gets focus when the modal opens, or the dialog itself with 'dialog'; otherwise the first control. */
  initialFokus?: RefObject<HTMLElement | null> | 'dialog';
  children: ReactNode;
}

function tabulatorstopp(rot: HTMLElement): HTMLElement[] {
  const kandidater = rot.querySelectorAll<HTMLElement>('a[href], button, input, select, textarea, [tabindex]');
  return [...kandidater].filter((el) => el.tabIndex >= 0 && !el.matches(':disabled') && !el.closest('[hidden]'));
}

/**
 * The one modal dialog (UX-DR9): dimmed and inert background, focus held
 * inside, Esc, and focus back to the element that opened it. A control inside
 * that uses Esc itself calls preventDefault() and stopPropagation(). Esc from a
 * held key or during text composition does not close.
 */
export function Modal({ tittel, onLukk, escSperret = false, initialFokus, children }: ModalProps) {
  const tittelId = useId();
  const lagRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const siste = useRef({ onLukk, escSperret });
  useLayoutEffect(() => {
    siste.current = { onLukk, escSperret };
  });

  // A layout effect, so focus has moved in the same commit as the modal opens or
  // disappears, also when that follows an asynchronous answer.
  useLayoutEffect(() => {
    const lag = lagRef.current!;
    const dialog = dialogRef.current!;
    const utloser = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const bakgrunn = [...document.body.children].filter((el) => el !== lag && !el.hasAttribute('inert'));
    for (const el of bakgrunn) el.setAttribute('inert', '');
    const forste = () => tabulatorstopp(dialog)[0] ?? dialog;
    // Without preventScroll, a dialog taller than the window could open scrolled past its title.
    if (initialFokus === 'dialog') dialog.focus({ preventScroll: true });
    else (initialFokus?.current ?? forste()).focus();

    function vedTast(e: KeyboardEvent) {
      if (e.defaultPrevented) return;
      if (e.key === 'Escape') {
        // One press closes one thing, and Esc that ends a composition is the keyboard's.
        if (e.repeat || e.isComposing) return;
        e.preventDefault();
        if (!siste.current.escSperret) siste.current.onLukk();
        return;
      }
      if (e.key !== 'Tab') return;
      // The browser moves focus between the controls; only wrap at the ends.
      const stopp = tabulatorstopp(dialog);
      const aktiv = document.activeElement;
      const retning = e.shiftKey ? Node.DOCUMENT_POSITION_PRECEDING : Node.DOCUMENT_POSITION_FOLLOWING;
      const harNeste = aktiv !== null && dialog.contains(aktiv) && stopp.some((el) => aktiv.compareDocumentPosition(el) & retning);
      if (harNeste) return;
      e.preventDefault();
      ((e.shiftKey ? stopp.at(-1) : stopp[0]) ?? dialog).focus();
    }
    function holdFokusInne(e: FocusEvent) {
      if (e.target instanceof Node && !lag.contains(e.target)) forste().focus();
    }
    document.addEventListener('keydown', vedTast);
    document.addEventListener('focusin', holdFokusInne);

    return () => {
      document.removeEventListener('keydown', vedTast);
      document.removeEventListener('focusin', holdFokusInne);
      // The background must be active again before it can take focus.
      for (const el of bakgrunn) el.removeAttribute('inert');
      if (utloser?.isConnected) utloser.focus();
    };
    // Runs once per opening; initialFokus is only read then.
  }, []);

  return createPortal(
    <div
      className="modal-lag"
      ref={lagRef}
      onMouseDown={(e) => {
        if (e.target !== e.currentTarget) return;
        e.preventDefault();
        // Focus that has already been lost is brought back into the dialog.
        const dialog = dialogRef.current!;
        if (!dialog.contains(document.activeElement)) (tabulatorstopp(dialog)[0] ?? dialog).focus();
      }}
    >
      <div className="modal" ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby={tittelId} tabIndex={-1}>
        <h2 className="modal__tittel section-title" id={tittelId}>
          {tittel}
        </h2>
        {children}
      </div>
    </div>,
    document.body,
  );
}
