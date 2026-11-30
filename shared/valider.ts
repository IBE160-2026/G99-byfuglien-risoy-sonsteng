/**
 * The only source of the field statuses «manglende» and «ugyldig» (AD-7).
 * The client uses it for immediate feedback; the server calls it on every write.
 */
import { erGyldigDato, sammenlignDato } from './dato';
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
 * Status for one field that must be fixed. `arsak` is Norwegian text that the
 * client shows after «! Må rettes: Ugyldig – » or «! Må rettes: Manglende – ».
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

/** Empty, or only whitespace (spaces, tabs, line breaks). */
function erTom(verdi: string): boolean {
  return verdi.trim() === '';
}

function validerDato(verdi: string, feltnavn: string): Feltfeil | undefined {
  if (erTom(verdi)) return { status: 'manglende', arsak: `${feltnavn} er ikke fylt ut` };
  if (!erGyldigDato(verdi)) return { status: 'ugyldig', arsak: `${feltnavn} er ikke en gyldig dato` };
  return undefined;
}

function formaterAntall(antall: number): string {
  // Norwegian thousands separator: non-breaking space, as in «5\u00a0000» (U+00A0).
  return String(antall).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
}

export function valider(felter: AktivitetFelter): Valideringsresultat {
  const feltstatus: Feltstatuser = {};

  if (erTom(felter.tittel)) feltstatus.tittel = { status: 'manglende', arsak: 'tittel er ikke fylt ut' };
  if (erTom(felter.ansvarsomrade)) {
    feltstatus.ansvarsomrade = { status: 'manglende', arsak: 'ansvarsområde er ikke fylt ut' };
  }

  const start = validerDato(felter.startdato, 'startdato');
  if (start) feltstatus.startdato = start;
  const slutt = validerDato(felter.sluttdato, 'sluttdato');
  if (slutt) feltstatus.sluttdato = slutt;
  if (!start && !slutt && sammenlignDato(felter.sluttdato, felter.startdato) < 0) {
    feltstatus.sluttdato = { status: 'ugyldig', arsak: 'sluttdato er før startdato' };
  }

  if (!erKategorikode(felter.kategori)) {
    feltstatus.kategori = { status: 'manglende', arsak: 'velg en kategori fra listen' };
  }

  const forMange = tellTegn(felter.merknader) - MAX_NOTE_CHARS;
  if (forMange > 0) {
    feltstatus.merknader = {
      status: 'ugyldig',
      arsak: `${formaterAntall(forMange)} tegn for mye. Kort ned teksten eller fjern merknaden. Teksten forkortes ikke automatisk.`,
    };
  }

  return { gyldig: Object.keys(feltstatus).length === 0, feltstatus };
}
