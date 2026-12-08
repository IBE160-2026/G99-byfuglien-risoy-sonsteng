/**
 * `npm run eval` (Story 4.4): measures the quality of the analysis against the
 * fasit in testdata/eval/ and writes a report to eval-rapporter/. Never part of
 * `npm test` or CI; needs ANTHROPIC_API_KEY and ANTHROPIC_MODEL. Never uses the
 * demo adapter and never reads testdata/demo/.
 */
import path from 'node:path';
import { lagEvalAnalyse } from './eval/analyse';
import { kjorSkript } from './eval/skript';

process.exitCode = await kjorSkript({
  argv: process.argv.slice(2),
  env: process.env,
  rot: path.resolve(import.meta.dirname, '..'),
  lagAnalyse: lagEvalAnalyse,
  logg: (linje) => console.log(linje),
  loggFeil: (linje) => console.error(linje),
});
