/**
 * The open activity and where focus goes when its modal closes. The activity is
 * looked up in the plan by `id`, so nothing is fetched to open it, and a new
 * plan is shown at once. If the `id` is no longer there, the modal closes,
 * except while the activity is being edited (F4), where the form and what the
 * user has typed stay until the user leaves it, and while its deletion is being
 * confirmed (F5), which decides itself how to return.
 */
import { useLayoutEffect, useRef, useState } from 'react';
import type { Aktivitet } from '../../../shared/api';
import type { Aktivitetsvisning } from './AktivitetModal';
import type { ApneAktivitet } from './apneAktivitet';

interface Tilstand {
  id: string;
  /** The block or row that was chosen. */
  utloser: HTMLElement;
  visning: Aktivitetsvisning;
  /** In F4 and F5: the activity as it was when the view was chosen, shown if the `id` leaves the plan. */
  grunnlag?: Aktivitet;
}

/** The first block of the activity in the month grid, if it has one. */
function finnBlokk(id: string): HTMLElement | undefined {
  return [...document.querySelectorAll<HTMLElement>('[data-aktivitetsblokk]')].find((el) => el.dataset.aktivitetsblokk === id);
}

/**
 * To the trigger. A block that is gone may have a new element, because the
 * activity was moved within the shown month. Otherwise to the day overview's
 * heading, else to the month title.
 */
function giFokusTilbake({ id, utloser }: Tilstand): void {
  const mal = utloser.isConnected
    ? utloser
    : ((utloser.dataset.aktivitetsblokk === id ? finnBlokk(id) : undefined) ??
      document.querySelector<HTMLElement>('[data-fokusmaal="dagsoversikt"]') ??
      document.querySelector<HTMLElement>('[data-fokusmaal="maned"]'));
  mal?.focus();
}

/**
 * After a deletion the trigger is never used. Opened from the day overview: to
 * its heading while it is there. Otherwise, and from a block in the grid, to the
 * month title.
 */
function giFokusEtterSletting({ utloser }: Tilstand): void {
  const oversikten =
    utloser.dataset.aktivitetsblokk === undefined ? document.querySelector<HTMLElement>('[data-fokusmaal="dagsoversikt"]') : null;
  (oversikten ?? document.querySelector<HTMLElement>('[data-fokusmaal="maned"]'))?.focus();
}

/** `aktiviteter` is the fetched plan, or null while there is none. */
export function useApenAktivitet(aktiviteter: readonly Aktivitet[] | null) {
  const [tilstand, setTilstand] = useState<Tilstand | null>(null);
  const aktivitet = tilstand ? (aktiviteter?.find((a) => a.id === tilstand.id) ?? tilstand.grunnlag) : undefined;
  /** What the modal shows, or null when there is no modal. */
  const apen = tilstand && aktivitet ? { aktivitet, visning: tilstand.visning } : null;
  /** The state of the modal that is shown. */
  const vist = useRef<Tilstand | null>(null);
  /** True when the modal is closing because the activity is deleted. */
  const slettet = useRef(false);

  // A layout effect of the owner runs after the modal and everything else that
  // disappears in the same change is out of the document.
  useLayoutEffect(() => {
    if (tilstand && apen) {
      vist.current = tilstand;
      return;
    }
    const forrige = vist.current;
    if (!forrige) return;
    vist.current = null;
    // The id has left the plan: forget it, so the modal does not come back by itself.
    setTilstand(null);
    (slettet.current ? giFokusEtterSletting : giFokusTilbake)(forrige);
    slettet.current = false;
  });

  const apneAktivitet: ApneAktivitet = (id, utloser) => {
    if (!aktiviteter?.some((a) => a.id === id)) return;
    // Safari does not give a button focus when it is clicked.
    utloser.focus();
    setTilstand({ id, utloser, visning: 'detaljer' });
  };

  /** Changes the content of the open modal. */
  function byttVisning(visning: Aktivitetsvisning) {
    const grunnlag = visning === 'detaljer' ? undefined : aktivitet;
    setTilstand((forrige) => forrige && { ...forrige, visning, grunnlag });
  }

  /** Closes the modal after its activity is deleted. */
  function lukkEtterSletting() {
    slettet.current = true;
    setTilstand(null);
  }

  return { apneAktivitet, apen, byttVisning, lukk: () => setTilstand(null), lukkEtterSletting };
}
