import { useEffect, useState } from 'react';

/**
 * Runs the task now, or, while the mouse button is held, right after it is
 * released and the click has been handled. With `senere` it never runs within
 * the current event.
 */
export type EtterMuseslipp = (oppgave: () => void, senere?: boolean) => void;

function lagKo() {
  let nede = false;
  const venter: (() => void)[] = [];
  const tidtakere = new Set<ReturnType<typeof setTimeout>>();

  function snart(oppgave: () => void) {
    const tidtaker = setTimeout(() => {
      tidtakere.delete(tidtaker);
      oppgave();
    }, 0);
    tidtakere.add(tidtaker);
  }

  function slipp() {
    if (!nede) return;
    nede = false;
    // A timeout, so the click that follows the release comes first.
    for (const oppgave of venter.splice(0)) snart(oppgave);
  }

  const lyttere: [string, (e: Event) => void][] = [
    [
      'mousedown',
      (e) => {
        if ((e as MouseEvent).button === 0) nede = true;
      },
    ],
    ['mouseup', slipp],
    // The list of a select can keep the mouseup to itself, so other signs of a
    // released button count too.
    [
      'mousemove',
      (e) => {
        if ((e as MouseEvent).buttons === 0) slipp();
      },
    ],
    [
      'change',
      (e) => {
        // Only for a select: a text field sends «change» when focus leaves it, during the press.
        if (e.target instanceof HTMLSelectElement) slipp();
      },
    ],
    ['keydown', slipp],
    ['pointercancel', slipp],
    ['contextmenu', slipp],
    ['dragend', slipp],
  ];

  return {
    utsett(oppgave: () => void, senere = false) {
      if (nede) venter.push(oppgave);
      else if (senere) snart(oppgave);
      else oppgave();
    },
    koble() {
      // The capture phase: the press is known before it moves focus.
      for (const [type, lytter] of lyttere) document.addEventListener(type, lytter, true);
      return () => {
        for (const [type, lytter] of lyttere) document.removeEventListener(type, lytter, true);
        for (const tidtaker of tidtakere) clearTimeout(tidtaker);
        tidtakere.clear();
        venter.length = 0;
        nede = false;
      };
    },
  };
}

/**
 * For changes that move the content of the page when focus leaves something: a
 * click must land on what was pressed, also when pressing it moved focus.
 */
export function useEtterMuseslipp(): EtterMuseslipp {
  const [ko] = useState(lagKo);
  useEffect(() => ko.koble(), [ko]);
  return ko.utsett;
}
