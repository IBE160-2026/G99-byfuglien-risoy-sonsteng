/**
 * F7, the active suggestion (Story 3.4): all six fields, read only and as plain
 * text (AD-13). A field that must be fixed has a solid frame and «! Må rettes:»
 * with the reason from valider(); an uncertain field a dashed frame and
 * «? Kontroller:». Editing comes with 3.5.
 */
import { useId } from 'react';
import type { Aktivitetsforslag, Forslagsfelt } from '../../../shared/api';
import type { Feltnavn } from '../../../shared/valider';
import { Feltmelding } from '../aktivitet/felter/Feltmelding';
import { INGEN_MERKNADER, TITTEL_MANGLER, visDato, visKategori } from '../felles/feltverdi';
import { feltarsak } from './gjennomgangsberegning';
import '../aktivitet/felter/felter.css';

const FELTER: readonly [Feltnavn, string][] = [
  ['tittel', 'Tittel'],
  ['startdato', 'Startdato'],
  ['sluttdato', 'Sluttdato'],
  ['kategori', 'Kategori'],
  ['ansvarsomrade', 'Ansvarsområde'],
  ['merknader', 'Merknader'],
];

const KONTROLLER = '? Kontroller: Usikker – sammenlign med kildeutdraget';

/** The value as text. A date that is not a real date is shown as it is, with the field status. */
function visVerdi(navn: Feltnavn, { verdi, status }: Forslagsfelt): string {
  switch (navn) {
    case 'tittel':
      return verdi === '' ? TITTEL_MANGLER : verdi;
    case 'startdato':
    case 'sluttdato':
      return visDato(verdi);
    case 'kategori':
      return visKategori(verdi);
    case 'merknader':
      return verdi === '' && status === 'ok' ? INGEN_MERKNADER : verdi;
    default:
      return verdi;
  }
}

export interface AktivtForslagEgenskaper {
  forslag: Aktivitetsforslag;
  /** Position in the list + 1, not the id. */
  nummer: number;
  antall: number;
}

export function AktivtForslag({ forslag, nummer, antall }: AktivtForslagEgenskaper) {
  const id = useId();
  return (
    <section className="gjennomgang__sone aktivt-forslag" aria-labelledby={`${id}-overskrift`}>
      <div className="gjennomgang__sonehode">
        <h2 className="section-title" id={`${id}-overskrift`}>{`Aktivt forslag ${nummer} av ${antall}`}</h2>
      </div>
      <dl className="aktivt-forslag__felter tabular-nums">
        {FELTER.map(([navn, etikett]) => {
          const felt = forslag[navn];
          const feil = feltarsak(forslag, navn);
          const usikker = felt.status === 'usikker';
          const ramme = feil ? ' aktivt-forslag__ramme--blokkerende' : usikker ? ' aktivt-forslag__ramme--usikker' : '';
          return (
            <div key={navn}>
              <dt className="aktivt-forslag__navn">{etikett}</dt>
              <dd className="aktivt-forslag__felt">
                <div className={`aktivt-forslag__ramme${ramme}`}>
                  <div className={navn === 'merknader' ? 'aktivt-forslag__verdi aktivt-forslag__verdi--merknader' : 'aktivt-forslag__verdi'}>
                    {visVerdi(navn, felt)}
                  </div>
                  {feil && <Feltmelding id={`${id}-${navn}-melding`} feil={feil} />}
                  {usikker && <p className="aktivt-forslag__kontroll">{KONTROLLER}</p>}
                </div>
              </dd>
            </div>
          );
        })}
      </dl>
    </section>
  );
}
