/**
 * The only source of the field statuses «manglende» and «ugyldig» (AD-7).
 * The client uses it for immediate feedback; the server calls it on every write.
 */
import { erGyldigDato, sammenlignDato, tolkVisningsdato } from './dato';
import { erKategorikode } from './kategorier';
import { MAX_NOTE_CHARS } from './grenser';
import { tellTegn } from './tekst';

/** The editable fields of an activity, as text (for example from the form). */
export interface AktivitetFelter {
  tittel: string;
  ansvarsomrade: string;
  startdato: string;
  sluttdato: string;
  kategori: string;
  merknader: string;
}

export type Feltnavn = keyof AktivitetFelter;

export const FELTNAVN = [
  'tittel',
  'ansvarsomrade',
  'startdato',
  'sluttdato',
  'kategori',
  'merknader',
] as const satisfies readonly Feltnavn[];

/**
 * Status for one field that must be fixed. `arsak` is the whole Norwegian message
 * (Story 3.11, UX-02) that the client shows after «! », such as «Manglende tittel – fyll inn.».
 * It is text only: the status decides what blocks, never the wording.
 */
export interface Feltfeil {
  status: 'manglende' | 'ugyldig';
  arsak: string;
}

export type Feltstatuser = Partial<Record<Feltnavn, Feltfeil>>;

export interface Valideringsresultat {
  gyldig: boolean;
  /** Only fields that must be fixed; empty when the activity is valid. */
  feltstatus: Feltstatuser;
}

const FELTORD: Record<Feltnavn, string> = {
  tittel: 'tittel',
  ansvarsomrade: 'ansvarsområde',
  startdato: 'startdato',
  sluttdato: 'sluttdato',
  kategori: 'kategori',
  merknader: 'merknad',
};

const erDato = (felt: Feltnavn) => felt === 'startdato' || felt === 'sluttdato';

/**
 * The message for a field that must be fixed when no reason is known, such as a status from the analysis
 * (F7, Story 3.11 UX-02): «Manglende tittel – fyll inn.», «Ugyldig startdato – angi en gyldig dato (dd.mm.åååå).».
 */
export function arsakUtenGrunn(felt: Feltnavn, status: Feltfeil['status']): string {
  if (felt === 'kategori') return 'Manglende kategori – velg kategori.';
  if (status === 'manglende') return `Manglende ${FELTORD[felt]} – ${erDato(felt) ? 'fyll inn dato.' : 'fyll inn.'}`;
  if (erDato(felt)) return `Ugyldig ${FELTORD[felt]} – angi en gyldig dato (dd.mm.åååå).`;
  return `Ugyldig ${FELTORD[felt]} – rett feltet.`;
}

/** The message for an uncertain field (Story 3.11, UX-02), shown after «? ». */
export function usikkerTekst(felt: Feltnavn): string {
  if (felt === 'kategori') return 'Usikker kategori – kontroller forslaget.';
  if (erDato(felt)) return 'Usikker dato – kontroller mot kilden.';
  if (felt === 'ansvarsomrade') return 'Usikkert ansvarsområde – kontroller mot kilden.';
  return `Usikker ${FELTORD[felt]} – kontroller mot kilden.`;
}

/** Empty, or only whitespace (spaces, tabs, line breaks). */
function erTom(verdi: string): boolean {
  return verdi.trim() === '';
}

export interface Valideringsvalg {
  /**
   * How the date fields are written: 'iso' (default, ÅÅÅÅ-MM-DD, always used by
   * the server) or 'visning' (dd.mm.åååå as typed in the form).
   */
  datoformat?: 'iso' | 'visning';
}

/** The date as ÅÅÅÅ-MM-DD, or the status of a field that must be fixed. */
function validerDato(
  verdi: string,
  feltnavn: 'startdato' | 'sluttdato',
  datoformat: NonNullable<Valideringsvalg['datoformat']>,
): { dato: string } | { feil: Feltfeil } {
  if (erTom(verdi)) return { feil: { status: 'manglende', arsak: arsakUtenGrunn(feltnavn, 'manglende') } };
  if (datoformat === 'visning') {
    const dato = tolkVisningsdato(verdi);
    if (dato !== undefined) return { dato };
    return { feil: { status: 'ugyldig', arsak: arsakUtenGrunn(feltnavn, 'ugyldig') } };
  }
  if (!erGyldigDato(verdi)) return { feil: { status: 'ugyldig', arsak: `Ugyldig ${feltnavn} – angi en gyldig dato.` } };
  return { dato: verdi };
}

/** A whole number as written in Norwegian text, also by the counter in the form. */
export function formaterAntall(antall: number): string {
  // Norwegian thousands separator: non-breaking space, as in «5\u00a0000» (U+00A0).
  return String(antall).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
}

/** The status of a required text field that is empty or only whitespace. */
function manglendeTekst(verdi: string, feltnavn: 'tittel' | 'ansvarsomrade'): Feltfeil | undefined {
  if (!erTom(verdi)) return undefined;
  const arsak =
    verdi === '' ? arsakUtenGrunn(feltnavn, 'manglende') : `Manglende ${FELTORD[feltnavn]} – fyll inn tekst, ikke bare mellomrom.`;
  return { status: 'manglende', arsak };
}

export function valider(felter: AktivitetFelter, { datoformat = 'iso' }: Valideringsvalg = {}): Valideringsresultat {
  const feltstatus: Feltstatuser = {};

  const tittel = manglendeTekst(felter.tittel, 'tittel');
  if (tittel) feltstatus.tittel = tittel;
  const ansvarsomrade = manglendeTekst(felter.ansvarsomrade, 'ansvarsomrade');
  if (ansvarsomrade) feltstatus.ansvarsomrade = ansvarsomrade;

  const start = validerDato(felter.startdato, 'startdato', datoformat);
  if ('feil' in start) feltstatus.startdato = start.feil;
  const slutt = validerDato(felter.sluttdato, 'sluttdato', datoformat);
  if ('feil' in slutt) feltstatus.sluttdato = slutt.feil;
  if ('dato' in start && 'dato' in slutt && sammenlignDato(slutt.dato, start.dato) < 0) {
    feltstatus.sluttdato = { status: 'ugyldig', arsak: 'Sluttdato kan ikke være før startdato.' };
  }

  if (!erKategorikode(felter.kategori)) {
    feltstatus.kategori = { status: 'manglende', arsak: arsakUtenGrunn('kategori', 'manglende') };
  }

  const forMange = tellTegn(felter.merknader) - MAX_NOTE_CHARS;
  if (forMange > 0) {
    feltstatus.merknader = {
      status: 'ugyldig',
      arsak: `Merknaden er ${formaterAntall(forMange)} tegn for lang – kort ned eller fjern den. Den forkortes ikke automatisk.`,
    };
  }

  return { gyldig: Object.keys(feltstatus).length === 0, feltstatus };
}
