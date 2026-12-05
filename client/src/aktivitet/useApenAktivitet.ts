/**
 * The open activity and where focus goes when its modal closes. The activity is
 * looked up in the plan by `id`, so nothing is fetched to open it, and a new
 * plan is shown at once. If the `id` is no longer there, the modal closes.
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
}

/** To the trigger; if it is gone, to the day overview's heading, else to the month title. */
function giFokusTilbake(utloser: HTMLElement): void {
  const mal = utloser.isConnected
    ? utloser
    : (document.querySelector<HTMLElement>('[data-fokusmaal="dagsoversikt"]') ??
      document.querySelector<HTMLElement>('[data-fokusmaal="maned"]'));
  mal?.focus();
}

/** `aktiviteter` is the fetched plan, or null while there is none. */
export function useApenAktivitet(aktiviteter: readonly Aktivitet[] | null) {
  const [tilstand, setTilstand] = useState<Tilstand | null>(null);
  const aktivitet = tilstand && aktiviteter?.find((a) => a.id === tilstand.id);
  /** What the modal shows, or null when there is no modal. */
  const apen = tilstand && aktivitet ? { aktivitet, visning: tilstand.visning } : null;
  /** The trigger of the modal that is shown. */
  const returTil = useRef<HTMLElement | null>(null);

  // A layout effect of the owner runs after the modal and everything else that
  // disappears in the same change is out of the document.
  useLayoutEffect(() => {
    if (tilstand && apen) {
      returTil.current = tilstand.utloser;
      return;
    }
    const utloser = returTil.current;
    if (!utloser) return;
    returTil.current = null;
    // The id has left the plan: forget it, so the modal does not come back by itself.
    setTilstand(null);
    giFokusTilbake(utloser);
  });

  const apneAktivitet: ApneAktivitet = (id, utloser) => {
    if (!aktiviteter?.some((a) => a.id === id)) return;
    // Safari does not give a button focus when it is clicked.
    utloser.focus();
    setTilstand({ id, utloser, visning: 'detaljer' });
  };

  return { apneAktivitet, apen, lukk: () => setTilstand(null) };
}
