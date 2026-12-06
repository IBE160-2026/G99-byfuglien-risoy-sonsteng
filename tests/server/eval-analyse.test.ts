/**
 * Story 4.4: the eval script builds the same pipeline as POST /api/analyze
 * (createAnalyse with the text extractor and the Anthropic adapter), with a
 * fake client. No key, no network.
 */
import path from 'node:path';
import Anthropic from '@anthropic-ai/sdk';
import { describe, expect, it, vi } from 'vitest';
import { EFFORT, type AnthropicClient } from '../../server/adapters/anthropic/index';
import { lagEvalAnalyse } from '../../scripts/eval/analyse';
import type { Bruk } from '../../scripts/eval/typer';
import { KONTROLLTEKST, lagDocx } from './kontrolldokumenter';

const promptDir = path.resolve(import.meta.dirname, '../../prompts/analyse');
const felt = (verdi: string) => ({ verdi, status: 'ok' });
const RAATT = {
  tittel: felt('Skyteøvelse'),
  ansvarsomrade: felt('2. tropp'),
  startdato: felt('2026-04-14'),
  sluttdato: felt('2026-04-16'),
  kategori: felt('Ø'),
  kildeutdrag: ['Skyteøvelse på Rena 14.04.2026–16.04.2026', 'Dette står ikke i dokumentet'],
};
type Svar = Awaited<ReturnType<AnthropicClient['messages']['create']>>;
const svar = (): Svar => ({
  content: [{ type: 'text', text: JSON.stringify({ forslag: [RAATT] }), citations: null }],
  stop_reason: 'end_turn',
  usage: { input_tokens: 1200, output_tokens: 340 },
});

function bygg(create: AnthropicClient['messages']['create']) {
  const bruk: Bruk[] = [];
  const analyse = lagEvalAnalyse({
    apiKey: 'fiktiv-nokkel',
    model: 'fiktiv-modell',
    promptDir,
    onBruk: (b) => bruk.push(b),
    createClient: () => ({ messages: { create } }),
    pauseMs: 0,
  });
  return { analyse, bruk };
}

describe('lagEvalAnalyse', () => {
  it('kjører hele pipelinen: uttrekk, strukturkontroll, feltstatus og verifisering av kildeutdrag', async () => {
    const create = vi.fn<AnthropicClient['messages']['create']>(async () => svar());
    const { analyse } = bygg(create);
    const forslag = await analyse.analyser(lagDocx(), new AbortController().signal);

    expect(forslag).toHaveLength(1);
    expect(forslag[0]!.id).toBe(1);
    expect(forslag[0]!.startdato).toEqual({ verdi: '2026-04-14', status: 'ok' });
    expect(forslag[0]!.kildeutdrag).toEqual([
      { tekst: 'Skyteøvelse på Rena 14.04.2026–16.04.2026', status: 'verifisert' },
      { tekst: 'Dette står ikke i dokumentet', status: 'ikke verifisert' },
    ]);
    const [body] = create.mock.calls[0]!;
    expect(body.model).toBe('fiktiv-modell');
    expect(body.output_config?.effort).toBe(EFFORT);
    expect(JSON.stringify(body.messages)).toContain(KONTROLLTEKST[1]);
  });

  it('melder tokens og stoppårsak til skriptet, uten at forslagene får noe nytt felt', async () => {
    const { analyse, bruk } = bygg(vi.fn(async () => svar()));
    const forslag = await analyse.analyser(lagDocx(), new AbortController().signal);
    expect(bruk).toEqual([{ innTokens: 1200, utTokens: 340, stoppArsak: 'end_turn' }]);
    expect(Object.keys(forslag[0]!).sort()).toEqual(
      ['ansvarsomrade', 'id', 'kategori', 'kildeutdrag', 'merknader', 'sluttdato', 'startdato', 'tittel'],
    );
  });

  it('gjør ett nytt forsøk ved nettverksfeil som i API-et, og teller bare svaret som kom', async () => {
    const create = vi
      .fn<AnthropicClient['messages']['create']>()
      .mockRejectedValueOnce(new Anthropic.APIConnectionError({ message: 'x' }))
      .mockResolvedValueOnce(svar());
    const { analyse, bruk } = bygg(create);
    await analyse.analyser(lagDocx(), new AbortController().signal);
    expect(create).toHaveBeenCalledTimes(2);
    expect(bruk).toHaveLength(1);
  });

  it('avviser et dokument over pipelinens regler uten å kalle modellen', async () => {
    const create = vi.fn<AnthropicClient['messages']['create']>(async () => svar());
    const { analyse } = bygg(create);
    await expect(analyse.analyser(new Uint8Array([1, 2, 3]), new AbortController().signal)).rejects.toMatchObject({
      code: 'UNSUPPORTED_FORMAT',
    });
    expect(create).not.toHaveBeenCalled();
  });
});
