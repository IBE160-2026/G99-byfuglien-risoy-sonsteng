/** How the values of an activity's fields are shown as text, in F3, F5 and F7. */
import { erGyldigDato, formaterDato } from '../../../shared/dato';
import { erKategorikode } from '../../../shared/kategorier';
import { kategorinavn } from './kategorinavn';

/** The date as dd.mm.åååå, or as it is stored when it is not a real date. */
export const visDato = (verdi: string) => (erGyldigDato(verdi) ? formaterDato(verdi) : verdi);

/** «Ø – Øvelser og oppdrag», as in the category list of the form; an unknown code as it is. */
export const visKategori = (kode: string) => (erKategorikode(kode) ? `${kode} – ${kategorinavn(kode)}` : kode);

/** Shown for empty notes, in F3 and F7. */
export const INGEN_MERKNADER = 'Ingen merknader'; // [FORELØPIG]

/** Shown in F7 instead of a title that is missing. */
export const TITTEL_MANGLER = '(tittel mangler)'; // Endelig: UX-beslutning 2026-12-08 (UX-.memlog.md)
