/** The texts of the day overview (UX-DR21). Pure formatting. */
import type { Aktivitet } from '../../../shared/api';
import { formaterDato, manedFor } from '../../../shared/dato';
import { kategorinavn } from '../felles/kategorinavn';
import { manedsnavn } from '../felles/manednavn';
import { ukedagsnavn } from '../felles/ukedagnavn';

/** «Onsdag 18. mars 2026 – 5 aktiviteter». */
export function dagsoversiktOverskrift(dato: string, antall: number): string {
  const { ar, maned } = manedFor(dato);
  const ukedagen = ukedagsnavn(dato);
  const dag = `${ukedagen.charAt(0).toUpperCase()}${ukedagen.slice(1)} ${Number(dato.slice(-2))}. ${manedsnavn(maned)} ${ar}`;
  return `${dag} – ${antall} ${antall === 1 ? 'aktivitet' : 'aktiviteter'}`;
}

/** «18.03.2026», or «18.03.2026 – 19.03.2026» with spaces around the dash, unlike formaterPeriode. */
function radperiode({ startdato, sluttdato }: Aktivitet): string {
  return startdato === sluttdato ? formaterDato(startdato) : `${formaterDato(startdato)} – ${formaterDato(sluttdato)}`;
}

/** The second line of a row: «18.03.2026 – 19.03.2026 · [U]». */
export function radDetaljer(aktivitet: Aktivitet): string {
  return `${radperiode(aktivitet)} · [${aktivitet.kategori}]`;
}

/** The accessible name of a row, with the full category name. The wording is [FORELØPIG]. */
export function radNavn(aktivitet: Aktivitet): string {
  const { tittel, kategori } = aktivitet;
  // The two visible lines come first, so the name contains the visible text.
  return [tittel, radDetaljer(aktivitet), kategorinavn(kategori)].join(', ');
}
