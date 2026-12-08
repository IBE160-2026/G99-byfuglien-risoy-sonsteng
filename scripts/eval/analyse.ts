/**
 * The analysis pipeline for `npm run eval` (Story 4.4): the same `createAnalyse`
 * as POST /api/analyze, with the real text extraction and the Anthropic
 * adapter. This is a documented exception to «only server/main.ts wires ports
 * to adapters» (decision 2026-12-06): the script builds it itself, and
 * server/main.ts is unchanged.
 */
import { createAnthropicAnalysisProvider, type AnthropicClient, type Tokenbruk } from '../../server/adapters/anthropic/index';
import { createTextExtractor } from '../../server/adapters/tekstuttrekk/index';
import { type Analyse, createAnalyse } from '../../server/core/analyse';

export interface EvalAnalyseValg {
  apiKey: string;
  model: string;
  promptDir: string;
  /** Called for every answer from the model, with counts only. */
  onBruk: (bruk: Tokenbruk) => void;
  /** Tests pass a fake client; the script uses the SDK. */
  createClient?: (apiKey: string) => AnthropicClient;
  fristMs?: number;
  pauseMs?: number;
}

export function lagEvalAnalyse({ apiKey, model, promptDir, onBruk, createClient, fristMs, pauseMs }: EvalAnalyseValg): Analyse {
  return createAnalyse({
    textExtractor: createTextExtractor(),
    analysisProvider: createAnthropicAnalysisProvider({ apiKey, model, promptDir, onBruk, createClient }),
    fristMs,
    pauseMs,
  });
}
