/**
 * F4 for a stored activity (Story 2.5): the activity form with the stored
 * values, saving with PUT /api/activities/:id. It is content of the activity
 * modal (AktivitetModal.tsx).
 */
import type { Ref, RefObject } from 'react';
import type { Aktivitet, AktivitetInput } from '../../../shared/api';
import { erGyldigDato, formaterDato, type Maned } from '../../../shared/dato';
import type { AktivitetFelter } from '../../../shared/valider';
import { avklarRedigering } from '../lagring/lagringsutfall';
import type { StartHenting } from '../plan/hentOgGiVidere';
import { AktivitetSkjema, type Skjemahandtak, type Skjemaramme } from './AktivitetSkjema';

/* [FORELØPIG] */
const TEKSTER = {
  ikkeFunnet:
    'Endringene finnes ikke i planen nå. Kontroller aktiviteten før du lagrer på nytt: et kall uten svar kan bli lagret senere.',
  uavklart: 'Det kan ikke avgjøres om endringene ble lagret. Kontroller aktiviteten i planen før du eventuelt lagrer på nytt.',
  uavklartBorte: 'Det kan ikke avgjøres om endringene ble lagret.',
};

/**
 * A stored value that is not a real date as ÅÅÅÅ-MM-DD is shown as it is stored.
 * «Lagre» then judges it as typed text: it gives a field error, unless it is a
 * real date as dd.mm.åååå.
 */
const visningsdato = (verdi: string) => (erGyldigDato(verdi) ? formaterDato(verdi) : verdi);

function somFelter({ tittel, ansvarsomrade, startdato, sluttdato, kategori, merknader }: Aktivitet): AktivitetFelter {
  return { tittel, ansvarsomrade, startdato: visningsdato(startdato), sluttdato: visningsdato(sluttdato), kategori, merknader };
}

/** What the activity modal needs to render the form. */
export interface Redigeringsgrunnlag {
  /** Today as ÅÅÅÅ-MM-DD. */
  idag: string;
  /** The month shown behind the modal; the date pickers open on it. */
  startmaned?: Maned;
  /** The plan the client has. */
  aktiviteter: Aktivitet[];
  /** The whole plan after a change. */
  onPlanEndret: (aktiviteter: Aktivitet[]) => void;
  /** See plan/hentOgGiVidere.ts. The returned function may be called after the form is closed. */
  startHenting: StartHenting;
}

interface RedigerAktivitetEgenskaper extends Redigeringsgrunnlag {
  ref: Ref<Skjemahandtak>;
  onRamme: (ramme: Skjemaramme) => void;
  /** The activity being edited; the form keeps the values it opened with. */
  aktivitet: Aktivitet;
  tittelRef: RefObject<HTMLInputElement | null>;
  /** The changes are saved. */
  onLagret: () => void;
  /** Closed without a confirmed save. */
  onLukk: () => void;
}

export function RedigerAktivitet({ aktivitet, aktiviteter, onPlanEndret, onLagret, ...resten }: RedigerAktivitetEgenskaper) {
  const { id } = aktivitet;
  const borte = !aktiviteter.some((a) => a.id === id);

  /** The server confirmed the save with the activity, so nothing is fetched. */
  function fullfor(lagret: Aktivitet) {
    const finnes = aktiviteter.some((a) => a.id === lagret.id);
    onPlanEndret(finnes ? aktiviteter.map((a) => (a.id === lagret.id ? lagret : a)) : [...aktiviteter, lagret]);
    onLagret();
  }

  return (
    <AktivitetSkjema
      {...resten}
      startverdier={somFelter(aktivitet)}
      aktiviteter={aktiviteter}
      kall={{ url: `/api/activities/${encodeURIComponent(id)}`, metode: 'PUT', forventetStatus: 200 }}
      avklar={(forrige, etter, innsendt: AktivitetInput) => avklarRedigering(forrige, etter, id, innsendt)}
      tekster={borte ? { ...TEKSTER, uavklart: TEKSTER.uavklartBorte } : TEKSTER}
      borte={borte}
      onFinnesIkke={() => onPlanEndret(aktiviteter.filter((a) => a.id !== id))}
      servermeldingVed={['STORE_CORRUPT']}
      onBekreftet={fullfor}
      onFunnetLagret={onLagret}
    />
  );
}
