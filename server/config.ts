/**
 * Server configuration from CLI flags and environment variables only
 * (Consistency Conventions › Konfigurasjon). Demo mode is fixed for the
 * lifetime of the process (AD-10).
 */
export interface ServerConfig {
  demoMode: boolean;
  port: number;
  dataFile: string;
  /** ANTHROPIC_API_KEY and ANTHROPIC_MODEL, read only in normal mode (AD-10). Never print the values. */
  anthropicApiKey?: string;
  anthropicModel?: string;
}

export const DEFAULT_PORT = 3000;
export const DEFAULT_DATA_FILE = 'data/plan.json';

export class ConfigError extends Error {
  override name = 'ConfigError';
}

/** Empty values (for example copied from .env.example) count as unset. */
function envValue(env: NodeJS.ProcessEnv, key: string): string | undefined {
  const value = env[key]?.trim();
  return value ? value : undefined;
}

export function parseConfig(argv: readonly string[], env: NodeJS.ProcessEnv): ServerConfig {
  const demoEnv = envValue(env, 'DEMO_MODE');
  const demoMode = argv.includes('--demo') || demoEnv === 'true' || demoEnv === '1';

  const portText = envValue(env, 'PORT');
  let port = DEFAULT_PORT;
  if (portText !== undefined) {
    port = Number(portText);
    if (!/^\d+$/.test(portText) || port > 65535) {
      throw new ConfigError(
        `PORT har ugyldig verdi «${portText}». Bruk et heltall mellom 1 og 65535, for eksempel PORT=3001, eller fjern PORT for å bruke standardporten ${DEFAULT_PORT}.`,
      );
    }
  }

  const config: ServerConfig = {
    demoMode,
    port,
    dataFile: envValue(env, 'DATA_FILE') ?? DEFAULT_DATA_FILE,
  };
  if (!demoMode) {
    const apiKey = envValue(env, 'ANTHROPIC_API_KEY');
    const model = envValue(env, 'ANTHROPIC_MODEL');
    if (apiKey !== undefined) config.anthropicApiKey = apiKey;
    if (model !== undefined) config.anthropicModel = model;
  }
  return config;
}
