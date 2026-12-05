/**
 * The month view (F2) once the plan is there: the grid and, under it, the day
 * overview opened with «+N flere» (FR-13, UX-DR21). The only state is the open
 * date; what the list holds and in which order comes from the same calculation
 * as the grid. «Lukk» and Esc give focus back to the «+N flere» that opened it,
 * or to the month title when that button is gone.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { Aktivitet } from '../../../shared/api';
import type { ApneAktivitet } from '../aktivitet/apneAktivitet';
import { beregnManedsrutenett } from './beregnManedsrutenett';
import { Dagsoversikt } from './Dagsoversikt';
import { Manedsrutenett } from './Manedsrutenett';

/** The month title in the top bar (Manedsnavigasjon.tsx). */
function fokuserManedsoverskriften(): void {
  document.querySelector<HTMLElement>('[data-fokusmaal="maned"]')?.focus();
}

export interface ManedsvisningEgenskaper {
  ar: number;
  /** The month, 1–12. */
  maned: number;
  /** The whole fetched plan. */
  aktiviteter: readonly Aktivitet[];
  onApneAktivitet: ApneAktivitet;
}

export function Manedsvisning({ ar, maned, aktiviteter, onApneAktivitet }: ManedsvisningEgenskaper) {
  /** The date whose day overview is open, or null. */
  const [apenDato, setApenDato] = useState<string | null>(null);
  const overskriftRef = useRef<HTMLHeadingElement>(null);
  /** The «+N flere» that opened the list. */
  const utloserRef = useRef<HTMLElement | null>(null);

  // The instance is kept when the month changes, so the list is closed here, before anything is shown.
  const manedsnokkel = `${ar}-${maned}`;
  const [vistManed, setVistManed] = useState(manedsnokkel);
  if (vistManed !== manedsnokkel) {
    setVistManed(manedsnokkel);
    setApenDato(null);
  }

  const dagensAktiviteter =
    apenDato === null
      ? []
      : (beregnManedsrutenett(aktiviteter, ar, maned)
          .flatMap((rad) => rad.dager)
          .find((dag) => dag.dato === apenDato)?.aktiviteter ?? []);
  const tom = apenDato !== null && dagensAktiviteter.length === 0;

  useLayoutEffect(() => {
    overskriftRef.current?.focus();
  }, [apenDato]);

  // The plan no longer has anything on the open day.
  useLayoutEffect(() => {
    if (!tom) return;
    setApenDato(null);
    // Only focus that went away with the list is moved; a modal or another control keeps it.
    if (document.activeElement === null || document.activeElement === document.body) fokuserManedsoverskriften();
  }, [tom]);

  function lukk() {
    setApenDato(null);
    const utloser = utloserRef.current;
    if (utloser?.isConnected) utloser.focus();
    else fokuserManedsoverskriften();
  }

  const apen = apenDato !== null && !tom;

  // On window, so that it runs after the listener of an open modal, also one opened later.
  useEffect(() => {
    if (!apen) return;
    function vedTast(e: KeyboardEvent) {
      if (e.key !== 'Escape' || e.defaultPrevented || e.repeat || e.isComposing) return;
      // Behind a modal the list is inert.
      if (overskriftRef.current?.closest('[inert]')) return;
      e.preventDefault();
      lukk();
    }
    window.addEventListener('keydown', vedTast);
    return () => window.removeEventListener('keydown', vedTast);
    // lukk() only uses refs and a state setter.
  }, [apen]);

  return (
    <>
      <Manedsrutenett
        ar={ar}
        maned={maned}
        aktiviteter={aktiviteter}
        onApneAktivitet={onApneAktivitet}
        apenDato={apenDato}
        onApneDag={(dato, utloser) => {
          utloserRef.current = utloser;
          // The date that is already open changes nothing, so focus is moved here.
          if (dato === apenDato) overskriftRef.current?.focus();
          else setApenDato(dato);
        }}
      />
      {apen && (
        <Dagsoversikt
          dato={apenDato}
          aktiviteter={dagensAktiviteter}
          overskriftRef={overskriftRef}
          onApneAktivitet={onApneAktivitet}
          onLukk={lukk}
        />
      )}
    </>
  );
}
