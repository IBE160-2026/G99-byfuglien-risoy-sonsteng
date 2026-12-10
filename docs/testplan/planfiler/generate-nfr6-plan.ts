/**
 * Generator for den fiktive testmengden til NFR-6 (testplanen avsnitt 3.1).
 * Alt innhold er oppdiktet (C-1).
 *
 * Generatoren bruker verken tilfeldige tall eller klokke, så den gir samme fil
 * hver gang. Kjør fra roten av repoet:
 *
 *   node --import tsx docs/testplan/planfiler/generate-nfr6-plan.ts
 */
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { SCHEMA_VERSION } from '../../../server/adapters/json-store';
import type { Aktivitet } from '../../../shared/api';
import { dagerIManed, leggTilDager, sammenlignDato } from '../../../shared/dato';
import { MAX_NOTE_CHARS } from '../../../shared/grenser';
import { KATEGORIKODER, type Kategorikode } from '../../../shared/kategorier';

export const NFR6_FILE_NAME = 'FIKTIV-nfr6-300-aktiviteter.json';

/** Antall aktiviteter etter året de starter i. */
const ANTALL_PER_AR = { 2025: 75, 2026: 150, 2027: 75 } as const;

/** Mars 2026 som i akseptansescenarioet i Story 1.4 (FR-13): 20 aktiviteter. */
const MARS_2026: readonly (readonly [Kategorikode, number])[] = [
  ['U', 4],
  ['M', 4],
  ['Ø', 3],
  ['F', 3],
  ['P', 2],
  ['L', 2],
  ['E', 2],
];

/** Dagen dagsoversikten belastes med: åtte éndagsaktiviteter og to flerdagsaktiviteter. */
const TRAVEL_DAG = '2026-06-17';

/** Flerdagsaktiviteter over månedsskifte og årsskifte: [startdato, antall dager]. Ingen berører mars 2026. */
const OVER_SKIFTE: readonly (readonly [string, number])[] = [
  ['2025-01-29', 6],
  ['2025-04-28', 5],
  ['2025-09-29', 4],
  ['2026-01-28', 9],
  ['2026-04-27', 8],
  ['2026-05-18', 30],
  ['2026-08-31', 5],
  ['2026-09-29', 4],
  ['2026-10-26', 14],
  ['2026-12-14', 28], // over årsskiftet 2026/2027
  ['2026-12-30', 4], // over årsskiftet 2026/2027
  ['2026-12-31', 2], // over årsskiftet 2026/2027
  ['2027-02-22', 12],
  ['2027-06-28', 7],
  ['2027-11-29', 5],
];

const TITLER: Record<Kategorikode, string> = {
  Ø: 'øvelse',
  U: 'utdanningsøkt',
  S: 'oppstilling',
  M: 'planmøte',
  P: 'velferdstiltak',
  L: 'materiellkontroll',
  E: 'evaluering',
  F: 'frist',
  A: 'aktivitet',
};

const ANSVARSOMRADER = [
  'Fiktivt lag 1',
  'Fiktivt lag 2',
  'Fiktivt lag 3',
  'Fiktiv troppsstab',
  'Fiktiv materiellansvarlig',
] as const;

/** Varighet i dager for de øvrige aktivitetene, i fast rekkefølge. */
const VARIGHETER = [1, 1, 1, 2, 1, 3, 1, 5] as const;

const KORT_MERKNAD = 'FIKTIV merknad: oppdiktet testtekst uten virkelig innhold.';

interface Utkast {
  startdato: string;
  sluttdato: string;
  kategori: Kategorikode;
  /** Satt for de lange merknadene: antall tegn. */
  merknadslengde?: number;
}

function velg<T>(liste: readonly T[], nummer: number): T {
  const verdi = liste[nummer % liste.length];
  if (verdi === undefined) throw new Error('Tom liste eller ugyldig nummer i generatoren.');
  return verdi;
}

function datoI(ar: number, maned: number, dag: number): string {
  return leggTilDager(`${ar}-${String(maned).padStart(2, '0')}-01`, dag - 1);
}

/** En periode som starter i måneden og aldri går ut over den. Frister varer én dag. */
function iManeden(ar: number, maned: number, dag: number, varighet: number, kategori: Kategorikode): Utkast {
  const startdato = datoI(ar, maned, dag);
  const sisteDag = datoI(ar, maned, dagerIManed(ar, maned));
  const onsket = leggTilDager(startdato, kategori === 'F' ? 0 : varighet - 1);
  return { startdato, sluttdato: sammenlignDato(onsket, sisteDag) > 0 ? sisteDag : onsket, kategori };
}

function marsaktiviteter(): Utkast[] {
  const kategorier = MARS_2026.flatMap(([kategori, antall]) => Array.from({ length: antall }, () => kategori));
  return kategorier.map((kategori, nr) => iManeden(2026, 3, 1 + ((nr * 7) % 31), velg(VARIGHETER, nr), kategori));
}

function travelDag(): Utkast[] {
  const enDag = Array.from({ length: 8 }, (_, nr) => ({
    startdato: TRAVEL_DAG,
    sluttdato: TRAVEL_DAG,
    kategori: velg(KATEGORIKODER, nr),
  }));
  return [
    ...enDag,
    { startdato: leggTilDager(TRAVEL_DAG, -2), sluttdato: leggTilDager(TRAVEL_DAG, 2), kategori: velg(KATEGORIKODER, 8) },
    { startdato: TRAVEL_DAG, sluttdato: leggTilDager(TRAVEL_DAG, 1), kategori: velg(KATEGORIKODER, 0) },
  ];
}

function overSkifte(): Utkast[] {
  // Frister varer én dag, så de brukes ikke her.
  const kategorier = KATEGORIKODER.filter((kategori) => kategori !== 'F');
  return OVER_SKIFTE.map(([startdato, dager], nr) => ({
    startdato,
    sluttdato: leggTilDager(startdato, dager - 1),
    kategori: velg(kategorier, nr),
  }));
}

/** Fyller opp hvert år til antallet i ANTALL_PER_AR. Mars 2026 får ingen flere. */
function ovrige(faste: readonly Utkast[]): Utkast[] {
  return Object.entries(ANTALL_PER_AR).flatMap(([arstekst, totalt]) => {
    const ar = Number(arstekst);
    const maneder = Array.from({ length: 12 }, (_, i) => i + 1).filter((maned) => !(ar === 2026 && maned === 3));
    const mangler = totalt - faste.filter((u) => u.startdato.startsWith(arstekst)).length;
    return Array.from({ length: mangler }, (_, nr) => {
      const maned = velg(maneder, nr);
      const dag = 1 + ((nr * 7) % dagerIManed(ar, maned));
      return iManeden(ar, maned, dag, velg(VARIGHETER, nr), velg(KATEGORIKODER, nr));
    });
  });
}

/** En merknad på nøyaktig `lengde` tegn, med avsnitt og æ, ø og å. */
function langMerknad(lengde: number): string {
  let tekst = '';
  for (let avsnitt = 1; Array.from(tekst).length < lengde; avsnitt++) {
    tekst += `FIKTIV merknad, avsnitt ${avsnitt}: Dette er oppdiktet testtekst til måling av NFR-6. Den beskriver ingen ekte aktivitet, person eller sted, og skal bare fylle aktivitetsdetaljene med mye innhold, også med æ, ø og å.\n\n`;
  }
  return Array.from(tekst).slice(0, lengde).join('');
}

/** Gir noen utvalgte aktiviteter en merknad nær grensen (én nøyaktig på den). */
function medLangeMerknader(utkast: readonly Utkast[]): Utkast[] {
  const valg: readonly (readonly [string, number])[] = [
    ['2026-03-01', MAX_NOTE_CHARS],
    [TRAVEL_DAG, MAX_NOTE_CHARS - 1],
    ['2026-12-30', MAX_NOTE_CHARS - 5],
    ['2025-01-29', MAX_NOTE_CHARS - 20],
    ['2026-09-29', MAX_NOTE_CHARS - 50],
    ['2027-06-28', MAX_NOTE_CHARS - 90],
  ];
  const resultat = [...utkast];
  for (const [startdato, merknadslengde] of valg) {
    const nr = resultat.findIndex((u) => u.startdato === startdato && u.merknadslengde === undefined);
    const funnet = resultat[nr];
    if (funnet === undefined) throw new Error(`Ingen aktivitet starter ${startdato}.`);
    resultat[nr] = { ...funnet, merknadslengde };
  }
  return resultat;
}

function lagAktiviteter(): Aktivitet[] {
  const faste = [...marsaktiviteter(), ...travelDag(), ...overSkifte()];
  // Stabil sortering: like datoer beholder rekkefølgen de ble laget i.
  const sortert = [...faste, ...ovrige(faste)].sort(
    (a, b) => sammenlignDato(a.startdato, b.startdato) || sammenlignDato(a.sluttdato, b.sluttdato),
  );
  return medLangeMerknader(sortert).map(({ startdato, sluttdato, kategori, merknadslengde }, nr) => {
    const lopenummer = nr + 1;
    let merknader = lopenummer % 4 === 0 ? KORT_MERKNAD : '';
    if (merknadslengde !== undefined) merknader = langMerknad(merknadslengde);
    return {
      id: `f1000000-0000-4000-8300-${String(lopenummer).padStart(12, '0')}`,
      tittel: `FIKTIV ${TITLER[kategori]} ${String(lopenummer).padStart(3, '0')}`,
      ansvarsomrade: velg(ANSVARSOMRADER, nr),
      startdato,
      sluttdato,
      kategori,
      merknader,
    };
  });
}

/** Innholdet i planfila, i samme format som planlageret skriver. */
export function buildNfr6PlanFile(): string {
  return `${JSON.stringify({ schemaVersion: SCHEMA_VERSION, aktiviteter: lagAktiviteter() }, null, 2)}\n`;
}

// Skriver fila bare når generatoren kjøres direkte, ikke når testen importerer den.
if (process.argv[1] !== undefined && path.resolve(process.argv[1]) === import.meta.filename) {
  const filsti = path.join(import.meta.dirname, NFR6_FILE_NAME);
  await writeFile(filsti, buildNfr6PlanFile(), 'utf8');
  console.log(`Skrev ${filsti}`);
}
