import { act, cleanup, renderHook } from '@testing-library/react';
import { createElement, StrictMode, type ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { hentPlan } from '../../client/src/plan/hentPlan';
import { usePlan } from '../../client/src/plan/usePlan';
import { HENTE_FRIST_MS } from '../../shared/grenser';
import { aktivitet, jsonSvar, planSvar, utsatt } from './planeksempler';

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.useFakeTimers();
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const PLAN = [aktivitet('2026-03-15')];
const NY_PLAN = [aktivitet('2026-04-01'), aktivitet('2026-05-01')];

/** Lets answers and expired timers reach the state. */
async function vent(ms = 0): Promise<void> {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
}

describe('hentPlan', () => {
  it('gjør ett GET /api/activities og gir aktivitetene', async () => {
    fetchMock.mockResolvedValue(planSvar(PLAN));
    await expect(hentPlan()).resolves.toEqual({ utfall: 'hentet', aktiviteter: PLAN });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0]?.[0]).toBe('/api/activities');
    expect(fetchMock.mock.calls[0]?.[1]?.method ?? 'GET').toBe('GET');
    expect(vi.getTimerCount()).toBe(0);
  });

  it.each(['STORE_CORRUPT', 'INTERNAL_ERROR'] as const)('gir kode og melding fra et feilsvar (%s)', async (code) => {
    fetchMock.mockResolvedValue(jsonSvar(500, { code, message: 'Melding fra serveren.' }));
    await expect(hentPlan()).resolves.toEqual({ utfall: 'feil', code, message: 'Melding fra serveren.' });
  });

  it.each([
    ['nettverksfeil', () => Promise.reject(new TypeError('Failed to fetch'))],
    ['uleselig feilsvar', () => Promise.resolve(new Response('<html>', { status: 500 }))],
    ['feilsvar med uventet form', () => Promise.resolve(jsonSvar(500, { feil: 'noe' }))],
    ['feilsvar med ukjent kode', () => Promise.resolve(jsonSvar(500, { code: 'UKJENT', message: 'x' }))],
    ['uleselig svar med status 200', () => Promise.resolve(new Response('ikke json', { status: 200 }))],
    ['uventet form med status 200', () => Promise.resolve(jsonSvar(200, { aktiviteter: [{ tittel: 'x' }] }))],
    ['uventet status', () => Promise.resolve(jsonSvar(201, { aktiviteter: [] }))],
  ])('gir feil uten kode og melding ved %s', async (_navn, svar) => {
    fetchMock.mockImplementation(svar);
    await expect(hentPlan()).resolves.toStrictEqual({ utfall: 'feil' });
  });

  it('gir opp etter 30 s, avbryter kallet og forkaster et senere svar', async () => {
    const svar = utsatt<Response>();
    fetchMock.mockReturnValue(svar.lofte);
    const utfall = vi.fn();
    void hentPlan().then(utfall);

    await vi.advanceTimersByTimeAsync(HENTE_FRIST_MS - 1);
    expect(utfall).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(utfall).toHaveBeenCalledWith({ utfall: 'feil' });
    expect(fetchMock.mock.calls[0]?.[1]?.signal?.aborted).toBe(true);

    svar.los(planSvar(PLAN));
    await vi.advanceTimersByTimeAsync(0);
    expect(utfall).toHaveBeenCalledTimes(1);
    expect(HENTE_FRIST_MS).toBe(30_000);
  });

  it('har frist også når kroppen aldri blir ferdig lest', async () => {
    fetchMock.mockResolvedValue({ status: 200, json: () => new Promise(() => {}) } as Response);
    const utfall = vi.fn();
    void hentPlan().then(utfall);
    await vi.advanceTimersByTimeAsync(HENTE_FRIST_MS);
    expect(utfall).toHaveBeenCalledWith({ utfall: 'feil' });
  });
});

const iStrictMode = ({ children }: { children: ReactNode }) => createElement(StrictMode, null, children);

describe('usePlan', () => {
  it('går fra henter til klar med ett kall, uansett hvor mange ganger den rendres', async () => {
    fetchMock.mockResolvedValue(planSvar(PLAN));
    const { result, rerender } = renderHook(() => usePlan());
    expect(result.current.plan).toEqual({ status: 'henter' });
    await vent();
    rerender();
    expect(result.current.plan).toEqual({ status: 'klar', aktiviteter: PLAN });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('gjør ett kall under StrictMode og bruker svaret på det', async () => {
    const svar = utsatt<Response>();
    fetchMock.mockReturnValue(svar.lofte);
    const { result } = renderHook(() => usePlan(), { wrapper: iStrictMode });
    await vent();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    svar.los(planSvar(PLAN));
    await vent();
    expect(result.current.plan).toEqual({ status: 'klar', aktiviteter: PLAN });
  });

  it('lar fristen virke under StrictMode, uten å gjenta kallet', async () => {
    fetchMock.mockReturnValue(new Promise<Response>(() => {}));
    const { result } = renderHook(() => usePlan(), { wrapper: iStrictMode });
    await vent(HENTE_FRIST_MS);
    expect(result.current.plan).toEqual({ status: 'feil' });
    await vent(10 * HENTE_FRIST_MS);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('henter for hver instans, ikke én gang for hele modulen', async () => {
    fetchMock.mockImplementation(() => Promise.resolve(planSvar(PLAN)));
    renderHook(() => usePlan()).unmount();
    renderHook(() => usePlan());
    await vent();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('går til feil med serverens kode og melding og prøver ikke igjen', async () => {
    fetchMock.mockResolvedValue(jsonSvar(500, { code: 'STORE_CORRUPT', message: 'Skadet fil.' }));
    const { result } = renderHook(() => usePlan());
    await vent();
    expect(result.current.plan).toEqual({ status: 'feil', code: 'STORE_CORRUPT', message: 'Skadet fil.' });
    await vent(10 * HENTE_FRIST_MS);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('settAktiviteter erstatter hele planen når den er klar', async () => {
    fetchMock.mockResolvedValue(planSvar(PLAN));
    const { result } = renderHook(() => usePlan());
    await vent();
    act(() => result.current.settAktiviteter(NY_PLAN));
    expect(result.current.plan).toEqual({ status: 'klar', aktiviteter: NY_PLAN });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['et senere svar', (svar: ReturnType<typeof utsatt<Response>>) => svar.los(planSvar(PLAN))],
    [
      'en senere feil fra serveren',
      (svar: ReturnType<typeof utsatt<Response>>) => svar.los(jsonSvar(500, { code: 'INTERNAL_ERROR', message: 'x' })),
    ],
    ['en senere nettverksfeil', (svar: ReturnType<typeof utsatt<Response>>) => svar.avvis(new TypeError('nett'))],
    ['fristen', () => {}],
  ])('settAktiviteter under henting gjør planen klar; %s endrer ingenting', async (_navn, senere) => {
    const svar = utsatt<Response>();
    fetchMock.mockReturnValue(svar.lofte);
    const { result } = renderHook(() => usePlan(), { wrapper: iStrictMode });
    act(() => result.current.settAktiviteter(NY_PLAN));
    expect(result.current.plan).toEqual({ status: 'klar', aktiviteter: NY_PLAN });

    senere(svar);
    await vent(HENTE_FRIST_MS);
    expect(result.current.plan).toEqual({ status: 'klar', aktiviteter: NY_PLAN });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('settAktiviteter etter en feil gjør planen klar', async () => {
    const svar = utsatt<Response>();
    fetchMock.mockReturnValue(svar.lofte);
    const { result } = renderHook(() => usePlan());
    await vent(HENTE_FRIST_MS);
    expect(result.current.plan.status).toBe('feil');
    act(() => result.current.settAktiviteter(NY_PLAN));
    svar.los(planSvar(PLAN));
    await vent(HENTE_FRIST_MS);
    expect(result.current.plan).toEqual({ status: 'klar', aktiviteter: NY_PLAN });
  });

  it('har samme settAktiviteter gjennom hele levetiden', async () => {
    fetchMock.mockResolvedValue(planSvar(PLAN));
    const { result } = renderHook(() => usePlan());
    const forste = result.current.settAktiviteter;
    await vent();
    expect(result.current.settAktiviteter).toBe(forste);
  });
});
