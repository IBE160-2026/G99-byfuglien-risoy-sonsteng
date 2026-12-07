/**
 * Composition and startup: reads flags and environment variables, builds the
 * app and listens on 127.0.0.1 (AD-1, AD-10). This is the only place that
 * wires ports to adapters.
 */
import path from 'node:path';
import { PRODUKTNAVN } from '../shared/produkt';
import { createAnthropicAnalysisProvider } from './adapters/anthropic/index';
import { createDemoAnalysisProvider } from './adapters/demo/index';
import { createJsonPlanStore } from './adapters/json-store';
import { createModelNotConfiguredProvider } from './adapters/model-not-configured';
import { createTextExtractor } from './adapters/tekstuttrekk/index';
import { ConfigError, parseConfig, type ServerConfig } from './config';
import type { AnalysisProvider } from './core/ports';
import { createApp } from './http/app';
import { describeListenError, LISTEN_HOST, listen, listeningPort } from './http/listen';

const clientDistDir = path.resolve(import.meta.dirname, '../client/dist');
// Demo answers and manifest only; the demo adapter never reads testdata/eval/ (AD-11).
const demoDir = path.resolve(import.meta.dirname, '../testdata/demo');
const promptDir = path.resolve(import.meta.dirname, '../prompts/analyse');

/**
 * The analysis provider for this run (AD-10): the demo adapter only in demo
 * mode, and normal mode never falls back to it. Without a model every analysis
 * gives MODEL_NOT_CONFIGURED; a missing key is reported at the analysis.
 */
function velgLeverandor(config: ServerConfig): AnalysisProvider {
  if (config.demoMode) return createDemoAnalysisProvider({ demoDir });
  if (config.anthropicModel === undefined) return createModelNotConfiguredProvider();
  return createAnthropicAnalysisProvider({ apiKey: config.anthropicApiKey, model: config.anthropicModel, promptDir });
}

async function main(): Promise<void> {
  let config;
  try {
    config = parseConfig(process.argv.slice(2), process.env);
  } catch (err) {
    if (err instanceof ConfigError) {
      console.error(err.message);
      process.exitCode = 1;
      return;
    }
    throw err;
  }

  const dataFile = path.resolve(config.dataFile);
  const planStore = createJsonPlanStore({ filsti: dataFile });
  const analyse = {
    textExtractor: createTextExtractor(),
    analysisProvider: velgLeverandor(config),
  };
  const app = createApp({ demoMode: config.demoMode, planStore, clientDistDir, analyse });

  let server;
  try {
    server = await listen(app, config.port);
  } catch (err) {
    console.error(describeListenError(err, config.port));
    process.exitCode = 1;
    return;
  }

  // [FORELØPIG] wording.
  const modus = config.demoMode
    ? 'DEMO-MODUS – forhåndsdefinerte forslag, ingen språkmodell'
    : 'vanlig modus (dokumentanalyse med språkmodell)';
  console.log(`${PRODUKTNAVN} kjører på http://${LISTEN_HOST}:${listeningPort(server)}`);
  console.log(`Modus: ${modus}`);
  if (!config.demoMode) {
    // Only whether they are set, never the values (NFR-2).
    const satt = (verdi: string | undefined) => (verdi === undefined ? 'nei' : 'ja');
    console.log(`API-nøkkel (ANTHROPIC_API_KEY) satt: ${satt(config.anthropicApiKey)}`);
    console.log(`Modell (ANTHROPIC_MODEL) satt: ${satt(config.anthropicModel)}`);
  }
  console.log(`Planfil: ${dataFile}`);
  console.log('Trykk Ctrl+C for å stoppe.');
}

await main();
