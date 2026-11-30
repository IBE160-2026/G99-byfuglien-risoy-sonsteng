/**
 * Composition and startup: reads flags and environment variables, builds the
 * app and listens on 127.0.0.1 (AD-1, AD-10). This is the only place that
 * wires ports to adapters.
 */
import path from 'node:path';
import { PRODUKTNAVN } from '../shared/produkt';
import { createJsonPlanStore } from './adapters/json-store';
import { ConfigError, parseConfig } from './config';
import { createApp } from './http/app';
import { describeListenError, LISTEN_HOST, listen, listeningPort } from './http/listen';

const clientDistDir = path.resolve(import.meta.dirname, '../client/dist');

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
  const app = createApp({ demoMode: config.demoMode, planStore, clientDistDir });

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
