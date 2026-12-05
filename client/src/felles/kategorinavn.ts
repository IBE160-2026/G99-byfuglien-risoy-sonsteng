/** Category names for text in the user interface. */
import { KATEGORIER } from '../../../shared/kategorier';

/** The full name of a category code. A stored code that is not in the list is given as it is. */
export function kategorinavn(kode: string): string {
  return KATEGORIER.find((k) => k.kode === kode)?.navn ?? kode;
}
