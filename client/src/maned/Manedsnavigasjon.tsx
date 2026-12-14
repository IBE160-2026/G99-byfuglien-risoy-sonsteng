/**
 * The month navigation in the top bar of the month view (UX-DR20):
 * «‹ Februar 2026 | Mars 2026 | April 2026 ›» and «Til årsvisning (2026)». The
 * month in the middle is the page title. It takes the focus when the view opens
 * (FR-10, NFR-7). When the month is changed with a button, the focus stays on that
 * button, as in the year picker, so repeated key presses keep going (Story 3.11, P03);
 * the new month is then announced in a live region. Each arrow and its neighbour
 * month are one button, so there is one tab stop in each direction. Its
 * accessible name contains the visible month (WCAG 2.5.3).
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flyttManed, type Maned } from '../../../shared/dato';
import { Chevron } from '../felles/Chevron';
import { manedstittel } from '../felles/manednavn';
import '../felles/Periodeknapp.css';
import './Manedsnavigasjon.css';

export interface ManedsnavigasjonEgenskaper {
  ar: number;
  /** The month shown, 1–12. */
  maned: number;
  onByttManed: (maned: Maned) => void;
  onTilArsvisning: () => void;
}

export function Manedsnavigasjon({ ar, maned, onByttManed, onTilArsvisning }: ManedsnavigasjonEgenskaper) {
  const tittelRef = useRef<HTMLHeadingElement>(null);
  // The title takes the focus as the view opens and when the month changes by other means than the two
  // buttons (e.g. «Gå til april 2026 →» in the message strip). A change made with a button leaves the
  // focus on that button, so repeated key presses keep going (P03).
  const medKnapp = useRef(false);
  const forsteGang = useRef(true);
  // Whether the last change came from a button, read by the announcement below.
  const sistMedKnapp = useRef(false);
  useLayoutEffect(() => {
    const iFokus = forsteGang.current || !medKnapp.current;
    sistMedKnapp.current = !forsteGang.current && medKnapp.current;
    forsteGang.current = false;
    medKnapp.current = false;
    if (iFokus) tittelRef.current?.focus();
  }, [ar, maned]);
  // The new month is told only after a change made with a button (the focus stays on the button).
  // Otherwise the title takes the focus and is read by that, and the region is emptied, so that the
  // same month reached with a button later is a new text and is announced.
  const [kunngjort, setKunngjort] = useState('');
  useEffect(() => {
    setKunngjort(sistMedKnapp.current ? manedstittel({ ar, maned }) : '');
  }, [ar, maned]);
  function byttMedKnapp(ny: Maned) {
    medKnapp.current = true;
    onByttManed(ny);
  }

  const forrige = flyttManed({ ar, maned }, -1);
  const neste = flyttManed({ ar, maned }, 1);

  // The name «Måned» of the navigation is [FORELØPIG].
  return (
    <>
      <nav className="manedsnavigasjon tabular-nums" aria-label="Måned">
        <button
          type="button"
          className="manedsnavigasjon__knapp manedsnavigasjon__nabo periodeknapp"
          aria-label={`Forrige måned: ${manedstittel(forrige)}`}
          onClick={() => byttMedKnapp(forrige)}
        >
          <Chevron retning="venstre" />
          <span>{manedstittel(forrige)}</span>
        </button>
        <span className="manedsnavigasjon__skille" aria-hidden="true">
          |
        </span>
        {/* Focusable by script only: it is not a tab stop. data-fokusmaal lets other
            parts of the month view find it when their own return target is gone. */}
        <h1
          className="manedsnavigasjon__tittel page-title"
          ref={tittelRef}
          tabIndex={-1}
          aria-current="page"
          data-fokusmaal="maned"
        >
          {manedstittel({ ar, maned })}
        </h1>
        <span className="manedsnavigasjon__skille" aria-hidden="true">
          |
        </span>
        <button
          type="button"
          className="manedsnavigasjon__knapp manedsnavigasjon__nabo periodeknapp"
          aria-label={`Neste måned: ${manedstittel(neste)}`}
          onClick={() => byttMedKnapp(neste)}
        >
          <span>{manedstittel(neste)}</span>
          <Chevron retning="hoyre" />
        </button>
      </nav>
      <span className="manedsnavigasjon__kunngjoring" aria-live="polite" aria-atomic="true">
        {kunngjort}
      </span>
      <button type="button" className="button button--secondary" onClick={onTilArsvisning}>
        {`Til årsvisning (${ar})`}
      </button>
    </>
  );
}
