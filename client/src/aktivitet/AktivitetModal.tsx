/**
 * The one modal for an open activity, F3–F5 (UX-DR9): the content changes inside
 * the same modal, between the details (F3) and the form for editing (F4). Later
 * stories add their views to `visning`.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { Aktivitet } from '../../../shared/api';
import { Modal } from '../felles/Modal';
import { useSkjemaramme } from './AktivitetSkjema';
import { Aktivitetsdetaljer } from './Aktivitetsdetaljer';
import { RedigerAktivitet, type Redigeringsgrunnlag } from './RedigerAktivitet';
import './AktivitetModal.css';

/** What the modal shows. */
export type Aktivitetsvisning = 'detaljer' | 'rediger';

const TITLER: Record<Aktivitetsvisning, string> = {
  detaljer: 'Aktivitetsdetaljer',
  rediger: 'Aktivitetsdetaljer › Rediger', // [FORELØPIG], after the wireframe for F4
};

const LAGRET = 'Endringene er lagret.';

export interface AktivitetModalEgenskaper extends Redigeringsgrunnlag {
  aktivitet: Aktivitet;
  visning: Aktivitetsvisning;
  onVisning: (visning: Aktivitetsvisning) => void;
  onLukk: () => void;
}

export function AktivitetModal({ aktivitet, visning, onVisning, onLukk, ...grunnlag }: AktivitetModalEgenskaper) {
  const ramme = useSkjemaramme();
  /** True after a saved edit, until the activity is edited again. */
  const [lagret, setLagret] = useState(false);
  const tittelRef = useRef<HTMLInputElement>(null);
  const redigerRef = useRef<HTMLButtonElement>(null);
  const meldingRef = useRef<HTMLParagraphElement>(null);
  const forrigeVisning = useRef(visning);
  const redigerer = visning === 'rediger';

  // The modal stays, so focus is moved here when its content changes.
  useLayoutEffect(() => {
    if (forrigeVisning.current === visning) return;
    forrigeVisning.current = visning;
    (visning === 'rediger' ? tittelRef : redigerRef).current?.focus();
  }, [visning]);

  // Focus stays on «Rediger»; the message below the buttons is only brought into view (B21).
  useEffect(() => {
    if (lagret && !redigerer) meldingRef.current?.scrollIntoView?.({ block: 'nearest' });
  }, [lagret, redigerer]);

  // F3 has nothing to fill in, so focus starts on the dialog itself [FORELØPIG].
  return (
    <Modal
      tittel={redigerer && ramme.bekrefter ? 'Forkaste endringene?' : TITLER[visning]}
      onLukk={redigerer ? ramme.lukk : onLukk}
      escSperret={redigerer && ramme.lagrer}
      initialFokus="dialog"
    >
      {redigerer ? (
        <RedigerAktivitet
          {...grunnlag}
          ref={ramme.skjema}
          onRamme={ramme.onRamme}
          aktivitet={aktivitet}
          tittelRef={tittelRef}
          onLagret={() => {
            setLagret(true);
            onVisning('detaljer');
          }}
          onLukk={() => onVisning('detaljer')}
        />
      ) : (
        <Aktivitetsdetaljer
          aktivitet={aktivitet}
          redigerRef={redigerRef}
          onRediger={() => {
            setLagret(false);
            onVisning('rediger');
          }}
          onLukk={onLukk}
        />
      )}
      {/* After the view with the buttons, so it is seen with them also in a low window (B21).
          Outside the views, so the live region exists before the message comes. */}
      <div className="aktivitetsmodal__melding" aria-live="polite">
        {lagret && !redigerer && <p ref={meldingRef}>{LAGRET}</p>}
      </div>
    </Modal>
  );
}
