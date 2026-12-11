/** Checks of request bodies and VALIDATION_FAILED with field details (AD-7, AD-17). */
import type { z } from 'zod';
import type { FeltfeilDetaljer } from '../../shared/api';
import { ApiError } from './api-error';

export function erObjekt(verdi: unknown): verdi is Record<string, unknown> {
  return typeof verdi === 'object' && verdi !== null && !Array.isArray(verdi);
}

/** Turns zod's structure errors into field details: unknown fields, missing fields, wrong types. */
export function strukturdetaljer(body: Record<string, unknown>, error: z.ZodError): FeltfeilDetaljer {
  // A Map, since assigning «__proto__» to an object would set its prototype and lose the field.
  const felt = new Map<string, FeltfeilDetaljer['felt'][string]>();
  for (const issue of error.issues) {
    if (issue.code === 'unrecognized_keys') {
      for (const key of issue.keys) {
        felt.set(key, { status: 'ugyldig', arsak: 'ukjent felt som ikke kan lagres' });
      }
      continue;
    }
    const key = issue.path[0];
    if (typeof key !== 'string') continue;
    felt.set(
      key,
      body[key] === undefined
        ? { status: 'manglende', arsak: 'feltet mangler i forespørselen' }
        : { status: 'ugyldig', arsak: 'feltet må være tekst' },
    );
  }
  return { felt: Object.fromEntries(felt) };
}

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
  const navn = felt.map((f) => (Object.hasOwn(FELTNAVN_VISNING, f) ? FELTNAVN_VISNING[f]! : `«${f}»`));
  const liste = navn.length > 1 ? `${navn.slice(0, -1).join(', ')} og ${navn.at(-1)}` : (navn[0] ?? '');
  return `Aktiviteten ble ikke lagret fordi ${navn.length > 1 ? 'disse feltene' : 'dette feltet'} må rettes: ${liste}. Planen er uendret.`;
}

export function valideringsfeil(details: FeltfeilDetaljer): ApiError {
  return new ApiError(400, 'VALIDATION_FAILED', valideringsmelding(Object.keys(details.felt)), details);
}
