/**
 * The one modal for an open activity, F3–F5 (UX-DR9): the content changes inside
 * the same modal, between the details (F3), the form for editing (F4) and the
 * confirmation before deletion (F5).
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { Aktivitet } from '../../../shared/api';
import { Modal } from '../felles/Modal';
import { useSkjemaramme } from './AktivitetSkjema';
import { Aktivitetsdetaljer } from './Aktivitetsdetaljer';
import { RedigerAktivitet, type Redigeringsgrunnlag } from './RedigerAktivitet';
import { Slettebekreftelse, type Slettegrunnlag, type Slettehandtak } from './Slettebekreftelse';
import './AktivitetModal.css';

/** What the modal shows. */
export type Aktivitetsvisning = 'detaljer' | 'rediger' | 'slett';

const TITLER: Record<Aktivitetsvisning, string> = {
  detaljer: 'Aktivitetsdetaljer',
  rediger: 'Aktivitetsdetaljer › Rediger', // [FORELØPIG], after the wireframe for F4
  slett: 'Aktivitetsdetaljer › Slett',
};

const LAGRET = 'Endringene er lagret.';

export interface AktivitetModalEgenskaper extends Redigeringsgrunnlag, Slettegrunnlag {
  aktivitet: Aktivitet;
  visning: Aktivitetsvisning;
  onVisning: (visning: Aktivitetsvisning) => void;
  onLukk: () => void;
}

export function AktivitetModal({
  aktivitet,
  visning,
  onVisning,
  onLukk,
  onSlettet,
  onSlettetEtterLukking,
  ukjenteSlettinger,
  ...grunnlag
}: AktivitetModalEgenskaper) {
  const ramme = useSkjemaramme();
  /** True after a saved edit, until the activity is edited again. */
  const [lagret, setLagret] = useState(false);
  const tittelRef = useRef<HTMLInputElement>(null);
  const redigerRef = useRef<HTMLButtonElement>(null);
  const meldingRef = useRef<HTMLParagraphElement>(null);
  const forrigeVisning = useRef(visning);
  const redigerer = visning === 'rediger';
  const sletteRef = useRef<Slettehandtak>(null);
  const avbrytRef = useRef<HTMLButtonElement>(null);
  const slettRef = useRef<HTMLButtonElement>(null);
  /** The DELETE call is under way. */
  const [sletter, setSletter] = useState(false);
  const bekrefterSletting = visning === 'slett';

  // The modal stays, so focus is moved here when its content changes.
  useLayoutEffect(() => {
    const forrige = forrigeVisning.current;
    if (forrige === visning) return;
    forrigeVisning.current = visning;
    if (visning === 'rediger') tittelRef.current?.focus();
    else if (visning === 'slett') avbrytRef.current?.focus();
    // Back in F3: to the button that led away from it.
    else (forrige === 'slett' ? slettRef : redigerRef).current?.focus();
  }, [visning]);

  // Focus stays on «Rediger»; the message below the buttons is only brought into view (B21).
  useEffect(() => {
    if (lagret && visning === 'detaljer') meldingRef.current?.scrollIntoView?.({ block: 'nearest' });
  }, [lagret, visning]);

  // F3 has nothing to fill in, so focus starts on the dialog itself [FORELØPIG].
  return (
    <Modal
      tittel={redigerer && ramme.bekrefter ? 'Forkaste endringene?' : TITLER[visning]}
      // In F5, Esc is «Avbryt».
      onLukk={redigerer ? ramme.lukk : bekrefterSletting ? () => sletteRef.current?.lukk() : onLukk}
      escSperret={(redigerer && ramme.lagrer) || (bekrefterSletting && sletter)}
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
      ) : bekrefterSletting ? (
        <Slettebekreftelse
          ref={sletteRef}
          aktivitet={aktivitet}
          aktiviteter={grunnlag.aktiviteter}
          onPlanEndret={grunnlag.onPlanEndret}
          startHenting={grunnlag.startHenting}
          ukjenteSlettinger={ukjenteSlettinger}
          onSlettet={onSlettet}
          onSlettetEtterLukking={onSlettetEtterLukking}
          avbrytRef={avbrytRef}
          onSletter={setSletter}
          onAvbryt={() => onVisning('detaljer')}
        />
      ) : (
        <Aktivitetsdetaljer
          aktivitet={aktivitet}
          redigerRef={redigerRef}
          onRediger={() => {
            setLagret(false);
            onVisning('rediger');
          }}
          slettRef={slettRef}
          onSlett={() => {
            setLagret(false);
            onVisning('slett');
          }}
          onLukk={onLukk}
        />
      )}
      {/* After the view with the buttons, so it is seen with them also in a low window (B21).
          Outside the views, so the live region exists before the message comes. */}
      <div className="aktivitetsmodal__melding" aria-live="polite">
        {lagret && visning === 'detaljer' && <p ref={meldingRef}>{LAGRET}</p>}
      </div>
    </Modal>
  );
}
