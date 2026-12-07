/**
 * AnalysisProvider backed by the Anthropic API (Story 4.1, AD-9). The only
 * module that imports the SDK. One request per call and no retries here (the
 * core makes the single second attempt, server/core/nytt-forsok.ts); the
 * instructions go in the system part and the document text as delimited data.
 * The answer is returned raw and judged by the core. Nothing is logged here.
 */
import Anthropic from '@anthropic-ai/sdk';
import { z } from 'zod';
import { RaattSvar } from '../../../shared/raaskjema';
import { type AnalysisProvider, LeverandorFeil } from '../../core/ports';
import { fyllMal, lagAvgrensning, lagBrukermelding, lesMal } from './prompt';

export const ANTHROPIC_BASE_URL = 'https://api.anthropic.com';
/** Room for thinking and the answer, and below the SDK's limit for non-streaming calls. Evaluated in `npm run eval`. */
export const MAX_TOKENS = 16_000;
/** The same for every candidate model (docs/testplan, method for model comparison). */
export const EFFORT = 'medium';

/** Structured output needs an object at the root; the list is RaattSvar from shared/, never a copy (AD-16). */
const { $schema: _utkast, ...SVARSKJEMA } = z.toJSONSchema(z.strictObject({ forslag: RaattSvar }));

/** The part of the SDK client the adapter uses, so tests can pass a fake one. */
export interface AnthropicClient {
  messages: {
    create(
      body: Anthropic.MessageCreateParamsNonStreaming,
      options: { signal: AbortSignal },
    ): PromiseLike<Pick<Anthropic.Message, 'content' | 'stop_reason'>>;
  };
}

export interface AnthropicProviderOptions {
  /** From ANTHROPIC_API_KEY. Without it every analysis fails; startup does not. */
  apiKey: string | undefined;
  /** From ANTHROPIC_MODEL; there is no default model. */
  model: string;
  promptDir: string;
  createClient?: (apiKey: string) => AnthropicClient;
}

/**
 * The SDK client with only the given key: no token, credential profile, base
 * URL, debug log or trace from the environment, and ANTHROPIC_CUSTOM_HEADERS
 * cannot change `x-api-key` or add `authorization`. Other headers set there are
 * still sent by the SDK.
 */
export function createClient(apiKey: string, options: { fetch?: typeof fetch } = {}): Anthropic {
  return new Anthropic({
    apiKey,
    authToken: null,
    baseURL: ANTHROPIC_BASE_URL,
    // These win over ANTHROPIC_CUSTOM_HEADERS.
    defaultHeaders: { 'x-api-key': apiKey, authorization: null },
    maxRetries: 0,
    logLevel: 'off',
    openTelemetry: false,
    fetch: options.fetch,
  });
}

/** Type and HTTP status only; the SDK error is not kept, since it holds request and answer details. */
function klassifiser(err: unknown): LeverandorFeil {
  if (err instanceof Anthropic.APIConnectionError) return new LeverandorFeil('nettverk');
  if (err instanceof Anthropic.APIError && typeof err.status === 'number') {
    const { status } = err;
    if (status === 401 || status === 403) return new LeverandorFeil('auth', status);
    if (status === 429) return new LeverandorFeil('rate_limit', status);
    return new LeverandorFeil(status >= 500 ? 'server' : 'klient', status);
  }
  if (err instanceof Anthropic.AnthropicError) return new LeverandorFeil('klient');
  if (err instanceof SyntaxError) return new LeverandorFeil('ugyldig_svar');
  // What is left comes from the connection, for example a body cut off while it is read.
  return new LeverandorFeil('nettverk');
}

/**
 * The list in «forslag», still unchecked. Only a complete answer (`end_turn`)
 * is read, so a cut or refused answer never becomes a partial list.
 */
function lesForslag(svar: Pick<Anthropic.Message, 'content' | 'stop_reason'>): unknown {
  // Optional access: an empty or malformed HTTP body must also end as «ugyldig_svar».
  if (svar?.stop_reason !== 'end_turn' || !Array.isArray(svar.content)) throw new LeverandorFeil('ugyldig_svar');
  const tekst = svar.content.flatMap((blokk) => (blokk?.type === 'text' ? [blokk.text] : [])).join('');
  let json: unknown;
  try {
    json = JSON.parse(tekst);
  } catch {
    throw new LeverandorFeil('ugyldig_svar');
  }
  if (typeof json !== 'object' || json === null || !('forslag' in json)) throw new LeverandorFeil('ugyldig_svar');
  return json.forslag;
}

export function createAnthropicAnalysisProvider(options: AnthropicProviderOptions): AnalysisProvider {
  const { apiKey, model, promptDir } = options;
  const lagKlient = options.createClient ?? createClient;
  // Created at the first analysis, so a missing key never stops the startup.
  let klient: AnthropicClient | undefined;

  return {
    async analyser(tekst: string, signal: AbortSignal): Promise<unknown> {
      signal.throwIfAborted();
      if (apiKey === undefined) throw new LeverandorFeil('auth');
      const avgrensning = lagAvgrensning(tekst);
      const system = fyllMal(await lesMal(promptDir), avgrensning);

      let svar;
      try {
        klient ??= lagKlient(apiKey);
        svar = await klient.messages.create(
          {
            model,
            max_tokens: MAX_TOKENS,
            system,
            messages: [{ role: 'user', content: lagBrukermelding(tekst, avgrensning) }],
            output_config: { effort: EFFORT, format: { type: 'json_schema', schema: SVARSKJEMA } },
          },
          { signal },
        );
      } catch (err) {
        signal.throwIfAborted();
        throw klassifiser(err);
      }
      signal.throwIfAborted();
      return lesForslag(svar);
    },
  };
}
