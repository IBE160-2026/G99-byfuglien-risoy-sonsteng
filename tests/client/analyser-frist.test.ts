/**
 * Story 4.2 (klientdelen): analyserDokument venter høyst ANALYSIS_CLIENT_WAIT_MS og gir da
 * samme utfall som ANALYSIS_TIMEOUT. Falsk fetch og falsk klokke, ingen nett (AD-18).
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { analyserDokument } from '../../client/src/analyse/analyser';
import { ANALYSEMELDINGER } from '../../shared/feilkoder';
import { ANALYSIS_CLIENT_WAIT_MS } from '../../shared/grenser';

const fil = new File(['FIKTIV'], 'FIKTIV-dokument.txt', { type: 'text/plain' });
const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.useFakeTimers();
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('analyserDokument: klientfrist', () => {
  it('normal flyt: svar før fristen gir forslag, og signalet er sendt med', async () => {
    fetchMock.mockResolvedValue(Response.json({ demoMode: true, forslag: [] }));
    const utfall = await analyserDokument(fil);
    expect(utfall).toEqual({ utfall: 'ingen', demoMode: true });
    expect(fetchMock.mock.calls[0]?.[1]?.signal).toBeInstanceOf(AbortSignal);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('avbryter og gir ANALYSIS_TIMEOUT når svarhodene uteblir i 130 s', async () => {
    let signal: AbortSignal | null | undefined;
    fetchMock.mockImplementation((_url, init) => {
      signal = init?.signal;
      return new Promise<Response>(() => {});
    });
    const utfall = analyserDokument(fil);
    await vi.advanceTimersByTimeAsync(ANALYSIS_CLIENT_WAIT_MS - 1);
    expect(signal?.aborted).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect(await utfall).toEqual({
      utfall: 'feil',
      kode: 'ANALYSIS_TIMEOUT',
      melding: ANALYSEMELDINGER.ANALYSIS_TIMEOUT,
    });
    expect(signal?.aborted).toBe(true);
  });

  it('avbryter også når svarkroppen henger etter at hodene er mottatt', async () => {
    const svar = { status: 200, ok: true, text: () => new Promise<string>(() => {}) } as unknown as Response;
    let signal: AbortSignal | null | undefined;
    fetchMock.mockImplementation((_url, init) => {
      signal = init?.signal;
      return Promise.resolve(svar);
    });
    const utfall = analyserDokument(fil);
    await vi.advanceTimersByTimeAsync(ANALYSIS_CLIENT_WAIT_MS);
    expect(await utfall).toMatchObject({ utfall: 'feil', kode: 'ANALYSIS_TIMEOUT' });
    expect(signal?.aborted).toBe(true);
  });

  it('avvist fetch før fristen er fortsatt «ingen forbindelse», og tidtakeren ryddes', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));
    expect(await analyserDokument(fil)).toMatchObject({ utfall: 'ingen-forbindelse' });
    expect(vi.getTimerCount()).toBe(0);
  });
});
