/**
 * Story 3.4: F7 with the suggestion overview, the active suggestion and the
 * source excerpts, read only. The zones are tested in a small harness that holds
 * the review state like App does; the counter, «Skjul»/«Vis alle forslag» and
 * focus are tested through <App> with a fake /api/analyze, since they live in
 * the top bar. Fake suggestions, no network (AD-18).
 */
import { useState } from 'react';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../client/src/App';
import { Gjennomgang } from '../../client/src/analyse/Gjennomgang';
import { Gjennomgangsteller } from '../../client/src/analyse/Gjennomgangsteller';
import { startGjennomgang, type GjennomgangTilstand } from '../../client/src/analyse/gjennomgangstilstand';
import type { Aktivitetsforslag, Feltstatus } from '../../shared/api';
import { EKSEMPLER, jsonSvar, planSvar } from './planeksempler';

afterEach(() => {
  cleanup();
  document.body.replaceChildren();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const felt = (verdi: string, status: Feltstatus = 'ok') => ({ verdi, status });

function forslag(id: number, tittel: string, endringer: Partial<Aktivitetsforslag> = {}): Aktivitetsforslag {
  return {
    id,
    tittel: felt(tittel),
    ansvarsomrade: felt('1. tropp'),
    startdato: felt('2026-03-24'),
    sluttdato: felt('2026-03-25'),
    kategori: felt('Ø'),
    merknader: felt(''),
    kildeutdrag: [{ tekst: `${tittel} gjennomføres 24.03.2026.`, status: 'verifisert' }],
    ...endringer,
  };
}

const VERIFISERT = 'Verifisert – Teksten finnes i dokumentet. Det betyr ikke at forslaget er riktig.';
const IKKE_VERIFISERT = 'Ikke verifisert – Teksten ble ikke funnet i dokumentet. Kontroller forslaget selv.';
const USIKKER = '? Kontroller: Usikker – sammenlign med kildeutdraget';

/** Holds the review state as App does. */
function Ramme({ forslagsliste, filnavn = 'Ordre_FIKTIV.docx' }: { forslagsliste: Aktivitetsforslag[]; filnavn?: string }) {
  const [tilstand, setTilstand] = useState<GjennomgangTilstand>(() =>
    startGjennomgang({ demoMode: false, forslag: forslagsliste }, filnavn),
  );
  return <Gjennomgang tilstand={tilstand} onEndre={(endring) => setTilstand(endring)} />;
}

function vis(forslagsliste: Aktivitetsforslag[], filnavn?: string) {
  return render(<Ramme forslagsliste={forslagsliste} filnavn={filnavn} />);
}

const oversikt = () => screen.getByRole('region', { name: /^Forslag \(\d+\)$/ });
const listeknapper = () => within(within(oversikt()).getByRole('list')).getAllByRole('button');
const aktivtSone = () => screen.getByRole('region', { name: /^Aktivt forslag \d+ av \d+$/ });
const kildeSone = () => screen.getByRole('region', { name: /^Kildeutdrag/ });

/** The value and the field status of one field in the active suggestion, by its label. */
function feltIAktivt(navn: string) {
  const dt = within(aktivtSone()).getByText(navn, { selector: 'dt' });
  return dt.nextElementSibling as HTMLElement;
}

describe('tre soner', () => {
  it('h1 med filnavnet, tre soner og forslag 1 aktivt som standard', () => {
    vis([forslag(1, 'Skytedag'), forslag(2, 'Kurs'), forslag(3, 'Øvelse')], 'Ordre_vinter_FIKTIV.docx');
    expect(screen.getByRole('heading', { level: 1, name: 'Gjennomgang – Ordre_vinter_FIKTIV.docx' })).toBeTruthy();
    expect(screen.getByRole('heading', { level: 2, name: 'Forslag (3)' })).toBeTruthy();
    expect(screen.getByRole('heading', { level: 2, name: 'Aktivt forslag 1 av 3' })).toBeTruthy();
    expect(screen.getByRole('heading', { level: 2, name: 'Kildeutdrag (1)' })).toBeTruthy();
    const [første, andre] = listeknapper();
    expect(første!.getAttribute('aria-current')).toBe('true');
    expect(andre!.hasAttribute('aria-current')).toBe(false);
    // The old line from 3.3b is gone.
    expect(screen.queryByText(/forslag fra/)).toBeNull();
  });

  it('har ingen redigering, handlinger, sortering eller filtrering', () => {
    vis([forslag(1, 'Skytedag'), forslag(2, 'Kurs')]);
    expect(document.querySelector('input, textarea, select')).toBeNull();
    const knapper = screen.getAllByRole('button').map((k) => k.textContent);
    for (const navn of ['Godkjenn', 'Avvis', 'Til årshjulet', 'Sorter', 'Filtrer']) {
      expect(knapper.some((k) => k?.includes(navn))).toBe(false);
    }
    expect(screen.queryByRole('combobox')).toBeNull();
    expect(screen.queryByRole('searchbox')).toBeNull();
  });
});

describe('forslagsoversikten', () => {
  it('nummer og tittel, og behandlingsstatus på linje 2', () => {
    vis([forslag(1, 'Skytedag'), forslag(2, 'Kurs')]);
    const [første, andre] = listeknapper();
    expect(første!.querySelector('.forslagsoversikt__navn')!.textContent).toBe('1. Skytedag');
    expect(andre!.querySelector('.forslagsoversikt__navn')!.textContent).toBe('2. Kurs');
    expect(første!.querySelector('.forslagsoversikt__behandling')!.textContent).toBe('Aktiv · Ubehandlet');
    expect(andre!.querySelector('.forslagsoversikt__behandling')!.textContent).toBe('Ubehandlet');
  });

  it('alle tre behandlingsstatusene vises på riktig forslag, og telleren teller hver for seg', () => {
    // Ids out of order, so a mix-up of id and position is caught too.
    const liste = [forslag(7, 'Skytedag'), forslag(3, 'Kurs'), forslag(5, 'Øvelse')];
    const tilstand: GjennomgangTilstand = {
      ...startGjennomgang({ demoMode: false, forslag: liste }, 'Ordre_FIKTIV.docx'),
      behandling: { 7: 'godkjent', 3: 'avvist', 5: 'ubehandlet' },
    };
    render(<Gjennomgang tilstand={tilstand} onEndre={() => {}} />);
    const ord = listeknapper().map((k) => k.querySelector('.forslagsoversikt__behandling')!.textContent);
    expect(ord).toEqual(['Aktiv · Godkjent', 'Avvist', 'Ubehandlet']);

    render(<Gjennomgangsteller behandling={tilstand.behandling} />);
    expect(screen.getByRole('status').textContent).toBe('Godkjent 1 · Avvist 1 · Ubehandlet 1');
    cleanup();
    // Different counts in each slot, so swapping two of them is caught.
    render(<Gjennomgangsteller behandling={{ 1: 'avvist', 2: 'ubehandlet', 3: 'avvist', 4: 'ubehandlet', 5: 'ubehandlet', 6: 'godkjent' }} />);
    expect(screen.getByRole('status').textContent).toBe('Godkjent 1 · Avvist 2 · Ubehandlet 3');
  });

  it('nummeret er posisjonen i listen, ikke id-en', () => {
    vis([forslag(7, 'Skytedag'), forslag(3, 'Kurs')]);
    expect(listeknapper().map((k) => k.querySelector('.forslagsoversikt__navn')!.textContent)).toEqual([
      '1. Skytedag',
      '2. Kurs',
    ]);
    expect(screen.getByRole('heading', { name: 'Aktivt forslag 1 av 2' })).toBeTruthy();
  });

  it('tydelig tekst når tittelen mangler', () => {
    vis([forslag(1, 'Skytedag'), forslag(2, '', { tittel: felt('', 'manglende') })]);
    expect(listeknapper()[1]!.querySelector('.forslagsoversikt__navn')!.textContent).toBe('2. (tittel mangler)');
  });

  it('den aktive knappen har «Aktiv» i navnet og aktiv-markeringen, aldri bare farge', () => {
    vis([forslag(1, 'Skytedag'), forslag(2, 'Kurs')]);
    const [første, andre] = listeknapper();
    expect(første!.textContent).toContain('Aktiv');
    expect(første!.className).toContain('forslagsoversikt__forslag--aktiv');
    expect(andre!.textContent).not.toContain('Aktiv');
    expect(andre!.className).not.toContain('forslagsoversikt__forslag--aktiv');
  });

  it.each([
    ['ingen problemer', {}, []],
    ['blokkerende felt', { sluttdato: felt('2026-03-20', 'ugyldig'), ansvarsomrade: felt('', 'manglende') }, ['! 2 må rettes']],
    ['usikkert felt', { kategori: felt('U', 'usikker') }, ['? Usikker']],
    [
      'ett utdrag ikke verifisert',
      {
        kildeutdrag: [
          { tekst: 'a', status: 'verifisert' as const },
          { tekst: 'b', status: 'ikke verifisert' as const },
        ],
      },
      ['Kilde ikke verifisert'],
    ],
    ['ingen utdrag', { kildeutdrag: [] }, ['Ingen kilde']],
  ] as const)('problemmerker: %s', (_navn, endringer, merker) => {
    vis([forslag(1, 'Skytedag', endringer as Partial<Aktivitetsforslag>)]);
    const vist = [...listeknapper()[0]!.querySelectorAll('.forslagsoversikt__merke')].map((m) => m.textContent);
    expect(vist).toEqual(merker);
  });

  it('merkene har tekst og rammetype per type (gråtoner)', () => {
    vis([
      forslag(1, 'Skytedag', {
        sluttdato: felt('2026-03-20', 'ugyldig'),
        kategori: felt('U', 'usikker'),
        kildeutdrag: [{ tekst: 'b', status: 'ikke verifisert' }],
      }),
    ]);
    const merker = [...listeknapper()[0]!.querySelectorAll('.forslagsoversikt__merke')];
    expect(merker.map((m) => [m.textContent, m.className])).toEqual([
      ['! 1 må rettes', 'forslagsoversikt__merke forslagsoversikt__merke--ma-rettes'],
      ['? Usikker', 'forslagsoversikt__merke forslagsoversikt__merke--usikker'],
      ['Kilde ikke verifisert', 'forslagsoversikt__merke forslagsoversikt__merke--kilde'],
    ]);
  });
});

describe('tastatur i oversikten', () => {
  it('ett tabulatorstopp; pil ned/opp flytter fokus uten å gå rundt', () => {
    vis([forslag(1, 'A'), forslag(2, 'B'), forslag(3, 'C')]);
    const knapper = listeknapper();
    expect(knapper.map((k) => k.tabIndex)).toEqual([0, -1, -1]);
    knapper[0]!.focus();
    fireEvent.keyDown(knapper[0]!, { key: 'ArrowUp' });
    expect(document.activeElement).toBe(knapper[0]);
    fireEvent.keyDown(knapper[0]!, { key: 'ArrowDown' });
    expect(document.activeElement).toBe(knapper[1]);
    expect(listeknapper().map((k) => k.tabIndex)).toEqual([-1, 0, -1]);
    fireEvent.keyDown(knapper[1]!, { key: 'ArrowDown' });
    fireEvent.keyDown(knapper[2]!, { key: 'ArrowDown' });
    expect(document.activeElement).toBe(knapper[2]);
    fireEvent.keyDown(knapper[2]!, { key: 'ArrowUp' });
    expect(document.activeElement).toBe(knapper[1]);
    // Moving the focus does not make a suggestion active.
    expect(screen.getByRole('heading', { name: 'Aktivt forslag 1 av 3' })).toBeTruthy();
  });

  it('pil ned hindrer at siden ruller', () => {
    vis([forslag(1, 'A'), forslag(2, 'B')]);
    const [første] = listeknapper();
    første!.focus();
    expect(fireEvent.keyDown(første!, { key: 'ArrowDown' })).toBe(false);
  });

  it('klikk (og dermed Enter/Space på knappen) gjør forslaget aktivt; fokus blir på knappen', () => {
    vis([forslag(1, 'A'), forslag(2, 'B'), forslag(3, 'C')]);
    // Native buttons: Enter and Space give a click in the browser.
    expect(listeknapper().every((k) => k.tagName === 'BUTTON' && k.getAttribute('type') === 'button')).toBe(true);
    const tredje = listeknapper()[2]!;
    tredje.focus();
    fireEvent.click(tredje);
    expect(screen.getByRole('heading', { name: 'Aktivt forslag 3 av 3' })).toBeTruthy();
    expect(listeknapper()[2]!.getAttribute('aria-current')).toBe('true');
    expect(listeknapper()[0]!.hasAttribute('aria-current')).toBe(false);
    expect(document.activeElement).toBe(listeknapper()[2]);
    expect(listeknapper().map((k) => k.tabIndex)).toEqual([-1, -1, 0]);
    // In any order.
    fireEvent.click(listeknapper()[0]!);
    expect(screen.getByRole('heading', { name: 'Aktivt forslag 1 av 3' })).toBeTruthy();
  });
});

describe('det aktive forslaget', () => {
  it('alle feltene, dato som dd.mm.åååå og kategori med navn', () => {
    vis([forslag(1, 'Skytedag', { kategori: felt('Ø'), startdato: felt('2026-03-24'), sluttdato: felt('2027-01-08') })]);
    expect(within(aktivtSone()).getAllByRole('term').map((t) => t.textContent)).toEqual([
      'Tittel',
      'Startdato',
      'Sluttdato',
      'Kategori',
      'Ansvarsområde',
      'Merknader',
    ]);
    expect(feltIAktivt('Tittel').textContent).toBe('Skytedag');
    expect(feltIAktivt('Startdato').textContent).toBe('24.03.2026');
    expect(feltIAktivt('Sluttdato').textContent).toBe('08.01.2027');
    expect(feltIAktivt('Kategori').textContent).toBe('Ø – Øvelser og oppdrag');
    expect(feltIAktivt('Ansvarsområde').textContent).toBe('1. tropp');
    expect(feltIAktivt('Merknader').textContent).toBe('Ingen merknader');
  });

  it('en ugyldig dato vises uendret sammen med feltstatusen', () => {
    vis([forslag(1, 'Skytedag', { startdato: felt('2026-02-30', 'ugyldig') })]);
    const start = feltIAktivt('Startdato');
    expect(start.querySelector('.aktivt-forslag__verdi')!.textContent).toBe('2026-02-30');
    expect(start.textContent).toContain('! Må rettes: Ugyldig – datoen må være en ekte dato skrevet som dd.mm.åååå');
  });

  it('merknader med bevarte avsnitt som ren tekst', () => {
    const merknad = 'Oppmøte kl. 0800.\n\nHusk hørselvern.';
    vis([forslag(1, 'Skytedag', { merknader: felt(merknad) })]);
    const verdi = feltIAktivt('Merknader').querySelector('.aktivt-forslag__verdi')!;
    expect(verdi.textContent).toBe(merknad);
    expect(verdi.className).toContain('aktivt-forslag__verdi--merknader');
  });

  it('blokkerende felt: heltrukket ramme og «! Må rettes:» med årsaken fra valider()', () => {
    vis([forslag(1, 'Skytedag', { sluttdato: felt('2026-03-20', 'ugyldig') })]);
    const slutt = feltIAktivt('Sluttdato');
    expect(slutt.querySelector('.aktivt-forslag__ramme--blokkerende')).toBeTruthy();
    expect(slutt.querySelector('.aktivt-forslag__ramme--usikker')).toBeNull();
    expect(within(slutt).getByText('! Må rettes: Ugyldig – sluttdato er før startdato')).toBeTruthy();
    expect(slutt.querySelector('.aktivt-forslag__verdi')!.textContent).toBe('20.03.2026');
  });

  it('manglende felt: tomt med «! Må rettes: Mangler – …»', () => {
    vis([forslag(1, 'Skytedag', { ansvarsomrade: felt('', 'manglende') })]);
    const ansvar = feltIAktivt('Ansvarsområde');
    expect(ansvar.querySelector('.aktivt-forslag__verdi')!.textContent).toBe('');
    expect(within(ansvar).getByText('! Må rettes: Mangler – ansvarsområde er ikke fylt ut')).toBeTruthy();
  });

  it('uten «–» når valider() ikke gir samme status', () => {
    vis([forslag(1, 'Skytedag', { tittel: felt('Skytedag', 'ugyldig') })]);
    expect(within(feltIAktivt('Tittel')).getByText('! Må rettes: Ugyldig')).toBeTruthy();
  });

  it('lang merknad: hele teksten og «N tegn for mye»', () => {
    const merknad = 'a'.repeat(5_000) + 'b'.repeat(12);
    vis([forslag(1, 'Skytedag', { merknader: felt(merknad, 'ugyldig') })]);
    const merk = feltIAktivt('Merknader');
    expect(merk.querySelector('.aktivt-forslag__verdi')!.textContent).toBe(merknad);
    expect(
      within(merk).getByText(
        '! Må rettes: Ugyldig – 12 tegn for mye. Kort ned teksten eller fjern merknaden. Teksten forkortes ikke automatisk.',
      ),
    ).toBeTruthy();
  });

  it('usikkert felt: stiplet ramme og «? Kontroller:»', () => {
    vis([forslag(1, 'Skytedag', { kategori: felt('U', 'usikker') })]);
    const kategori = feltIAktivt('Kategori');
    expect(kategori.querySelector('.aktivt-forslag__ramme--usikker')).toBeTruthy();
    expect(kategori.querySelector('.aktivt-forslag__ramme--blokkerende')).toBeNull();
    expect(within(kategori).getByText(USIKKER)).toBeTruthy();
    expect(within(kategori).queryByText(/Må rettes/)).toBeNull();
  });

  it('felt som er ok, har verken ramme eller melding', () => {
    vis([forslag(1, 'Skytedag')]);
    expect(aktivtSone().querySelector('.aktivt-forslag__ramme--blokkerende, .aktivt-forslag__ramme--usikker')).toBeNull();
    expect(within(aktivtSone()).queryByText(/Må rettes|Kontroller/)).toBeNull();
  });

  it('tittel mangler: «(tittel mangler)» som verdi, med feltstatusen', () => {
    vis([forslag(1, '', { tittel: felt('', 'manglende') })]);
    const tittel = feltIAktivt('Tittel');
    expect(tittel.querySelector('.aktivt-forslag__verdi')!.textContent).toBe('(tittel mangler)');
    expect(within(tittel).getByText('! Må rettes: Mangler – tittel er ikke fylt ut')).toBeTruthy();
  });

  it('viser det forslaget som er aktivt', () => {
    vis([forslag(1, 'Skytedag'), forslag(2, 'Kurs', { kildeutdrag: [] })]);
    fireEvent.click(listeknapper()[1]!);
    expect(feltIAktivt('Tittel').textContent).toBe('Kurs');
    expect(within(kildeSone()).getByText('Mangler')).toBeTruthy();
  });
});

describe('kildeutdrag', () => {
  it('«Kildeutdrag (K)» og ett kort per utdrag med verifiseringstekst, ved siden av feltene', () => {
    vis([
      forslag(1, 'Skytedag', {
        kildeutdrag: [
          { tekst: 'Skytedag for troppen tirsdag 24. mars.', status: 'verifisert' },
          { tekst: 'Skyting avsluttes 20. mars.', status: 'ikke verifisert' },
        ],
      }),
    ]);
    expect(within(kildeSone()).getByRole('heading', { level: 2, name: 'Kildeutdrag (2)' })).toBeTruthy();
    const kort = within(kildeSone()).getAllByRole('article');
    expect(kort).toHaveLength(2);
    expect(within(kort[0]!).getByRole('heading', { level: 3, name: 'Utdrag 1' })).toBeTruthy();
    expect(within(kort[0]!).getByText(VERIFISERT)).toBeTruthy();
    expect(within(kort[0]!).getByText('Skytedag for troppen tirsdag 24. mars.')).toBeTruthy();
    expect(kort[0]!.className).toContain('kildeutdragskort--verifisert');
    expect(within(kort[1]!).getByRole('heading', { level: 3, name: 'Utdrag 2' })).toBeTruthy();
    expect(within(kort[1]!).getByText(IKKE_VERIFISERT)).toBeTruthy();
    expect(kort[1]!.className).toContain('kildeutdragskort--ikke-verifisert');
    // Shown at the same time as the fields.
    expect(aktivtSone()).toBeTruthy();
    expect(listeknapper()[0]!.textContent).toContain('Kilde ikke verifisert');
  });

  it('bruker aldri ordene «korrekt» eller «bekreftet»', () => {
    vis([
      forslag(1, 'Skytedag', {
        kildeutdrag: [
          { tekst: 'a', status: 'verifisert' },
          { tekst: 'b', status: 'ikke verifisert' },
        ],
      }),
    ]);
    expect(document.body.textContent).not.toMatch(/korrekt|bekreftet/i);
  });

  it('uten utdrag viser sonen «Mangler» og forslaget har «Ingen kilde»', () => {
    vis([forslag(1, 'Skytedag', { kildeutdrag: [] })]);
    expect(within(kildeSone()).getByText('Mangler')).toBeTruthy();
    expect(within(kildeSone()).queryAllByRole('article')).toHaveLength(0);
    expect(listeknapper()[0]!.textContent).toContain('Ingen kilde');
  });
});

describe('ren tekst', () => {
  it('HTML i felt, merknader og utdrag vises bokstavelig', () => {
    const ondt = ['<b>fet</b>', '<script>alert(1)</script>', '<a href="https://example.invalid">lenke</a>'];
    vis([
      forslag(1, ondt[0]!, {
        ansvarsomrade: felt(ondt[2]!),
        merknader: felt(ondt.join('\n')),
        kildeutdrag: ondt.map((tekst) => ({ tekst, status: 'verifisert' as const })),
      }),
    ]);
    expect(document.body.querySelector('b, script, a, img, i, iframe')).toBeNull();
    expect(feltIAktivt('Tittel').textContent).toBe(ondt[0]);
    expect(feltIAktivt('Ansvarsområde').textContent).toBe(ondt[2]);
    expect(feltIAktivt('Merknader').textContent).toBe(ondt.join('\n'));
    for (const tekst of ondt) expect(within(kildeSone()).getByText(tekst)).toBeTruthy();
  });
});

describe('gjennom App: teller, skjul/vis og fokus', () => {
  const fetchMock = vi.fn<typeof fetch>();
  const KLOKKE = () => new Date(2026, 10, 28, 12, 0);

  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal('fetch', (input: RequestInfo | URL, init?: RequestInit) =>
      input === '/api/status' ? new Promise<Response>(() => {}) : fetchMock(input, init),
    );
  });

  async function tilF7(forslagsliste: Aktivitetsforslag[], demoMode = false) {
    fetchMock.mockImplementation((url) =>
      Promise.resolve(url === '/api/analyze' ? jsonSvar(200, { demoMode, forslag: forslagsliste }) : planSvar(EKSEMPLER)),
    );
    render(<App klokke={KLOKKE} />);
    await screen.findByRole('application');
    fireEvent.click(screen.getByRole('button', { name: 'Last opp dokument' }));
    const fil = new File(['x'], 'Ordre_FIKTIV.docx');
    fireEvent.change(document.querySelector<HTMLInputElement>('input[type="file"]')!, { target: { files: [fil] } });
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Analyser dokumentet' }));
    return screen.findByRole('heading', { level: 1, name: 'Gjennomgang – Ordre_FIKTIV.docx' });
  }

  const toppfelt = () => screen.getByRole('banner');
  const skjul = () => within(oversikt()).getByRole('button', { name: 'Skjul' });
  const visAlle = () => within(toppfelt()).getByRole('button', { name: /^Vis alle forslag/ });

  it('telleren står i toppfeltet: «Godkjent 0 · Avvist 0 · Ubehandlet M» ved start', async () => {
    await tilF7([forslag(1, 'A'), forslag(2, 'B'), forslag(3, 'C')]);
    expect(within(toppfelt()).getByText('Godkjent 0 · Avvist 0 · Ubehandlet 3')).toBeTruthy();
  });

  it('fokus på h1 etter F6', async () => {
    const h1 = await tilF7([forslag(1, 'A')]);
    await waitFor(() => expect(document.activeElement).toBe(h1));
  });

  it('demo-merket står i toppfeltet i F7', async () => {
    await tilF7([forslag(1, 'A')], true);
    expect(within(toppfelt()).getByText(/DEMO-MODUS/)).toBeTruthy();
  });

  it('«Skjul» gir «Vis alle forslag (M)» i toppfeltet med fokus; valget huskes; «Vis alle» gir oversikten tilbake', async () => {
    await tilF7([forslag(1, 'A'), forslag(2, 'B'), forslag(3, 'C')]);
    expect(skjul().getAttribute('aria-expanded')).toBe('true');
    expect(within(toppfelt()).queryByRole('button', { name: /^Vis alle forslag/ })).toBeNull();

    fireEvent.click(listeknapper()[1]!);
    fireEvent.click(skjul());
    expect(screen.queryByRole('region', { name: /^Forslag/ })).toBeNull();
    expect(visAlle().textContent).toBe('Vis alle forslag (3)');
    expect(visAlle().getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(visAlle());
    expect(screen.getByRole('main').querySelector('.gjennomgang__soner--to')).toBeTruthy();
    // Still the same active suggestion and counter.
    expect(screen.getByRole('heading', { name: 'Aktivt forslag 2 av 3' })).toBeTruthy();
    expect(within(toppfelt()).getByText('Godkjent 0 · Avvist 0 · Ubehandlet 3')).toBeTruthy();

    fireEvent.click(visAlle());
    expect(oversikt()).toBeTruthy();
    expect(screen.getByRole('main').querySelector('.gjennomgang__soner--tre')).toBeTruthy();
    expect(within(toppfelt()).queryByRole('button', { name: /^Vis alle forslag/ })).toBeNull();
    // Focus goes to the active suggestion's button.
    expect(document.activeElement).toBe(listeknapper()[1]);
    expect(listeknapper().map((k) => k.tabIndex)).toEqual([-1, 0, -1]);
  });

  it('skjult forblir skjult etter at et annet forslag er aktivert og oversikten skjules igjen', async () => {
    await tilF7([forslag(1, 'A'), forslag(2, 'B')]);
    fireEvent.click(skjul());
    fireEvent.click(visAlle());
    fireEvent.click(listeknapper()[1]!);
    fireEvent.click(skjul());
    // The state lives in App and outlives re-rendering of the zones.
    await act(async () => {
      await new Promise((r) => setTimeout(r, 0));
    });
    expect(screen.queryByRole('region', { name: /^Forslag/ })).toBeNull();
    expect(visAlle()).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Aktivt forslag 2 av 2' })).toBeTruthy();
  });

  it('aktivering fra listen holder fokus på listeknappen', async () => {
    await tilF7([forslag(1, 'A'), forslag(2, 'B')]);
    const andre = listeknapper()[1]!;
    andre.focus();
    fireEvent.click(andre);
    await act(async () => {
      await new Promise((r) => setTimeout(r, 0));
    });
    expect(document.activeElement).toBe(listeknapper()[1]);
  });
});
