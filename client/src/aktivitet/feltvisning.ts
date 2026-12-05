/**
 * Which field messages the activity form shows (Story 1.6), as pure functions.
 * The rules themselves are in shared/: valider() says what must be fixed; this
 * module only decides when it is shown.
 */
import { MAX_NOTE_CHARS } from '../../../shared/grenser';
import { rensTekst, tellTegn } from '../../../shared/tekst';
import { FELTNAVN, formaterAntall, valider, type AktivitetFelter, type Feltfeil, type Feltnavn, type Feltstatuser } from '../../../shared/valider';

/** The fields in the order they have in the form, with the name used in the error summary. */
export const SKJEMAREKKEFOLGE: readonly { navn: Feltnavn; etikett: string }[] = [
  { navn: 'tittel', etikett: 'Tittel' },
  { navn: 'startdato', etikett: 'Startdato' },
  { navn: 'sluttdato', etikett: 'Sluttdato' },
  { navn: 'kategori', etikett: 'Kategori' },
  { navn: 'ansvarsomrade', etikett: 'Ansvarsområde' },
  { navn: 'merknader', etikett: 'Merknader' },
];

/** Field errors from the server, each with the values it was given for. */
type Serverfeil = Partial<Record<Feltnavn, { feil: Feltfeil; felter: AktivitetFelter }>>;

export interface Feltvisning {
  /** Fields that have been left; after «Lagre» all of them. Only these have messages from valider(). */
  besokt: readonly Feltnavn[];
  server: Serverfeil;
  /** The messages shown now. */
  meldinger: Feltstatuser;
  /** Whether the error summary is shown. */
  oppsummering: boolean;
}

export const TOM_VISNING: Feltvisning = { besokt: [], server: {}, meldinger: {}, oppsummering: false };

/** A server error stands until a value it concerns is changed; the end date also concerns the start date. */
function fortsattGjeldende(server: Serverfeil, felter: AktivitetFelter): Serverfeil {
  const igjen: Serverfeil = {};
  for (const navn of FELTNAVN) {
    const feil = server[navn];
    const gjelder: Feltnavn[] = navn === 'sluttdato' ? ['startdato', 'sluttdato'] : [navn];
    if (feil && gjelder.every((f) => feil.felter[f] === felter[f])) igjen[navn] = feil;
  }
  return igjen;
}

/** The messages of the visited fields, evaluated anew. A summary that is closed stays closed. */
function vurder(oppsummering: boolean, besokt: readonly Feltnavn[], server: Serverfeil, felter: AktivitetFelter): Feltvisning {
  const gjeldende = fortsattGjeldende(server, felter);
  const { feltstatus } = valider(felter, { datoformat: 'visning' });
  const meldinger: Feltstatuser = {};
  for (const navn of besokt) {
    const feil = feltstatus[navn] ?? gjeldende[navn]?.feil;
    if (feil) meldinger[navn] = feil;
  }
  return { besokt, server: gjeldende, meldinger, oppsummering: oppsummering && Object.keys(meldinger).length > 0 };
}

/** A field is left. */
export function vedForlatt(visning: Feltvisning, navn: Feltnavn, felter: AktivitetFelter): Feltvisning {
  const besokt = visning.besokt.includes(navn) ? visning.besokt : [...visning.besokt, navn];
  return vurder(visning.oppsummering, besokt, visning.server, felter);
}

/** «Lagre»: every field is evaluated, and the summary is shown if any must be fixed. */
export function vedLagre(visning: Feltvisning, felter: AktivitetFelter): Feltvisning {
  return vurder(true, FELTNAVN, visning.server, felter);
}

/** The server answered with field errors for the submitted values. */
export function medServerfeil(feil: Feltstatuser, felter: AktivitetFelter): Feltvisning {
  const server: Serverfeil = {};
  for (const navn of FELTNAVN) {
    const forFeltet = feil[navn];
    if (forFeltet) server[navn] = { feil: forFeltet, felter };
  }
  return vurder(true, FELTNAVN, server, felter);
}

/** The fields that have a message, in the order of the form. */
export function feilliste(meldinger: Feltstatuser) {
  return SKJEMAREKKEFOLGE.filter(({ navn }) => meldinger[navn] !== undefined);
}

export function forsteFeil(meldinger: Feltstatuser): Feltnavn | undefined {
  return feilliste(meldinger)[0]?.navn;
}

export function oppsummeringstittel(antall: number): string {
  return `! ${antall} felt må rettes før lagring:`;
}

/** The text of the counter under the notes. «N tegn · maks …» for 1–5 000 is [FORELØPIG]. */
export function tellertekst(merknader: string): string {
  const antall = tellTegn(merknader);
  const over = antall - MAX_NOTE_CHARS;
  const status = over > 0 ? `${formaterAntall(over)} tegn over grensen` : `${formaterAntall(antall)} tegn`;
  return `${status} · maks ${formaterAntall(MAX_NOTE_CHARS)} tegn`;
}

/** True when a field differs from the value it had when the form opened. */
export function erEndret(felter: AktivitetFelter, start: AktivitetFelter): boolean {
  return FELTNAVN.some((navn) => rensTekst(felter[navn]) !== rensTekst(start[navn]));
}
