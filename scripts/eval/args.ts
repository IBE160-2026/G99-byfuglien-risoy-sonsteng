/** Arguments and environment of `npm run eval` (Story 4.4). Reads nothing itself. */

export interface EvalArgumenter {
  runs: number;
  prisInn?: number;
  prisUt?: number;
  /** Check the fasit files and print the hashes; no key, no analyses. */
  sjekkFasit?: true;
}

/** Testplan §3: five runs per document and model. */
export const STANDARD_RUNS = 5;
const MAKS_RUNS = 50;

function lesTall(verdi: string | undefined): number | undefined {
  if (verdi === undefined || verdi.trim() === '') return undefined;
  const tall = Number(verdi.trim().replace(',', '.'));
  return Number.isFinite(tall) ? tall : undefined;
}

export function lesArgumenter(argv: readonly string[]): EvalArgumenter | { feil: string } {
  const verdier = new Map<string, string | undefined>();
  const KJENTE = ['--runs', '--pris-inn', '--pris-ut'];
  let sjekkFasit = false;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]!;
    if (arg === '--sjekk-fasit') {
      sjekkFasit = true;
      continue;
    }
    const [navn, ...rest] = arg.split('=');
    if (!KJENTE.includes(navn!)) return { feil: `Ukjent argument «${arg}». Gyldige: --runs, --pris-inn, --pris-ut og --sjekk-fasit.` };
    if (rest.length > 0) verdier.set(navn!, rest.join('='));
    else verdier.set(navn!, argv[++i]);
  }

  let runs = STANDARD_RUNS;
  if (verdier.has('--runs')) {
    const tall = lesTall(verdier.get('--runs'));
    if (tall === undefined || !Number.isInteger(tall) || tall < 1 || tall > MAKS_RUNS) {
      return { feil: `--runs må være et helt tall fra 1 til ${MAKS_RUNS}.` };
    }
    runs = tall;
  }

  if (verdier.has('--pris-inn') !== verdier.has('--pris-ut')) {
    return { feil: 'Oppgi både --pris-inn og --pris-ut (pris per million tokens), eller ingen av dem.' };
  }
  const felles = sjekkFasit ? { runs, sjekkFasit: true as const } : { runs };
  if (!verdier.has('--pris-inn')) return felles;
  const prisInn = lesTall(verdier.get('--pris-inn'));
  const prisUt = lesTall(verdier.get('--pris-ut'));
  if (prisInn === undefined || prisUt === undefined || prisInn < 0 || prisUt < 0) {
    return { feil: '--pris-inn og --pris-ut må være tall som ikke er negative (pris per million tokens).' };
  }
  return { ...felles, prisInn, prisUt };
}

/**
 * Without «--», npm keeps the flags for itself and only tells the script through
 * npm_config_*. Then the default of five paid runs per document would start.
 */
export function flaggUtenSkille(env: Readonly<Record<string, string | undefined>>): string | undefined {
  const tatt = ['runs', 'pris_inn', 'pris_ut', 'sjekk_fasit'].filter((n) => env[`npm_config_${n}`] !== undefined);
  if (tatt.length === 0) return undefined;
  return `npm tok --${tatt[0]!.replaceAll('_', '-')} selv. Flagg til skriptet må stå etter «--», for eksempel: npm run eval -- --runs 1. Ingen kall er sendt.`;
}

export function kontrollerMiljo(
  env: Readonly<Record<string, string | undefined>>,
): { apiKey: string; model: string } | { mangler: string[]; melding: string } {
  const apiKey = env.ANTHROPIC_API_KEY?.trim();
  const model = env.ANTHROPIC_MODEL?.trim();
  if (apiKey && model) return { apiKey, model };
  const mangler = [...(apiKey ? [] : ['ANTHROPIC_API_KEY']), ...(model ? [] : ['ANTHROPIC_MODEL'])];
  return {
    mangler,
    melding: `Mangler ${mangler.join(' og ')}. Sett ${mangler.length > 1 ? 'dem' : 'den'} i .env (se .env.example). Ingen kall er sendt.`,
  };
}
