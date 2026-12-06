/**
 * The flow of `npm run eval` (Story 4.4), with everything outside injected so
 * a test can run it in a temporary folder without a model. Order: arguments,
 * environment, all fasit files, then «N analyser skal kjøres», then the runs.
 * Returns the exit code; the report is written only when all runs are done.
 */
import path from 'node:path';
import { EFFORT, MAX_TOKENS, type Tokenbruk } from '../../server/adapters/anthropic/index';
import { PROMPT_VERSION } from '../../server/adapters/anthropic/prompt';
import { createTextExtractor } from '../../server/adapters/tekstuttrekk/index';
import type { Analyse } from '../../server/core/analyse';
import { toErrorResponse } from '../../server/http/error-handler';
import { ANALYSIS_DEADLINE_MS } from '../../shared/grenser';
import { kontrollerMiljo, lesArgumenter } from './args';
import { lastFasiter } from './innlasting';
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

export async function kjorSkript(valg: SkriptValg): Promise<number> {
  const { rot, logg, loggFeil } = valg;

  const args = lesArgumenter(valg.argv);
  if ('feil' in args) {
    loggFeil(args.feil);
    return 1;
  }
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
    ...(args.prisInn !== undefined && args.prisUt !== undefined ? { priser: { inn: args.prisInn, ut: args.prisUt } } : {}),
  };
  const { markdown, json } = lagRapport(meta, dokumenter);
  const sti = await skrivRapport(path.join(rot, 'eval-rapporter'), rapportFilnavn(meta.modell, meta.tidspunkt), markdown, json);
  logg(`Rapport skrevet: ${path.relative(rot, sti.markdown)} og ${path.relative(rot, sti.json)}`);
  return 0;
}
