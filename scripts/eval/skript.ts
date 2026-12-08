/**
 * The flow of `npm run eval` (Story 4.4), with everything outside injected so
 * a test can run it in a temporary folder without a model. Order: arguments,
 * environment, all fasit files, then «N analyser skal kjøres», then the runs.
 * With --sjekk-fasit only the hashes and the fasit check are run, without a key.
 * Returns the exit code; the report is written only when all runs are done.
 */
import path from 'node:path';
import { EFFORT, MAX_TOKENS, type Tokenbruk } from '../../server/adapters/anthropic/index';
import { PROMPT_VERSION } from '../../server/adapters/anthropic/prompt';
import { createTextExtractor } from '../../server/adapters/tekstuttrekk/index';
import type { Analyse } from '../../server/core/analyse';
import { LeverandorFeil } from '../../server/core/ports';
import { toErrorResponse } from '../../server/http/error-handler';
import { ANALYSIS_DEADLINE_MS } from '../../shared/grenser';
import { flaggUtenSkille, kontrollerMiljo, lesArgumenter } from './args';
import { lesCommit } from './commit';
import { dokumenthasher, lastFasiter } from './innlasting';
import { antallAnalyser, kjorEval, lagBrukssamler } from './kjoring';
import { lagRapport, rapportFilnavn, skrivRapport, type RapportMeta } from './rapport';

export interface SkriptValg {
  argv: readonly string[];
  env: Readonly<Record<string, string | undefined>>;
  /** The project root: testdata/eval/, prompts/ and eval-rapporter/ are found from here. */
  rot: string;
  lagAnalyse: (cfg: { apiKey: string; model: string; promptDir: string; onBruk: (bruk: Tokenbruk) => void }) => Analyse;
  logg: (linje: string) => void;
  loggFeil: (linje: string) => void;
  /** ISO 8601 in UTC; tests fix it. */
  tidspunkt?: () => string;
  naa?: () => number;
}

/** Type and HTTP status of a failed call, with what to check; never the text of the error. */
function forklarFeil(err: unknown): string | undefined {
  if (!(err instanceof LeverandorFeil)) return undefined;
  const status = err.httpStatus === undefined ? '' : `, HTTP ${err.httpStatus}`;
  const hint = err.feiltype === 'auth' ? ' – kontroller ANTHROPIC_API_KEY' : err.httpStatus === 404 ? ' – kontroller ANTHROPIC_MODEL' : '';
  return `${err.feiltype}${status}${hint}`;
}

async function sjekkFasiter({ rot, logg, loggFeil }: SkriptValg): Promise<number> {
  const extractor = createTextExtractor();
  logg('Hasher for dokumentene i testdata/ (til dokument.filhash og dokument.teksthash):');
  for (const d of await dokumenthasher(rot, extractor)) {
    logg(`\n${d.fil}\n  filhash:  ${d.filhash}\n  teksthash: ${d.teksthash ?? '(ingen tekst kan leses)'}`);
  }
  const { fasiter, feil } = await lastFasiter({ rot, evalDir: path.join(rot, 'testdata', 'eval'), extractor });
  logg('');
  if (feil.length > 0) {
    for (const linje of feil) loggFeil(linje);
    loggFeil(`${feil.length} feil i fasitene.`);
    return 1;
  }
  logg(
    fasiter.length === 0
      ? 'Ingen fasitfiler i testdata/eval/ ennå.'
      : `${fasiter.length} ${fasiter.length === 1 ? 'fasitfil er' : 'fasitfiler er'} i orden.`,
  );
  return 0;
}

export async function kjorSkript(valg: SkriptValg): Promise<number> {
  const { rot, logg, loggFeil } = valg;

  const uten = flaggUtenSkille(valg.env);
  if (uten !== undefined) {
    loggFeil(uten);
    return 1;
  }
  const args = lesArgumenter(valg.argv);
  if ('feil' in args) {
    loggFeil(args.feil);
    return 1;
  }
  if (args.sjekkFasit) return sjekkFasiter(valg);
  const miljo = kontrollerMiljo(valg.env);
  if ('mangler' in miljo) {
    loggFeil(miljo.melding);
    return 1;
  }

  const { fasiter, feil } = await lastFasiter({
    rot,
    evalDir: path.join(rot, 'testdata', 'eval'),
    extractor: createTextExtractor(),
  });
  if (feil.length > 0) {
    for (const linje of feil) loggFeil(linje);
    loggFeil(`${feil.length} feil i fasitene. Ingen kall er sendt.`);
    return 1;
  }
  if (fasiter.length === 0) {
    loggFeil('Ingen dokumenter har fasit i testdata/eval/ (filer som slutter på .fasit.json). Ingen kall er sendt.');
    return 1;
  }

  const antall = antallAnalyser(fasiter, args.runs);
  logg(
    `${antall} ${antall === 1 ? 'analyse skal' : 'analyser skal'} kjøres (${fasiter.length} dokument${fasiter.length === 1 ? '' : 'er'} × ${args.runs} kjøring${args.runs === 1 ? '' : 'er'}) med modellen ${miljo.model}. De kjøres etter hverandre og kan ta flere minutter.`,
  );

  const samler = lagBrukssamler();
  const analyse = valg.lagAnalyse({
    apiKey: miljo.apiKey,
    model: miljo.model,
    promptDir: path.join(rot, 'prompts', 'analyse'),
    onBruk: (b) => samler.registrer(b),
  });
  const dokumenter = await kjorEval({
    fasiter,
    runs: args.runs,
    analyse,
    brukssamler: samler,
    naa: valg.naa ?? (() => performance.now()),
    tilKode: (err) => toErrorResponse(err).body.code,
    forklarFeil,
    logg,
  });

  const meta: RapportMeta = {
    modell: miljo.model,
    effort: EFFORT,
    maxTokens: MAX_TOKENS,
    instruksjonsversjon: PROMPT_VERSION,
    tidspunkt: (valg.tidspunkt ?? (() => new Date().toISOString()))(),
    runs: args.runs,
    fristMs: ANALYSIS_DEADLINE_MS,
    commit: lesCommit(rot),
    ...(args.prisInn !== undefined && args.prisUt !== undefined ? { priser: { inn: args.prisInn, ut: args.prisUt } } : {}),
  };
  const { markdown, json } = lagRapport(meta, dokumenter);
  const sti = await skrivRapport(path.join(rot, 'eval-rapporter'), rapportFilnavn(meta.modell, meta.tidspunkt), markdown, json);
  logg(`Rapport skrevet: ${path.relative(rot, sti.markdown)} og ${path.relative(rot, sti.json)}`);
  return 0;
}
