/** Arguments and environment of `npm run eval` (Story 4.4). Reads nothing itself. */

export interface EvalArgumenter {
  runs: number;
  prisInn?: number;
  prisUt?: number;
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
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]!;
    const [navn, ...rest] = arg.split('=');
    if (!KJENTE.includes(navn!)) return { feil: `Ukjent argument «${arg}». Gyldige: --runs, --pris-inn og --pris-ut.` };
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
  if (!verdier.has('--pris-inn')) return { runs };
  const prisInn = lesTall(verdier.get('--pris-inn'));
  const prisUt = lesTall(verdier.get('--pris-ut'));
  if (prisInn === undefined || prisUt === undefined || prisInn < 0 || prisUt < 0) {
    return { feil: '--pris-inn og --pris-ut må være tall som ikke er negative (pris per million tokens).' };
  }
  return { runs, prisInn, prisUt };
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
