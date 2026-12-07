/**
 * F3 «Aktivitetsdetaljer» (UX-DR23): the stored fields of one activity
 * (AD-4), read only and as plain text, with «Rediger», «Slett» and «Lukk». A
 * value in the plan file that the app does not know, a category code or a date,
 * is shown as it is stored.
 */
import type { Ref } from 'react';
import type { Aktivitet } from '../../../shared/api';
import { erGyldigDato, formaterDato } from '../../../shared/dato';
import { erKategorikode } from '../../../shared/kategorier';
import { kategorinavn } from '../felles/kategorinavn';
import { stoppHoldtEnter } from '../felles/stoppHoldtEnter';
import './Aktivitetsdetaljer.css';

const INGEN_MERKNADER = 'Ingen merknader'; // [FORELØPIG]

/** The date as dd.mm.åååå, or as it is stored when it is not a real date. */
export const visDato = (verdi: string) => (erGyldigDato(verdi) ? formaterDato(verdi) : verdi);

/** «Ø – Øvelser og oppdrag», as in the category list of the form. */
const kategori = (kode: string) => (erKategorikode(kode) ? `${kode} – ${kategorinavn(kode)}` : kode);

export interface AktivitetsdetaljerEgenskaper {
  aktivitet: Aktivitet;
  /** The «Rediger» button; focus comes back to it from the form. */
  redigerRef?: Ref<HTMLButtonElement>;
  onRediger: () => void;
  /** The «Slett» button; focus comes back to it from the confirmation. */
  slettRef?: Ref<HTMLButtonElement>;
  onSlett: () => void;
  onLukk: () => void;
}

export function Aktivitetsdetaljer({ aktivitet, redigerRef, onRediger, slettRef, onSlett, onLukk }: AktivitetsdetaljerEgenskaper) {
  const { tittel, startdato, sluttdato, ansvarsomrade, merknader } = aktivitet;
  const felter: [string, string][] = [
    ['Tittel', tittel],
    ['Startdato', visDato(startdato)],
    ['Sluttdato', visDato(sluttdato)],
    ['Kategori', kategori(aktivitet.kategori)],
    ['Ansvarsområde', ansvarsomrade],
  ];
  return (
    <div className="aktivitetsdetaljer">
      <dl className="aktivitetsdetaljer__felter tabular-nums">
        {felter.map(([navn, verdi]) => (
          <div key={navn}>
            <dt className="aktivitetsdetaljer__navn">{navn}</dt>
            <dd className="aktivitetsdetaljer__verdi">{verdi}</dd>
          </div>
        ))}
        <div>
          <dt className="aktivitetsdetaljer__navn">Merknader</dt>
          <dd className="aktivitetsdetaljer__verdi aktivitetsdetaljer__merknader">{merknader.trim() ? merknader : INGEN_MERKNADER}</dd>
        </div>
      </dl>
      <div className="aktivitetsdetaljer__handlinger">
        <button
          type="button"
          className="button button--secondary"
          ref={redigerRef}
          // Focus comes back here from the form; a held Enter must not open it again.
          onKeyDown={stoppHoldtEnter}
          onClick={onRediger}
        >
          Rediger
        </button>
        <button
          type="button"
          className="button button--secondary aktivitetsdetaljer__slett"
          ref={slettRef}
          // Focus comes back here from the confirmation; a held Enter must not open it again.
          onKeyDown={stoppHoldtEnter}
          onClick={onSlett}
        >
          Slett
        </button>
        <button type="button" className="button button--secondary" onClick={onLukk}>
          Lukk
        </button>
      </div>
    </div>
  );
}
