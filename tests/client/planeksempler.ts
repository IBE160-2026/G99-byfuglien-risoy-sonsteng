/** Fictive activities and fake /api answers for the client tests (AD-18). */
import type { Aktivitet } from '../../shared/api';
import type { Kategorikode } from '../../shared/kategorier';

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

/** So many activities of each category, all on the same dates. */
export function fordelt(
  antall: Partial<Record<Kategorikode, number>>,
  startdato = '2026-03-15',
  sluttdato: string = startdato,
): Aktivitet[] {
  return (Object.entries(antall) as [Kategorikode, number][]).flatMap(([kategori, n]) =>
    Array.from({ length: n }, () => ({ ...aktivitet(startdato, sluttdato), kategori })),
  );
}

/** The rows of the I/O matrix for Story 1.4, all about March 2026. */
export const MATRISE = [
  {
    navn: 'mange kategorier',
    aktiviteter: () => fordelt({ U: 4, M: 4, Ø: 3, F: 3, P: 2, L: 2, E: 2 }),
    antall: 20,
    merker: ['U 4', 'M 4'],
    ovrige: 12,
    rest: ['+12 øvrige', 'aktiviteter'],
    tilgjengelig: 'Mars 2026, 20 aktiviteter: U 4, M 4, Ø 3, F 3, P 2, L 2, E 2',
  },
  {
    navn: 'likt antall',
    aktiviteter: () => fordelt({ U: 3, Ø: 3 }),
    antall: 6,
    merker: ['Ø 3', 'U 3'],
    ovrige: 0,
    rest: [],
    tilgjengelig: 'Mars 2026, 6 aktiviteter: Ø 3, U 3',
  },
  {
    navn: 'én kategori',
    aktiviteter: () => fordelt({ Ø: 5 }),
    antall: 5,
    merker: ['Ø 5'],
    ovrige: 0,
    rest: [],
    tilgjengelig: 'Mars 2026, 5 aktiviteter: Ø 5',
  },
  {
    navn: 'én i resten',
    aktiviteter: () => fordelt({ Ø: 3, U: 2, S: 1 }),
    antall: 6,
    merker: ['Ø 3', 'U 2'],
    ovrige: 1,
    rest: ['+1 øvrig', 'aktivitet'],
    tilgjengelig: 'Mars 2026, 6 aktiviteter: Ø 3, U 2, S 1',
  },
  {
    navn: 'én aktivitet',
    aktiviteter: () => fordelt({ U: 1 }),
    antall: 1,
    merker: ['U 1'],
    ovrige: 0,
    rest: [],
    tilgjengelig: 'Mars 2026, 1 aktivitet: U 1',
  },
  {
    navn: 'ingen',
    aktiviteter: () => [],
    antall: 0,
    merker: [],
    ovrige: 0,
    rest: [],
    tilgjengelig: 'Mars 2026, 0 aktiviteter',
  },
  {
    navn: 'tresifrede tall',
    aktiviteter: () => fordelt({ U: 120, M: 105, Ø: 100 }),
    antall: 325,
    merker: ['U 120', 'M 105'],
    ovrige: 100,
    rest: ['+100 øvrige', 'aktiviteter'],
    tilgjengelig: 'Mars 2026, 325 aktiviteter: U 120, M 105, Ø 100',
  },
] as const;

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
