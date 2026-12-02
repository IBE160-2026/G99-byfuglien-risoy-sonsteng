/**
 * Temporary until Story 1.3 provides «berører år» in shared/dato.ts; replaced
 * in part B of Story 1.5.
 */

/** True if some day of the period (valid ÅÅÅÅ-MM-DD dates) is in the year. */
export function bererAr(startdato: string, sluttdato: string, ar: number): boolean {
  return Number(startdato.slice(0, 4)) <= ar && ar <= Number(sluttdato.slice(0, 4));
}
