/** VALIDATION_FAILED for one activity, with field details (AD-7, AD-17). */
import type { FeltfeilDetaljer } from '../../shared/api';
import { ApiError } from './api-error';

const FELTNAVN_VISNING: Record<string, string> = {
  tittel: 'tittel',
  ansvarsomrade: 'ansvarsområde',
  startdato: 'startdato',
  sluttdato: 'sluttdato',
  kategori: 'kategori',
  merknader: 'merknader',
};

/** Norwegian message that names the fields that must be fixed. */
export function valideringsmelding(felt: readonly string[]): string {
  const navn = felt.map((f) => FELTNAVN_VISNING[f] ?? `«${f}»`);
  const liste = navn.length > 1 ? `${navn.slice(0, -1).join(', ')} og ${navn.at(-1)}` : (navn[0] ?? '');
  return `Aktiviteten ble ikke lagret fordi ${navn.length > 1 ? 'disse feltene' : 'dette feltet'} må rettes: ${liste}. Planen er uendret.`;
}

export function valideringsfeil(details: FeltfeilDetaljer): ApiError {
  return new ApiError(400, 'VALIDATION_FAILED', valideringsmelding(Object.keys(details.felt)), details);
}
