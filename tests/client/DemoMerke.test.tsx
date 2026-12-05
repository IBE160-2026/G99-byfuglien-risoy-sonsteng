import { act, cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../client/src/App';

const MERKETEKST = 'DEMO-MODUS – forhåndsdefinerte forslag, ingen språkmodell';

function jsonSvar(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

/** Lets pending fetch/json promises settle and React re-render. */
async function ventPaSvar(): Promise<void> {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
}

function stubFetch(impl: () => Promise<Response>) {
  const fetchSpy = vi.fn(impl);
  vi.stubGlobal('fetch', fetchSpy);
  return fetchSpy;
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('demo-modus-merket (AD-10, UX-DR30)', () => {
  it('vises i toppfeltet når GET /api/status svarer demoMode: true', async () => {
    const fetchSpy = stubFetch(async () => jsonSvar({ demoMode: true }));
    render(<App />);

    const merke = await within(screen.getByRole('banner')).findByText(MERKETEKST);
    expect(merke).toBeTruthy();
    expect(fetchSpy).toHaveBeenCalledWith('/api/status', expect.anything());
  });

  it('kan ikke lukkes: merket har ingen knapp eller lenke', async () => {
    stubFetch(async () => jsonSvar({ demoMode: true }));
    render(<App />);

    const merke = await screen.findByText(MERKETEKST);
    expect(within(merke).queryAllByRole('button')).toHaveLength(0);
    expect(within(merke).queryAllByRole('link')).toHaveLength(0);
    // The top bar's only buttons belong to the calendar year picker (Story 1.3).
    expect(within(screen.getByRole('banner')).queryByRole('button', { name: /lukk|skjul|fjern/i })).toBeNull();
  });

  it('vises ikke når serveren svarer demoMode: false', async () => {
    stubFetch(async () => jsonSvar({ demoMode: false }));
    render(<App />);
    await ventPaSvar();
    expect(screen.queryByText(MERKETEKST)).toBeNull();
  });

  it('vises ikke når kallet feiler (nettverksfeil)', async () => {
    stubFetch(async () => {
      throw new TypeError('Failed to fetch');
    });
    render(<App />);
    await ventPaSvar();
    expect(screen.queryByText(MERKETEKST)).toBeNull();
  });

  it('vises ikke ved serverfeil, selv om kroppen sier demoMode: true', async () => {
    stubFetch(async () => jsonSvar({ demoMode: true }, 500));
    render(<App />);
    await ventPaSvar();
    expect(screen.queryByText(MERKETEKST)).toBeNull();
  });

  it('vises ikke ved ugyldig svar (ikke JSON, feil type, ekstra felt, mangler demoMode)', async () => {
    const ugyldige = [
      () => new Response('<html>ikke json</html>', { status: 200 }),
      () => jsonSvar({ demoMode: 'true' }),
      () => jsonSvar({ demoMode: true, ekstra: 1 }),
      () => jsonSvar({}),
      () => jsonSvar(true),
    ];
    for (const lagSvar of ugyldige) {
      stubFetch(async () => lagSvar());
      render(<App />);
      await ventPaSvar();
      expect(screen.queryByText(MERKETEKST)).toBeNull();
      cleanup();
    }
  });

  it('viser F1 uten merke og uten lastetekst før svaret kommer, og merket kommer til ved demoMode: true', async () => {
    // The plan (Story 1.3) is fetched; only GET /api/status is still waiting.
    let svar: (res: Response) => void = () => {};
    vi.stubGlobal('fetch', (input: RequestInfo | URL) =>
      input === '/api/status'
        ? new Promise<Response>((resolve) => (svar = resolve))
        : Promise.resolve(jsonSvar({ activities: [] })),
    );
    const { container } = render(<App />);
    await ventPaSvar();

    expect(screen.getByRole('heading', { level: 1, name: 'Årshjulet' })).toBeTruthy();
    expect(screen.queryByText(MERKETEKST)).toBeNull();
    expect(screen.queryByText(/laster|henter|vent/i)).toBeNull();
    expect(screen.queryAllByRole('progressbar')).toHaveLength(0);
    // The plan's own status region (Story 1.3) says nothing about the mode.
    for (const status of screen.queryAllByRole('status')) expect(status.textContent).not.toMatch(/demo|modus/i);
    expect(container.querySelector('[aria-busy="true"]')).toBeNull();

    await act(async () => {
      svar(jsonSvar({ demoMode: true }));
    });
    expect(await screen.findByText(MERKETEKST)).toBeTruthy();
  });
});
