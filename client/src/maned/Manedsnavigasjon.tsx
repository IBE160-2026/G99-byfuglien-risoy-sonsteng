/**
 * The month navigation in the top bar of the month view (UX-DR20):
 * «◀ Februar 2026 | Mars 2026 | April 2026 ▶» and «Til årsvisning (2026)». The
 * month in the middle is the page title. It takes the focus when the view opens
 * and whenever the month changes (FR-10, NFR-7).
 */
import { useLayoutEffect, useRef } from 'react';
import { flyttManed, type Maned } from '../../../shared/dato';
import { manedstittel } from '../felles/manednavn';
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
  useLayoutEffect(() => {
    tittelRef.current?.focus();
  }, [ar, maned]);

  const forrige = flyttManed({ ar, maned }, -1);
  const neste = flyttManed({ ar, maned }, 1);

  // The name «Måned» of the navigation is [FORELØPIG].
  return (
    <>
      <nav className="manedsnavigasjon tabular-nums" aria-label="Måned">
        <button
          type="button"
          className="manedsnavigasjon__knapp"
          aria-label={`Forrige måned: ${manedstittel(forrige)}`}
          onClick={() => onByttManed(forrige)}
        >
          <span aria-hidden="true">◀</span>
        </button>
        <button
          type="button"
          className="manedsnavigasjon__knapp manedsnavigasjon__nabo"
          onClick={() => onByttManed(forrige)}
        >
          {manedstittel(forrige)}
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
          className="manedsnavigasjon__knapp manedsnavigasjon__nabo"
          onClick={() => onByttManed(neste)}
        >
          {manedstittel(neste)}
        </button>
        <button
          type="button"
          className="manedsnavigasjon__knapp"
          aria-label={`Neste måned: ${manedstittel(neste)}`}
          onClick={() => onByttManed(neste)}
        >
          <span aria-hidden="true">▶</span>
        </button>
      </nav>
      <button type="button" className="button button--secondary" onClick={onTilArsvisning}>
        {`Til årsvisning (${ar})`}
      </button>
    </>
  );
}
