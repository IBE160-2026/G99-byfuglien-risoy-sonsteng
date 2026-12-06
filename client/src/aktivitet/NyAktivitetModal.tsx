/**
 * F4 «Ny aktivitet» (Story 1.5 and 1.6): the activity form in a modal of its
 * own, saving with POST /api/activities. The owner holds the plan.
 */
import { useRef } from 'react';
import type { Aktivitet } from '../../../shared/api';
import type { Maned } from '../../../shared/dato';
import type { AktivitetFelter } from '../../../shared/valider';
import { Modal } from '../felles/Modal';
import { avklarOppretting } from '../lagring/lagringsutfall';
import { hentOgGiVidere, type StartHenting } from '../plan/hentOgGiVidere';
import { AktivitetSkjema, useSkjemaramme } from './AktivitetSkjema';

/* Microcopy marked [FORELØPIG] in the story spec awaits approval (Sebastian). */
const TEKSTER = {
  ikkeFunnet:
    'Aktiviteten finnes ikke i planen nå. Kontroller planen før du lagrer på nytt: et kall uten svar kan bli lagret senere.', // [FORELØPIG]
  uavklart: 'Det kan ikke avgjøres om aktiviteten ble lagret. Kontroller årshjulet før du eventuelt lagrer på nytt.', // [FORELØPIG]
};

const TOMME_FELTER: AktivitetFelter = {
  tittel: '',
  ansvarsomrade: '',
  startdato: '',
  sluttdato: '',
  kategori: '',
  merknader: '',
};

interface NyAktivitetModalProps {
  /** Today as ÅÅÅÅ-MM-DD. */
  idag: string;
  /** The month shown when the form is opened from the month view; the date pickers open on it. */
  startmaned?: Maned;
  /** The plan the client has, or null when it has not been fetched. */
  aktiviteter: Aktivitet[] | null;
  /** The whole plan after a change. */
  onPlanEndret: (aktiviteter: Aktivitet[]) => void;
  /** See plan/hentOgGiVidere.ts. The returned function may be called after the modal is closed. */
  startHenting: StartHenting;
  /** The activity is saved; the owner closes the modal and shows the message. */
  onLagret: (aktivitet: Aktivitet) => void;
  /** Closed without a confirmed save. */
  onLukk: () => void;
}

export function NyAktivitetModal({ idag, startmaned, aktiviteter, onPlanEndret, startHenting, onLagret, onLukk }: NyAktivitetModalProps) {
  const ramme = useSkjemaramme();
  const tittelRef = useRef<HTMLInputElement>(null);

  /** The server confirmed the save with the activity. */
  function fullfor(aktivitet: Aktivitet) {
    if (aktiviteter !== null) {
      // A fetch may already have brought the activity; it is still a change.
      onPlanEndret(aktiviteter.some((a) => a.id === aktivitet.id) ? aktiviteter : [...aktiviteter, aktivitet]);
    }
    onLagret(aktivitet);
    // Without a plan to add to, the whole plan is fetched instead.
    if (aktiviteter === null) void hentOgGiVidere(startHenting);
  }

  return (
    <Modal
      tittel={ramme.bekrefter ? 'Forkaste endringene?' : 'Ny aktivitet'}
      onLukk={ramme.lukk}
      escSperret={ramme.lagrer}
      initialFokus={tittelRef}
    >
      <AktivitetSkjema
        ref={ramme.skjema}
        onRamme={ramme.onRamme}
        startverdier={TOMME_FELTER}
        tittelRef={tittelRef}
        idag={idag}
        startmaned={startmaned}
        aktiviteter={aktiviteter}
        startHenting={startHenting}
        kall={{ url: '/api/activities', metode: 'POST', forventetStatus: 201 }}
        avklar={avklarOppretting}
        tekster={TEKSTER}
        servermeldingVed={['STORE_CORRUPT']}
        onBekreftet={fullfor}
        onFunnetLagret={onLagret}
        onLukk={onLukk}
      />
    </Modal>
  );
}
