/**
 * Story 4.1: the Anthropic adapter (AD-9, FR-20, C-3) with a fake client, and
 * with the real SDK against a fake fetch. No API key and no network.
 */
import path from 'node:path';
import Anthropic from '@anthropic-ai/sdk';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  ANTHROPIC_BASE_URL,
  type AnthropicClient,
  createAnthropicAnalysisProvider,
  createClient,
  MAX_TOKENS,
} from '../../server/adapters/anthropic/index';
import { createAnalyse } from '../../server/core/analyse';
import { fyllMal, lagBrukermelding, lesMal } from '../../server/adapters/anthropic/prompt';
import { AnalysisFailedError, lagAktivitetsforslag } from '../../server/core/forslag';
import { LeverandorFeil } from '../../server/core/ports';
import { RaattForslag } from '../../shared/raaskjema';
import { closeServer, startTestServer } from './helpers';

const promptDir = path.resolve(import.meta.dirname, '../../prompts/analyse');
const NOKKEL = 'fiktiv-nokkel-for-test';
const MODELL = 'fiktiv-modell';
const TEKST = 'FIKTIVT DOKUMENT\nSkyteøvelse på Rena 14.04.2026–16.04.2026.';

const felt = (verdi: string) => ({ verdi, status: 'ok' });
const FORSLAG = {
  tittel: felt('Skyteøvelse'),
  ansvarsomrade: felt('2. tropp'),
  startdato: felt('2026-04-14'),
  sluttdato: felt('2026-04-16'),
  kategori: felt('Ø'),
  kildeutdrag: ['Skyteøvelse på Rena'],
};

type Svar = Pick<Anthropic.Message, 'content' | 'stop_reason'> & { usage?: Pick<Anthropic.Usage, 'input_tokens' | 'output_tokens'> };

function svar(tekst: string, stopp: Anthropic.StopReason | null = 'end_turn'): Svar {
  return { content: [{ type: 'text', text: tekst, citations: null }], stop_reason: stopp };
}
const gyldigSvar = (forslag: unknown[] = [FORSLAG]) => svar(JSON.stringify({ forslag }));

/** A fake SDK client that answers with `resultat`, or throws it when it is an Error. */
function falsk(resultat: Svar | Error) {
  const create = vi.fn<AnthropicClient['messages']['create']>(async () => {
    if (resultat instanceof Error) throw resultat;
    return resultat;
  });
  const lagKlient = vi.fn((_apiKey: string): AnthropicClient => ({ messages: { create } }));
  return { create, lagKlient };
}

function leverandor(fake: ReturnType<typeof falsk>, apiKey: string | undefined = NOKKEL) {
  return createAnthropicAnalysisProvider({ apiKey, model: MODELL, promptDir, createClient: fake.lagKlient });
}

const analyser = (fake: ReturnType<typeof falsk>, signal = new AbortController().signal) =>
  leverandor(fake).analyser(TEKST, signal);

async function leverandorfeil(loftet: Promise<unknown>): Promise<LeverandorFeil> {
  const err = await loftet.then(
    () => undefined,
    (e: unknown) => e,
  );
  expect(err).toBeInstanceOf(LeverandorFeil);
  return err as LeverandorFeil;
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

/** The markers the adapter chose for this request. */
function merkerI(body: Anthropic.MessageCreateParamsNonStreaming) {
  const start = (body.messages[0]!.content as string).split('\n')[0]!;
  return { start, slutt: start.replace('<', '</') };
}

describe('forespørselen', () => {
  it('har instruksjonene i system, bare dokumentteksten i brukermeldingen og modellen fra konfigurasjonen', async () => {
    const fake = falsk(gyldigSvar());
    await analyser(fake);

    expect(fake.create).toHaveBeenCalledTimes(1);
    const [body] = fake.create.mock.calls[0]!;
    expect(Object.keys(body).sort()).toEqual(['max_tokens', 'messages', 'model', 'output_config', 'system']);
    expect(body.model).toBe(MODELL);
    expect(body.max_tokens).toBe(MAX_TOKENS);
    expect(MAX_TOKENS).toBe(16_000);
    const merker = merkerI(body);
    expect(body.system).toBe(fyllMal(await lesMal(promptDir), merker));
    expect(body.messages).toEqual([{ role: 'user', content: lagBrukermelding(TEKST, merker) }]);
    expect(JSON.stringify(body)).not.toContain(NOKKEL);
  });

  it('ber om strukturert svar etter RaattForslag fra shared/, pakket i «forslag», med effort medium', async () => {
    const fake = falsk(gyldigSvar());
    await analyser(fake);
    const [body] = fake.create.mock.calls[0]!;

    expect(body.output_config?.effort).toBe('medium');
    expect(body.output_config?.format?.type).toBe('json_schema');
    const skjema = body.output_config?.format?.schema as any;
    expect(skjema).not.toHaveProperty('$schema');
    expect(skjema).toMatchObject({ type: 'object', required: ['forslag'], additionalProperties: false });
    const element = skjema.properties.forslag.items;
    expect(element.additionalProperties).toBe(false);
    expect(Object.keys(element.properties)).toEqual(Object.keys(RaattForslag.shape));
    expect(element.properties.tittel.properties.status.enum).toEqual(['ok', 'usikker', 'manglende']);
  });

  it('oppretter klienten først ved en analyse, med nøkkelen, og bare én gang', async () => {
    const fake = falsk(gyldigSvar());
    const provider = leverandor(fake);
    expect(fake.lagKlient).not.toHaveBeenCalled();
    await provider.analyser(TEKST, new AbortController().signal);
    await provider.analyser(TEKST, new AbortController().signal);
    expect(fake.lagKlient.mock.calls).toEqual([[NOKKEL]]);
  });
});

describe('svaret', () => {
  it('returnerer listen i «forslag», også når en tenkeblokk kommer først', async () => {
    const med: Svar = gyldigSvar();
    med.content = [{ type: 'thinking', thinking: '', signature: 'x' }, ...med.content];
    await expect(analyser(falsk(med))).resolves.toEqual([FORSLAG]);
  });

  it('returnerer en tom liste uendret (FR-19)', async () => {
    await expect(analyser(falsk(gyldigSvar([])))).resolves.toEqual([]);
  });

  it.each([
    ['kuttet (max_tokens)', svar(JSON.stringify({ forslag: [] }), 'max_tokens')],
    ['avvisning', svar('', 'refusal')],
    ['full kontekst', svar(JSON.stringify({ forslag: [] }), 'model_context_window_exceeded')],
    ['verktøybruk', svar(JSON.stringify({ forslag: [] }), 'tool_use')],
    ['uten stop_reason', svar(JSON.stringify({ forslag: [] }), null)],
    ['uten tekstblokk', { content: [], stop_reason: 'end_turn' } as Svar],
    ['uten innhold i det hele tatt', { stop_reason: 'end_turn' } as Svar],
    ['ugyldig JSON', svar('{"forslag": [')],
    ['JSON uten «forslag»', svar('{"aktiviteter": []}')],
    ['en liste uten omslag', svar('[]')],
    ['null', svar('null')],
    ['en tom HTTP-kropp', null as unknown as Svar],
    ['et tomt element i innholdet', { content: [null], stop_reason: 'end_turn' } as unknown as Svar],
  ])('avviser et svar som er %s', async (_navn, resultat) => {
    const fake = falsk(resultat);
    expect((await leverandorfeil(analyser(fake))).feiltype).toBe('ugyldig_svar');
    expect(fake.create).toHaveBeenCalledTimes(1);
  });

  it('lar kjernen avvise et svar med feil struktur', async () => {
    const fake = falsk(gyldigSvar([{ tittel: 'bare tekst' }]));
    await expect(lagAktivitetsforslag(TEKST, leverandor(fake), new AbortController().signal)).rejects.toBeInstanceOf(
      AnalysisFailedError,
    );
  });
});

describe('feil fra språkmodellen', () => {
  const apiFeil = (status: number) => Anthropic.APIError.generate(status, { error: { message: TEKST } }, TEKST, new Headers());

  it.each([
    [401, 'auth'],
    [403, 'auth'],
    [400, 'klient'],
    [404, 'klient'],
    [413, 'klient'],
    [429, 'rate_limit'],
    [500, 'server'],
    [529, 'server'],
  ])('HTTP %i er «%s», med ett kall', async (status, feiltype) => {
    const fake = falsk(apiFeil(status));
    const err = await leverandorfeil(analyser(fake));
    expect([err.feiltype, err.httpStatus]).toEqual([feiltype, status]);
    expect(fake.create).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['tilkoblingsfeil', 'nettverk', new Anthropic.APIConnectionError({ message: 'x' })],
    ['SDK-ens tidsavbrudd', 'nettverk', new Anthropic.APIConnectionTimeoutError()],
    ['brutt forbindelse mens svaret leses', 'nettverk', new TypeError('terminated')],
    ['svar som ikke er JSON', 'ugyldig_svar', new SyntaxError('x')],
    ['annen feil fra SDK-en', 'klient', new Anthropic.AnthropicError('x')],
  ])('%s er «%s»', async (_navn, feiltype, feil) => {
    const err = await leverandorfeil(analyser(falsk(feil)));
    expect([err.feiltype, err.httpStatus]).toEqual([feiltype, undefined]);
  });

  it('feilen bærer verken SDK-feilen, nøkkelen eller dokumentteksten', async () => {
    const err = await leverandorfeil(analyser(falsk(apiFeil(400))));
    expect(err.cause).toBeUndefined();
    const alt = JSON.stringify(err, Object.getOwnPropertyNames(err));
    expect(alt).not.toContain('Skyteøvelse');
    expect(alt).not.toContain(NOKKEL);
  });

  it('uten nøkkel opprettes ingen klient og intet kall gjøres', async () => {
    const fake = falsk(gyldigSvar());
    const provider = createAnthropicAnalysisProvider({
      apiKey: undefined,
      model: MODELL,
      promptDir,
      createClient: fake.lagKlient,
    });
    expect((await leverandorfeil(provider.analyser(TEKST, new AbortController().signal))).feiltype).toBe('auth');
    expect(fake.lagKlient).not.toHaveBeenCalled();
  });
});

describe('avbrudd', () => {
  const grunn = new Error('avbrutt av kjernen');

  it('sender signalet til SDK-kallet', async () => {
    const fake = falsk(gyldigSvar());
    const { signal } = new AbortController();
    await analyser(fake, signal);
    expect(fake.create.mock.calls[0]![1]).toEqual({ signal });
  });

  it('kaster signal.reason uten kall når signalet alt er avbrutt', async () => {
    const fake = falsk(gyldigSvar());
    await expect(analyser(fake, AbortSignal.abort(grunn))).rejects.toBe(grunn);
    expect(fake.create).not.toHaveBeenCalled();
  });

  it('kaster signal.reason når signalet avbrytes idet svaret kommer', async () => {
    const styring = new AbortController();
    const fake = falsk(gyldigSvar());
    fake.create.mockImplementation(async () => {
      styring.abort(grunn);
      return gyldigSvar();
    });
    await expect(analyser(fake, styring.signal)).rejects.toBe(grunn);
  });

  it('kaster signal.reason når kallet avbrytes underveis', async () => {
    const styring = new AbortController();
    const fake = falsk(gyldigSvar());
    fake.create.mockImplementation(async () => {
      styring.abort(grunn);
      throw new Anthropic.APIUserAbortError();
    });
    await expect(analyser(fake, styring.signal)).rejects.toBe(grunn);
  });
});

describe('den ekte SDK-en mot en falsk fetch', () => {
  function falskFetch(status: number, kropp: unknown) {
    return vi.fn(async (_url: Parameters<typeof fetch>[0], _init?: RequestInit) => {
      return new Response(JSON.stringify(kropp), { status, headers: { 'content-type': 'application/json' } });
    });
  }
  const medFetch = (hent: ReturnType<typeof falskFetch>) =>
    createAnthropicAnalysisProvider({
      apiKey: NOKKEL,
      model: MODELL,
      promptDir,
      createClient: (apiKey) => createClient(apiKey, { fetch: hent }),
    });

  it('sender ett kall til Anthropic med bare den oppgitte nøkkelen, uten å logge', async () => {
    vi.stubEnv('ANTHROPIC_BASE_URL', 'https://annet.invalid');
    vi.stubEnv('ANTHROPIC_AUTH_TOKEN', 'fiktivt-token');
    vi.stubEnv('ANTHROPIC_API_KEY', 'fiktiv-miljonokkel');
    vi.stubEnv('ANTHROPIC_LOG', 'debug');
    vi.stubEnv('ANTHROPIC_CUSTOM_HEADERS', 'Authorization: Bearer fiktivt\nX-Api-Key: fiktiv-header-nokkel');
    const logg = (['log', 'info', 'warn', 'error', 'debug'] as const).map((m) =>
      vi.spyOn(console, m).mockImplementation(() => undefined),
    );
    const hent = falskFetch(200, {
      id: 'msg_fiktiv',
      type: 'message',
      role: 'assistant',
      model: MODELL,
      ...gyldigSvar(),
      stop_sequence: null,
      usage: { input_tokens: 1, output_tokens: 1 },
    });

    await expect(medFetch(hent).analyser(TEKST, new AbortController().signal)).resolves.toEqual([FORSLAG]);

    expect(hent).toHaveBeenCalledTimes(1);
    const [url, init] = hent.mock.calls[0]!;
    expect(String(url)).toBe(`${ANTHROPIC_BASE_URL}/v1/messages`);
    const headere = new Headers(init?.headers);
    expect(headere.get('x-api-key')).toBe(NOKKEL);
    expect(headere.get('authorization')).toBeNull();
    expect(String(init?.body)).toContain('Skyteøvelse');
    expect(String(init?.body)).not.toContain(NOKKEL);
    for (const spion of logg) expect(spion).not.toHaveBeenCalled();
  });

  it('har sporing av, også når miljøet ber om innhold i sporene', () => {
    vi.stubEnv('ANTHROPIC_OPEN_TELEMETRY_TRACES_CONTENT_MODE', 'content');
    const klient = createClient(NOKKEL) as unknown as { openTelemetry: { traces: { enabled: boolean } } };
    expect(klient.openTelemetry.traces.enabled).toBe(false);
  });

  it('prøver ikke på nytt ved 500 (maxRetries 0)', async () => {
    const hent = falskFetch(500, { type: 'error', error: { type: 'api_error', message: 'x' } });
    const err = await leverandorfeil(medFetch(hent).analyser(TEKST, new AbortController().signal));
    expect([err.feiltype, err.httpStatus]).toEqual(['server', 500]);
    expect(hent).toHaveBeenCalledTimes(1);
  });
});

describe('den ekte SDK-en når svarkroppen henger (Story 4.2)', () => {
  it('fristen gir ANALYSIS_TIMEOUT, og avbruddet stopper lesingen av svaret', async () => {
    let lukket = false;
    let meldLukket!: () => void;
    const forbindelseLukket = new Promise<void>((resolve) => (meldLukket = resolve));
    // A local server that sends the headers and the start of the body, and then stalls.
    const { server, port } = await startTestServer((_req, res) => {
      res.on('close', () => {
        lukket = true;
        meldLukket();
      });
      res.writeHead(200, { 'content-type': 'application/json' });
      res.write('{"id":"msg_fiktiv",');
    });
    let hodeMottatt = false;
    // The fake fetch always goes to the local server, never to Anthropic.
    const hent = vi.fn(async (_url: Parameters<typeof fetch>[0], init?: RequestInit) => {
      const respons = await fetch(`http://127.0.0.1:${port}/v1/messages`, init);
      hodeMottatt = true;
      return respons;
    });
    const analyse = createAnalyse({
      textExtractor: { trekkUt: async () => TEKST },
      analysisProvider: createAnthropicAnalysisProvider({
        apiKey: NOKKEL,
        model: MODELL,
        promptDir,
        createClient: (apiKey) => createClient(apiKey, { fetch: hent }),
      }),
      fristMs: 1_000,
    });
    try {
      const loftet = analyse.analyser(new Uint8Array([0x50, 0x4b]), new AbortController().signal);
      await expect(loftet).rejects.toMatchObject({ code: 'ANALYSIS_TIMEOUT' });
      expect(hodeMottatt).toBe(true);
      await forbindelseLukket;
      expect(lukket).toBe(true);
      expect(hent).toHaveBeenCalledTimes(1);
    } finally {
      server.closeAllConnections();
      await closeServer(server);
    }
  });
});

describe('tellehook for tokenbruk (Story 4.4)', () => {
  const bruk = { input_tokens: 1200, output_tokens: 340 };
  const medHook = (fake: ReturnType<typeof falsk>, onBruk: (b: unknown) => void) =>
    createAnthropicAnalysisProvider({ apiKey: NOKKEL, model: MODELL, promptDir, createClient: fake.lagKlient, onBruk });

  it('kalles én gang per mottatt svar med tokens og stoppårsak', async () => {
    const onBruk = vi.fn();
    const fake = falsk({ ...gyldigSvar(), usage: bruk });
    await medHook(fake, onBruk).analyser(TEKST, new AbortController().signal);
    expect(onBruk).toHaveBeenCalledTimes(1);
    expect(onBruk).toHaveBeenCalledWith({ innTokens: 1200, utTokens: 340, stoppArsak: 'end_turn' });
  });

  it('kalles også når svaret er kuttet av max_tokens, og feilen er den samme som uten hook', async () => {
    const onBruk = vi.fn();
    const fake = falsk({ ...svar('{"forslag":[', 'max_tokens'), usage: { input_tokens: 10, output_tokens: MAX_TOKENS } });
    const feil = await leverandorfeil(medHook(fake, onBruk).analyser(TEKST, new AbortController().signal));
    expect(feil.feiltype).toBe('ugyldig_svar');
    expect(onBruk).toHaveBeenCalledWith({ innTokens: 10, utTokens: MAX_TOKENS, stoppArsak: 'max_tokens' });
  });

  it('kalles ikke når kallet kaster, eller når svaret ikke har usage', async () => {
    const onBruk = vi.fn();
    await leverandorfeil(
      medHook(falsk(new Anthropic.APIConnectionError({ message: 'x' })), onBruk).analyser(TEKST, new AbortController().signal),
    );
    await medHook(falsk(gyldigSvar()), onBruk).analyser(TEKST, new AbortController().signal);
    expect(onBruk).not.toHaveBeenCalled();
  });

  it('teller tokens for et svar som kommer etter at analysen er avbrutt', async () => {
    const onBruk = vi.fn();
    const avbrudd = new AbortController();
    const provider = createAnthropicAnalysisProvider({
      apiKey: NOKKEL,
      model: MODELL,
      promptDir,
      onBruk,
      createClient: () => ({
        messages: {
          create: async () => {
            avbrudd.abort(new Error('fristen'));
            return { ...gyldigSvar(), usage: bruk };
          },
        },
      }),
    });
    await expect(provider.analyser(TEKST, avbrudd.signal)).rejects.toThrow('fristen');
    expect(onBruk).toHaveBeenCalledTimes(1);
  });

  it('endrer ikke det adapteren returnerer, og en hook som kaster stopper ikke analysen', async () => {
    const utenHook = await analyser(falsk(gyldigSvar()));
    const medKastendeHook = await medHook(falsk({ ...gyldigSvar(), usage: bruk }), () => {
      throw new Error('feil i hook');
    }).analyser(TEKST, new AbortController().signal);
    expect(medKastendeHook).toEqual(utenHook);
  });
});
