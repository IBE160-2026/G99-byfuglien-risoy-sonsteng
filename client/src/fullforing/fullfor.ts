/** The commit call and the texts about its outcome (Story 3.7b). One call, never repeated. */
import { CommitFeilDetaljer, CommitResponse, type AktivitetInput } from '../../../shared/api';
import { utforSkriving, type BekreftetFeil, type Skriveutfall } from '../lagring/lagringsutfall';
import { formaterAr, type GjennomgangForslag } from './regler';

/** Wording [FORELØPIG] unless marked as approved in the story. */
export const MELDING_BEKREFTET_FEIL = 'Lagringen mislyktes. Ingen aktiviteter er lagret. Valgene dine er beholdt. Prøv igjen.';
/** After an earlier attempt with unknown outcome nothing can be claimed about what is saved. Approved for the form in 1.5. */
export const MELDING_BEKREFTET_ETTER_UKJENT =
  'Det siste lagringsforsøket mislyktes. Et tidligere forsøk kan likevel være lagret. Kontroller planen før du prøver igjen.';
/** Godkjent av Sebastian 14.12 (#64). No new call is sent, but an earlier one may have saved. */
export const MELDING_AVSLUTTET_ETTER_UKJENT = 'Et tidligere forsøk kan likevel være lagret. Kontroller planen.';
export const MELDING_USIKKER = 'Fikk ikke svar fra appen. Aktivitetene kan være lagret. Kontroller planen før du prøver igjen.';
export const MELDING_IKKE_FUNNET =
  'Aktivitetene finnes ikke i planen nå. Du kan prøve å fullføre og lagre på nytt.';
export const MELDING_UAVKLART =
  'Planen er ikke som før kallet, og det er uklart om aktivitetene ble lagret. Kontroller årshjulet selv før du prøver igjen. Gjennomgangen er fortsatt aktiv.';
/** Godkjent av Sebastian 14.12 (#64). «uavklart» that no plan comparison can settle any more; the plan may well be as it was. */
export const MELDING_FORTSATT_UAVKLART =
  'Det er fortsatt uklart om aktivitetene ble lagret. Kontroller årshjulet selv før du prøver igjen. Gjennomgangen er fortsatt aktiv.';
/** Godkjent av Sebastian 14.12 (#64). What was sent is in the plan, but the choices have been changed since. */
export const MELDING_SENDT_FINNES =
  'Det du sendte sist, finnes i planen. Valgene er endret siden, og et nytt forsøk kan lagre aktivitetene en gang til. Kontroller årshjulet selv først. Gjennomgangen er fortsatt aktiv.';
export const MELDING_HENTING_FEILET =
  'Fikk ikke hentet planen. Kontroller at appen kjører, og velg «Hent planen på nytt».';
export const MELDING_INGEN_LAGRET = 'Ingen aktiviteter ble lagret.';

export function lagretMelding(antall: number, ar: readonly number[]): string {
  return antall === 1
    ? `1 aktivitet er lagret. Den gjelder ${formaterAr(ar)}.`
    : `${antall} aktiviteter er lagret. De gjelder ${formaterAr(ar)}.`;
}

export function fullforKall(kropp: { aktiviteter: AktivitetInput[] }) {
  return utforSkriving({
    url: '/api/review/commit',
    metode: 'POST',
    kropp,
    forventetStatus: 200,
    svarskjema: CommitResponse,
  });
}

export type Fullforingsutfall = Skriveutfall<CommitResponse>;

const FELTETIKETT: Record<string, string> = {
  tittel: 'Tittel',
  ansvarsomrade: 'Ansvarsområde',
  startdato: 'Startdato',
  sluttdato: 'Sluttdato',
  kategori: 'Kategori',
  merknader: 'Merknader',
};

/**
 * The text for a confirmed failure. Nothing is saved. VALIDATION_FAILED says which proposals and
 * fields (the server's index points into the list that was sent, i.e. the approved proposals).
 */
export function bekreftetFeiltekst(feil: BekreftetFeil, sendte: readonly GjennomgangForslag[], tidligereUkjent = false): string {
  let tekst = tidligereUkjent ? MELDING_BEKREFTET_ETTER_UKJENT : MELDING_BEKREFTET_FEIL;
  if (feil.code === 'STORE_CORRUPT' && feil.message) tekst += ` ${feil.message}`;
  if (feil.code === 'VALIDATION_FAILED') {
    const detaljer = CommitFeilDetaljer.safeParse(feil.details).data;
    const deler = (detaljer?.aktiviteter ?? []).map(({ indeks, felt }) => {
      const nr = sendte[indeks]?.id;
      const navn = Object.keys(felt).map((n) => FELTETIKETT[n] ?? n);
      return `forslag ${nr ?? indeks + 1}${navn.length ? ` (${navn.join(', ')})` : ''}`;
    });
    if (deler.length) tekst += ` Det gjelder ${deler.join(', ')}.`;
    else if (tidligereUkjent && feil.message) tekst += ` ${feil.message}`;
  }
  return tekst;
}
