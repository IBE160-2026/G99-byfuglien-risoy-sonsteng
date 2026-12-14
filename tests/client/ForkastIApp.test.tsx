/**
 * Story 3.8: discarding the active review from F7. Fake /api answers, no network (AD-18).
 */
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../client/src/App';
import type { Aktivitetsforslag } from '../../shared/api';
import { EKSEMPLER, jsonSvar, planSvar } from './planeksempler';

const MELDING = 'Gjennomgangen er forkastet. Ingen aktiviteter ble lagret.';
const fetchMock = vi.fn<typeof fetch>();

const felt = (verdi: string) => ({ verdi, status: 'ok' as const });
const FORSLAG: Aktivitetsforslag = {
  id: 1,
  tittel: felt('Fiktiv skyteøvelse'),
  ansvarsomrade: felt('1. tropp'),
  startdato: felt('2027-03-24'),
  sluttdato: felt('2027-03-25'),
  kategori: felt('Ø'),
  merknader: felt(''),
  kildeutdrag: [{ tekst: 'Fiktivt kildeutdrag', status: 'verifisert' }],
};

beforeEach(() => {
  fetchMock.mockReset();
  fetchMock.mockImplementation((url) =>
    Promise.resolve(url === '/api/analyze' ? jsonSvar(200, { demoMode: true, forslag: [FORSLAG] }) : planSvar(EKSEMPLER)),
  );
  vi.stubGlobal('fetch', (input: RequestInfo | URL, init?: RequestInit) =>
    input === '/api/status' ? new Promise<Response>(() => {}) : fetchMock(input, init),
  );
});

afterEach(() => {
  cleanup();
  document.body.replaceChildren();
  vi.unstubAllGlobals();
});

const knapp = (navn: string) => screen.getByRole('button', { name: navn });

/**
 * From the year view, through F6, to F7. `forberedelse` runs in the year view
 * before the upload, to choose another year or open a month (review 2026-12-13).
 */
async function tilGjennomgangen(forberedelse: () => void = () => {}) {
  render(<App klokke={() => new Date(2026, 10, 28, 12, 0)} />);
  await screen.findByRole('application');
  forberedelse();
  const arFor = screen.queryByRole('application')?.getAttribute('aria-label') ?? null;
  fireEvent.click(knapp('Last opp dokument'));
  const fil = new File(['x'], 'FIKTIV_ordre.docx');
  fireEvent.change(document.querySelector('input[type="file"]')!, { target: { files: [fil] } });
  fireEvent.click(knapp('Analyser dokumentet'));
  await screen.findByRole('heading', { level: 1, name: /^Gjennomgang – / });
  return arFor;
}

async function forkast() {
  fireEvent.click(knapp('Forkast gjennomgang'));
  fireEvent.click(knapp('Forkast uten å lagre'), { detail: 1 });
  // The message comes two frames after the dialog, as for the other messages (D2).
  await screen.findByText(MELDING);
}

describe('forkasting av gjennomgangen i appen', () => {
  it('«Fortsett gjennomgangen» og Esc beholder F7 uendret', async () => {
    await tilGjennomgangen();
    for (const velg of [() => fireEvent.click(knapp('Fortsett gjennomgangen')), () => fireEvent.keyDown(document, { key: 'Escape' })]) {
      fireEvent.click(knapp('Forkast gjennomgang'));
      velg();
      expect(screen.queryByRole('dialog')).toBeNull();
      expect(screen.getByRole('heading', { level: 1, name: 'Gjennomgang – FIKTIV_ordre.docx' })).toBeTruthy();
      expect(screen.getByDisplayValue('Fiktiv skyteøvelse')).toBeTruthy();
      expect(document.activeElement).toBe(knapp('Forkast gjennomgang'));
    }
    expect(screen.queryByText(MELDING)).toBeNull();
  });

  it('viser F1 i samme kalenderår med melding, uten flere kall og uten rester av forslagene', async () => {
    const arFor = await tilGjennomgangen();
    const kallFor = fetchMock.mock.calls.length;

    await forkast();

    expect((await screen.findByRole('application')).getAttribute('aria-label')).toBe(arFor);
    expect(screen.queryByRole('heading', { name: /^Gjennomgang – / })).toBeNull();
    expect(document.body.textContent).not.toMatch(/Fiktiv skyteøvelse|Fiktivt kildeutdrag|FIKTIV_ordre\.docx/);
    expect(screen.queryByText(/DEMO-MODUS/)).toBeNull();
    expect(fetchMock.mock.calls).toHaveLength(kallFor);
    // Upload is available again and has the focus, since «Forkast gjennomgang» is gone.
    expect(document.activeElement).toBe(knapp('Last opp dokument'));
  });

  it('en ny gjennomgang kan startes og forkastes igjen, og «Lukk» fjerner meldingen', async () => {
    await tilGjennomgangen();
    await forkast();
    fireEvent.click(knapp('Last opp dokument'));
    fireEvent.change(document.querySelector('input[type="file"]')!, {
      target: { files: [new File(['x'], 'FIKTIV_ordre.docx')] },
    });
    fireEvent.click(knapp('Analyser dokumentet'));
    await screen.findByRole('heading', { level: 1, name: /^Gjennomgang – / });
    // An old message does not stand beside a new review.
    expect(screen.queryByText(MELDING)).toBeNull();
    await act(async () => {});
    await forkast();
    // The second discard also moves focus, not only the first.
    expect(document.activeElement).toBe(knapp('Last opp dokument'));
    fireEvent.click(knapp('Lukk'));
    expect(screen.queryByText(MELDING)).toBeNull();
  });

  it('etter redigering og godkjenning: forkasting sender ingenting, fjerner indikatoren og åpner opplasting igjen', async () => {
    await tilGjennomgangen();
    fireEvent.change(screen.getByLabelText(/^Tittel/), { target: { value: 'Rettet' } });
    fireEvent.click(knapp('Godkjenn'));
    // UX-08: the last choice opens F8; the user goes back to F7 to discard.
    fireEvent.click(await screen.findByRole('button', { name: 'Tilbake til gjennomgangen' }));
    const kallFor = fetchMock.mock.calls.length;
    await forkast();
    expect(fetchMock.mock.calls.filter(([url]) => url === '/api/review/commit')).toHaveLength(0);
    expect(fetchMock.mock.calls).toHaveLength(kallFor);
    expect(screen.queryByText(/Gjennomgang pågår/)).toBeNull();
    expect(knapp('Last opp dokument').hasAttribute('aria-disabled')).toBe(false);
    expect(document.body.textContent).not.toMatch(/Rettet/);
  });

  it('forkasting fra F7 etter et besøk i F1 (indikatoren) virker likt', async () => {
    await tilGjennomgangen();
    fireEvent.click(knapp('← Til årshjulet'));
    fireEvent.click(await screen.findByRole('button', { name: 'Gå til gjennomgangen' }));
    await forkast();
    expect(screen.queryByText(/Gjennomgang pågår/)).toBeNull();
  });

  it('forkasting etter et annet kalenderår enn standard gir F1 i det året, ikke i klokkeåret', async () => {
    const foregaendeAr = () =>
      fireEvent.click(within(screen.getByRole('navigation', { name: 'Kalenderår' })).getAllByRole('button')[0]!);
    const arFor = await tilGjennomgangen(foregaendeAr);
    expect(arFor).toBe('Årshjul 2025');
    await forkast();
    expect((await screen.findByRole('application')).getAttribute('aria-label')).toBe('Årshjul 2025');
  });

  it('forkasting av en gjennomgang startet fra månedsvisningen (F2) gir årsvisning, ikke F2', async () => {
    await tilGjennomgangen(() => {
      fireEvent.click(within(screen.getByRole('application')).getAllByRole('button')[2]!);
      expect(screen.getByRole('navigation', { name: 'Måned' })).toBeTruthy();
    });
    await forkast();
    expect(await screen.findByRole('application')).toBeTruthy();
    expect(screen.queryByRole('navigation', { name: 'Måned' })).toBeNull();
    expect(screen.queryByText(/Gjennomgang pågår/)).toBeNull();
  });

  it('forkasting etter et besøk i en måned og tilbake: ingen måned står igjen som valgt på hjulet', async () => {
    await tilGjennomgangen(() => {
      fireEvent.click(within(screen.getByRole('application')).getAllByRole('button')[2]!);
      fireEvent.click(screen.getByRole('button', { name: /^Til årsvisning/ }));
      // Back in the year view with the month marked, as the visit left it.
      expect(document.querySelector('[aria-label^="Valgt:"]')).not.toBeNull();
    });
    await forkast();
    expect(await screen.findByRole('application')).toBeTruthy();
    expect(document.querySelector('[aria-label^="Valgt:"]')).toBeNull();
    expect(document.body.textContent).not.toMatch(/Valgt: /);
  });
});
