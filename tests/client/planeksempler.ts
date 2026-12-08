/** Fictive activities and fake /api answers for the client tests (AD-18). */
import type { Aktivitet } from '../../shared/api';

let nummer = 0;

export function aktivitet(startdato: string, sluttdato: string = startdato): Aktivitet {
  nummer += 1;
  return {
    id: `00000000-0000-4000-8000-${String(nummer).padStart(12, '0')}`,
    tittel: `Fiktiv aktivitet ${nummer}`,
    ansvarsomrade: 'Fiktivt lag',
    startdato,
    sluttdato,
    kategori: 'U',
    merknader: '',
  };
}

/** The four activities in the acceptance criteria of Story 1.3 (epics.md). */
export const EKSEMPLER: Aktivitet[] = [
  aktivitet('2026-09-29', '2026-10-02'),
  aktivitet('2026-12-30', '2027-01-02'),
  aktivitet('2026-03-15'),
  aktivitet('2025-11-15', '2027-02-15'),
];

export function jsonSvar(status: number, kropp: unknown): Response {
  return new Response(JSON.stringify(kropp), { status, headers: { 'Content-Type': 'application/json' } });
}

export function planSvar(aktiviteter: Aktivitet[]): Response {
  return jsonSvar(200, { aktiviteter });
}

/** A promise the test settles itself, for answers that arrive when the test says so. */
export function utsatt<T>() {
  let los!: (verdi: T) => void;
  let avvis!: (grunn: unknown) => void;
  const lofte = new Promise<T>((resolve, reject) => {
    los = resolve;
    avvis = reject;
  });
  return { lofte, los, avvis };
}
