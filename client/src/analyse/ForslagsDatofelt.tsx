/**
 * The F4 date field for a suggestion (Story 3.5, #50): in with ÅÅÅÅ-MM-DD or
 * null and the text that is not yet a valid date, out the same way. The text
 * is read with tolkVisningsdato, the same rule valider() uses with the display
 * format; anything that is not a valid date gives null and keeps the text.
 */
import type { Ref } from 'react';
import { formaterDato, tolkVisningsdato } from '../../../shared/dato';
import type { Feltfeil } from '../../../shared/valider';
import { Datofelt } from '../aktivitet/felter/Datofelt';

export interface ForslagsDatofeltEgenskaper {
  etikett: string;
  feltnavn: string;
  idag: string;
  /** ÅÅÅÅ-MM-DD or null. */
  verdi: string | null;
  /** Text that is not a valid date; shown in place of the value. */
  datotekst?: string;
  onEndre: (verdi: string | null, tekst: string) => void;
  onForlat?: (neste: Element | null) => void;
  feil?: Feltfeil;
  kontroll?: string;
  ref?: Ref<HTMLInputElement>;
}

export function ForslagsDatofelt({ verdi, datotekst, onEndre, ...resten }: ForslagsDatofeltEgenskaper) {
  const tekst = datotekst ?? (verdi ? formaterDato(verdi) : '');
  return <Datofelt {...resten} verdi={tekst} onEndre={(ny) => onEndre(tolkVisningsdato(ny) ?? null, ny)} />;
}
