/**
 * Composition and startup: reads flags and environment variables, builds the
 * app and listens on 127.0.0.1 (AD-1, AD-10). This is the only place that
 * wires ports to adapters.
 */
import path from 'node:path';
import { PRODUKTNAVN } from '../shared/produkt';
import { createDemoAnalysisProvider } from './adapters/demo/index';
import { createJsonPlanStore } from './adapters/json-store';
import { createModelNotConfiguredProvider } from './adapters/model-not-configured';
import { createTextExtractor } from './adapters/tekstuttrekk/index';
import { ConfigError, parseConfig } from './config';
import { createApp } from './http/app';
import { describeListenError, LISTEN_HOST, listen, listeningPort } from './http/listen';

const clientDistDir = path.resolve(import.meta.dirname, '../client/dist');
// Demo answers and manifest only; the demo adapter never reads testdata/eval/ (AD-11).
const demoDir = path.resolve(import.meta.dirname, '../testdata/demo');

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
    // The demo adapter only in demo mode (AD-10). Normal mode gives MODEL_NOT_CONFIGURED until Epic 4.
    analysisProvider: config.demoMode ? createDemoAnalysisProvider({ demoDir }) : createModelNotConfiguredProvider(),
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
  console.log(`Planfil: ${dataFile}`);
  console.log('Trykk Ctrl+C for å stoppe.');
}

await main();
