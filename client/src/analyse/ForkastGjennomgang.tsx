/**
 * «Forkast gjennomgang» in F7 with its confirmation (Story 3.8, FR-24, FR-26).
 * Nothing is sent to the server: the owner of the review drops its state in
 * `onForkast`, shows FORKASTET_MELDING and decides where focus goes.
 */
import { useId, useRef, useState } from 'react';
import { Modal } from '../felles/Modal';
import { stoppHoldtEnter } from '../felles/stoppHoldtEnter';
import './ForkastGjennomgang.css';

/** Shown in the message strip after discarding (UX-DR41). */
export const FORKASTET_MELDING = 'Gjennomgangen er forkastet. Ingen aktiviteter ble lagret.';

/** Godkjent av Sebastian 14.12 (#64). After an attempt to save with unknown outcome. */
export const FORKASTET_ETTER_UKJENT_MELDING =
  'Gjennomgangen er forkastet. Et tidligere forsøk kan likevel være lagret. Kontroller planen.';
/** Godkjent av Sebastian 14.12 (#64). «← Til årshjulet» after an unknown outcome, when the plan could not be fetched again. */
export const PLAN_FRA_FOR_KALLET_MELDING = 'Planen kunne ikke hentes på nytt. Planen som vises, er fra før lagringsforsøket.';
/** Godkjent av Sebastian 14.12 (#64). As above, after discarding. */
export const PLAN_IKKE_HENTET_TILLEGG =
  'Planen kunne ikke hentes på nytt. Last siden på nytt når appen igjen er tilgjengelig, før du kontrollerer planen.';

export function ForkastGjennomgang({ onForkast }: { onForkast: () => void }) {
  const [apen, setApen] = useState(false);
  const lukk = () => setApen(false);

  return (
    <>
      <button
        type="button"
        className="button button--secondary"
        // Focus comes back here from the dialog; a held Enter must not open it again.
        onKeyDown={stoppHoldtEnter}
        onClick={(e) => {
          // The modal returns focus to the element that has it now; not every browser focuses a clicked button.
          e.currentTarget.focus();
          setApen(true);
        }}
      >
        Forkast gjennomgang
      </button>
      {apen && (
        <Bekreftelse
          onFortsett={lukk}
          onForkast={() => {
            lukk();
            onForkast();
          }}
        />
      )}
    </>
  );
}

function Bekreftelse({ onFortsett, onForkast }: { onFortsett: () => void; onForkast: () => void }) {
  const sporsmalId = useId();
  const fortsettRef = useRef<HTMLButtonElement>(null);

  return (
    <Modal tittel="Forkaste gjennomgangen?" onLukk={onFortsett} initialFokus={fortsettRef}>
      <p id={sporsmalId}>Forslagene og endringene du har gjort i gjennomgangen, går tapt. Ingen nye aktiviteter lagres.</p>
      <div className="forkastbekreftelse__handlinger">
        <button
          type="button"
          className="button button--primary"
          ref={fortsettRef}
          // Read when the dialog opens with focus here.
          aria-describedby={sporsmalId}
          onKeyDown={stoppHoldtEnter}
          onClick={onFortsett}
        >
          Fortsett gjennomgangen
        </button>
        <button
          type="button"
          className="button button--secondary"
          aria-describedby={sporsmalId}
          onKeyDown={stoppHoldtEnter}
          onClick={(e) => {
            // The second click of a double click on the button behind can land here.
            if (e.detail <= 1) onForkast();
          }}
        >
          Forkast uten å lagre
        </button>
      </div>
    </Modal>
  );
}
