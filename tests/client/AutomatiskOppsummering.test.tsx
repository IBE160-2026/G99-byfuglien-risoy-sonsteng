/**
 * Story 3.11, UX-08: F7 opens F8 by itself when the last unprocessed suggestion is approved or rejected and no
 * approved suggestion has a field that must be fixed. This is the only test file for UX-08, so the change can be
 * reverted as one commit. Fake /api answers, no network (AD-18).
 */
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../client/src/App';
import type { Aktivitet, Aktivitetsforslag } from '../../shared/api';
import { EKSEMPLER, jsonSvar, planSvar } from './planeksempler';

const fetchMock = vi.fn<typeof fetch>();
const KLOKKE = () => new Date(2026, 10, 28, 12, 0);

function forslag(id: number, tittel: string): Aktivitetsforslag {
  const felt = (verdi: string) => ({ verdi, status: 'ok' as const });
  return {
    id,
    tittel: felt(tittel),
    ansvarsomrade: felt('1. tropp'),
    startdato: felt('2026-03-24'),
    sluttdato: felt('2026-03-25'),
    kategori: felt('Ø'),
    merknader: felt(''),
    kildeutdrag: [],
  };
}

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', (input: RequestInfo | URL, init?: RequestInit) =>
    input === '/api/status' ? new Promise<Response>(() => {}) : fetchMock(input, init),
  );
});
afterEach(() => {
  cleanup();
  document.body.replaceChildren();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

/** Calls that could save: everything but the GET of the plan. */
const kall = (url: string) => fetchMock.mock.calls.filter(([u, init]) => u === url && (init?.method ?? 'GET') !== 'GET');

async function tilF7(n = 3) {
  const liste = Array.from({ length: n }, (_, i) => forslag(i + 1, `Forslag${i + 1}`));
  const plan: Aktivitet[] = [...EKSEMPLER];
  fetchMock.mockImplementation((url) => {
    if (url === '/api/analyze') return Promise.resolve(jsonSvar(200, { demoMode: false, forslag: liste }));
    if (url === '/api/review/commit') return Promise.resolve(jsonSvar(200, { aktiviteter: [] }));
    return Promise.resolve(planSvar(plan));
  });
  render(<App klokke={KLOKKE} />);
  await screen.findByRole('application');
  fireEvent.click(screen.getByRole('button', { name: 'Last opp dokument' }));
  fireEvent.change(document.querySelector<HTMLInputElement>('input[type="file"]')!, {
    target: { files: [new File(['x'], 'Ordre_FIKTIV.docx')] },
  });
  fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Analyser dokumentet' }));
  await screen.findByRole('heading', { level: 1, name: 'Gjennomgang – Ordre_FIKTIV.docx' });
}

const godkjenn = () => fireEvent.click(screen.getByRole('button', { name: 'Godkjenn' }));
const avvis = () => fireEvent.click(screen.getByRole('button', { name: 'Avvis' }));
const iF8 = () => screen.queryByRole('heading', { level: 1, name: 'Oppsummering' });
const iF7 = () => screen.queryByRole('heading', { level: 1, name: /^Gjennomgang – / });
const velgForslag = (nr: number) => {
  const liste = within(within(screen.getByRole('region', { name: /^Forslag \(\d+\)$/ })).getByRole('list')).getAllByRole('button');
  fireEvent.click(liste[nr - 1]!);
};

describe('UX-08: automatisk overgang til oppsummering', () => {
  it('åpner F8 når siste ubehandlede forslag godkjennes, med fokus på overskriften og siste handling', async () => {
    await tilF7(2);
    avvis();
    expect(iF8()).toBeNull();
    godkjenn();
    const overskrift = await screen.findByRole('heading', { level: 1, name: 'Oppsummering' });
    expect(document.activeElement).toBe(overskrift);
    expect(iF7()).toBeNull();
    await waitFor(() => expect(screen.getAllByRole('status').map((s) => s.textContent)).toContain('Forslag 2 er godkjent. Alle forslag er behandlet.'));
    expect(document.querySelector('.oppsummering__status')!.textContent).toBe('1 godkjent · 1 avvist');
    expect(screen.getByText('1 aktivitet lagres · 1 forslag forkastes')).toBeTruthy();
    expect(screen.getByText('Gjelder kalenderår: 2026')).toBeTruthy();
    expect(screen.getByText(/Mulige duplikater må du sjekke selv/)).toBeTruthy();
  });

  it('setter inn F8-regionen tom og fyller den etterpå, så siste handling blir lest opp', async () => {
    await tilF7(1);
    // A region that is filled as it is inserted gets no later change; one that is inserted empty does.
    const fyltEtterpa: string[] = [];
    const observator = new MutationObserver((poster) => {
      for (const { target } of poster) {
        if (target instanceof Element && target.matches('.oppsummering [role="status"]')) fyltEtterpa.push(target.textContent ?? '');
      }
    });
    observator.observe(document.body, { childList: true, subtree: true });
    godkjenn();
    await screen.findByText('Forslag 1 er godkjent. Alle forslag er behandlet.');
    observator.disconnect();
    expect(fyltEtterpa).toContain('Forslag 1 er godkjent. Alle forslag er behandlet.');
  });

  it('åpner F8 også når siste handling er «Avvis», og i ikke-lineær rekkefølge', async () => {
    await tilF7(3);
    velgForslag(3);
    godkjenn(); // 3 → wraps to 1
    velgForslag(2);
    avvis();
    expect(iF8()).toBeNull(); // 1 is still unprocessed
    velgForslag(1);
    avvis();
    expect(await screen.findByRole('heading', { level: 1, name: 'Oppsummering' })).toBeTruthy();
  });

  it('åpner ikke F8 før alle er behandlet', async () => {
    await tilF7(3);
    godkjenn();
    avvis();
    expect(iF8()).toBeNull();
    expect(iF7()).not.toBeNull();
  });

  it('alle avvist: F8 viser «0 aktiviteter lagres», og «Fullfør og lagre» lagrer ingenting', async () => {
    await tilF7(2);
    avvis();
    avvis();
    await screen.findByRole('heading', { level: 1, name: 'Oppsummering' });
    expect(document.querySelector('.oppsummering__status')!.textContent).toBe('0 godkjent · 2 avvist');
    expect(screen.getByText('0 aktiviteter lagres · 2 forslag forkastes')).toBeTruthy();
    expect(screen.queryByText(/Gjelder kalenderår/)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Fullfør og lagre' }));
    expect(await screen.findByText('Ingen aktiviteter ble lagret.')).toBeTruthy();
    expect(kall('/api/review/commit')).toHaveLength(0);
    expect(kall('/api/activities')).toHaveLength(0);
  });

  it('godkjent forslag med blokkerende feil: F8 åpnes ikke, og «Gå til oppsummering» er sperret med årsak', async () => {
    await tilF7(2);
    godkjenn(); // 1 approved, 2 active
    velgForslag(1);
    const tittel = screen.getByLabelText(/^Tittel/) as HTMLInputElement;
    tittel.focus();
    fireEvent.change(tittel, { target: { value: '' } });
    velgForslag(2);
    avvis(); // last unprocessed, but approved suggestion 1 has a field that must be fixed
    expect(iF8()).toBeNull();
    const knapp = screen.getByRole('button', { name: 'Gå til oppsummering' });
    expect(knapp.getAttribute('aria-disabled')).toBe('true');
    expect(screen.getByText(/1 godkjent forslag har felt som må rettes/)).toBeTruthy();
    // When the field is fixed, the button works, and F8 still does not open by itself.
    velgForslag(1);
    fireEvent.change(screen.getByLabelText(/^Tittel/), { target: { value: 'Rettet' } });
    expect(iF8()).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Gå til oppsummering' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Oppsummering' })).toBeTruthy();
  });

  it('«Tilbake til gjennomgangen» holder brukeren i F7; omgjøring og redigering åpner ikke F8 igjen, og meldingen vises ikke på nytt', async () => {
    await tilF7(2);
    avvis();
    godkjenn();
    await screen.findByRole('heading', { level: 1, name: 'Oppsummering' });
    fireEvent.click(screen.getByRole('button', { name: 'Tilbake til gjennomgangen' }));
    expect(iF7()).not.toBeNull();
    expect(iF8()).toBeNull();
    expect(screen.queryByText(/Alle forslag er behandlet/)).toBeNull();
    // Change an earlier choice and edit a field: still F7.
    velgForslag(1);
    godkjenn();
    expect(iF8()).toBeNull();
    fireEvent.change(screen.getByLabelText(/^Tittel/), { target: { value: 'Ny tittel' } });
    avvis();
    expect(iF8()).toBeNull();
    expect(iF7()).not.toBeNull();
    // The manual button still works.
    fireEvent.click(screen.getByRole('button', { name: 'Gå til oppsummering' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Oppsummering' })).toBeTruthy();
    expect(screen.queryByText('Forslag 2 er godkjent. Alle forslag er behandlet.')).toBeNull();
  });

  // Written after the implementation (bmad-build 13.12); test first for the fix it guards.
  it('siste handling meldes ikke på nytt etter en mislykket lagring (UX-09)', async () => {
    await tilF7(2);
    avvis();
    godkjenn();
    const melding = 'Forslag 2 er godkjent. Alle forslag er behandlet.';
    await screen.findByText(melding);
    const gammel = fetchMock.getMockImplementation()!;
    fetchMock.mockImplementation((url, init) =>
      url === '/api/review/commit'
        ? Promise.resolve(jsonSvar(500, { code: 'STORE_WRITE_FAILED', message: 'Kunne ikke skrive planen.' }))
        : gammel(url, init),
    );
    fireEvent.click(screen.getByRole('button', { name: 'Fullfør og lagre' }));
    await screen.findByText(/Lagringen mislyktes/);
    expect(screen.queryByText(melding)).toBeNull();
  });

  it('lagrer ingenting før «Fullfør og lagre»: ingen kall til /api/activities eller /api/review/commit', async () => {
    await tilF7(2);
    godkjenn();
    godkjenn();
    await screen.findByRole('heading', { level: 1, name: 'Oppsummering' });
    expect(kall('/api/review/commit')).toHaveLength(0);
    expect(kall('/api/activities')).toHaveLength(0);
  });

  it('en melding fra en tidligere automatisk overgang vises ikke ved manuell åpning etter et besøk i årshjulet', async () => {
    await tilF7(2);
    avvis();
    avvis();
    await screen.findByRole('heading', { level: 1, name: 'Oppsummering' });
    fireEvent.click(screen.getByRole('button', { name: '← Til årshjulet' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Gå til gjennomgangen' }));
    expect(iF7()).not.toBeNull();
    velgForslag(1);
    godkjenn();
    fireEvent.click(screen.getByRole('button', { name: 'Gå til oppsummering' }));
    await screen.findByRole('heading', { level: 1, name: 'Oppsummering' });
    expect(screen.queryByText(/Alle forslag er behandlet/)).toBeNull();
  });
});
