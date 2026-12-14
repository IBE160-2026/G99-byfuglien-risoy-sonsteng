/**
 * Story 3.4 and 3.5: F7 with the suggestion overview, the active suggestion and
 * the source excerpts. In 3.5 the active suggestion is a form with «Godkjenn»
 * and «Avvis». The zones are tested in a small harness that holds the review
 * state like App does; the counter, «Skjul»/«Vis alle forslag» and focus are
 * tested through <App> with a fake /api/analyze, since they live in the top
 * bar. Fake suggestions, no network (AD-18).
 */
import { useState } from 'react';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../client/src/App';
import { Gjennomgang } from '../../client/src/analyse/Gjennomgang';
import { Gjennomgangsteller } from '../../client/src/analyse/Gjennomgangsteller';
import { startGjennomgang, type GjennomgangTilstand } from '../../client/src/analyse/gjennomgangstilstand';
import type { Aktivitetsforslag, Feltstatus } from '../../shared/api';
import { usikkerTekst, type Feltnavn } from '../../shared/valider';
import { EKSEMPLER, jsonSvar, planSvar } from './planeksempler';

const statustekst = () => document.querySelector('.gjennomgangsteller__tekst')?.textContent ?? null;

const IDAG = '2026-11-28';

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
const USIKKER = (felt: Feltnavn) => `? ${usikkerTekst(felt)}`;

/** Holds the review state as App does. `behandling` overrides the start state. */
function Ramme({
  forslagsliste,
  filnavn = 'Ordre_FIKTIV.docx',
  behandling,
}: {
  forslagsliste: Aktivitetsforslag[];
  filnavn?: string;
  behandling?: GjennomgangTilstand['behandling'];
}) {
  const [tilstand, setTilstand] = useState<GjennomgangTilstand>(() => {
    const t = startGjennomgang({ demoMode: false, forslag: forslagsliste }, filnavn);
    return behandling ? { ...t, behandling } : t;
  });
  return <Gjennomgang tilstand={tilstand} idag={IDAG} onEndre={(endring) => setTilstand(endring)} onForkast={() => {}} />;
}

function vis(forslagsliste: Aktivitetsforslag[], filnavn?: string, behandling?: GjennomgangTilstand['behandling']) {
  return render(<Ramme forslagsliste={forslagsliste} filnavn={filnavn} behandling={behandling} />);
}

const oversikt = () => screen.getByRole('region', { name: /^Forslag \(\d+\)$/ });
const listeknapper = () => within(within(oversikt()).getByRole('list')).getAllByRole('button');
const aktivtSone = () => screen.getByRole('region', { name: /^Aktivt forslag \d+ av \d+$/ });
const kildeSone = () => screen.getByRole('region', { name: /^Kildeutdrag/ });

const ETIKETT = {
  Tittel: 'Tittel (obligatorisk)',
  Startdato: 'Startdato (obligatorisk)',
  Sluttdato: 'Sluttdato (obligatorisk)',
  Kategori: 'Kategori (obligatorisk)',
  Ansvarsområde: 'Ansvarsområde (obligatorisk)',
  Merknader: 'Merknader (valgfritt)',
} as const;
type Feltetikett = keyof typeof ETIKETT;

/** The control of one field in the active suggestion, by its label. */
const kontroll = (navn: Feltetikett) =>
  within(aktivtSone()).getByLabelText(ETIKETT[navn]) as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
/** The field group (label, control, messages) of one field. */
const feltgruppe = (navn: Feltetikett) => kontroll(navn).closest('.felt-gruppe') as HTMLElement;

/** Types into a field and leaves it, as a user does. */
function skrivOgForlat(navn: Feltetikett, verdi: string) {
  const k = kontroll(navn);
  k.focus();
  fireEvent.change(k, { target: { value: verdi } });
  // Leaving to the heading of the zone, which has no message of its own.
  act(() => (within(aktivtSone()).getByRole('heading', { level: 2 }) as HTMLElement).focus());
}

const godkjennKnapp = () => within(aktivtSone()).getByRole('button', { name: 'Godkjenn' });
const avvisKnapp = () => within(aktivtSone()).getByRole('button', { name: 'Avvis' });
const behandlingsord = (i: number) => listeknapper()[i]!.querySelector('.forslagsoversikt__behandling')!.textContent;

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

  it('3.5: én «Godkjenn» og én «Avvis», ingen «godkjenn alle», «Til årshjulet», sortering eller filtrering', () => {
    vis([forslag(1, 'Skytedag'), forslag(2, 'Kurs')]);
    const knapper = screen.getAllByRole('button').map((k) => k.textContent ?? '');
    expect(knapper.filter((k) => k === 'Godkjenn')).toHaveLength(1);
    expect(knapper.filter((k) => k === 'Avvis')).toHaveLength(1);
    expect(knapper.some((k) => /alle|Til årshjulet|Sorter|Filtrer/i.test(k))).toBe(false);
    expect(screen.queryByRole('searchbox')).toBeNull();
    // The only select is the category of the active suggestion.
    expect(screen.getAllByRole('combobox')).toEqual([kontroll('Kategori')]);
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
    render(<Gjennomgang tilstand={tilstand} idag={IDAG} onEndre={() => {}} onForkast={() => {}} />);
    const ord = listeknapper().map((k) => k.querySelector('.forslagsoversikt__behandling')!.textContent);
    expect(ord).toEqual(['Aktiv · Godkjent', 'Avvist', 'Ubehandlet']);

    cleanup();
    render(<Gjennomgangsteller behandling={tilstand.behandling} />);
    expect(statustekst()).toBe('1 godkjent · 1 avvist · 1 ubehandlet · 2 av 3 behandlet');
    cleanup();
    // Different counts in each slot, so swapping two of them is caught.
    render(<Gjennomgangsteller behandling={{ 1: 'avvist', 2: 'ubehandlet', 3: 'avvist', 4: 'ubehandlet', 5: 'ubehandlet', 6: 'godkjent' }} />);
    expect(statustekst()).toBe('1 godkjent · 2 avvist · 3 ubehandlet · 3 av 6 behandlet');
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
  it('3.5: feltene fra F4 med etiketter, dato som dd.mm.åååå og kategori som nedtrekksliste', () => {
    vis([forslag(1, 'Skytedag', { kategori: felt('Ø'), startdato: felt('2026-03-24'), sluttdato: felt('2027-01-08') })]);
    expect(kontroll('Tittel').value).toBe('Skytedag');
    expect(kontroll('Startdato').value).toBe('24.03.2026');
    expect(kontroll('Sluttdato').value).toBe('08.01.2027');
    const kategori = kontroll('Kategori') as HTMLSelectElement;
    expect(kategori.tagName).toBe('SELECT');
    expect(kategori.value).toBe('Ø');
    expect(kategori.selectedOptions[0]!.textContent).toBe('Ø – Øvelser og oppdrag');
    // The nine categories and the empty choice, nothing else.
    expect(kategori.options).toHaveLength(10);
    expect(kontroll('Ansvarsområde').value).toBe('1. tropp');
    expect(kontroll('Merknader').value).toBe('');
    expect(within(feltgruppe('Merknader')).getByText(/^0 tegn/)).toBeTruthy();
    // Date picker for each date.
    expect(within(aktivtSone()).getByRole('button', { name: 'Åpne datovelger for startdato' })).toBeTruthy();
    expect(within(aktivtSone()).getByRole('button', { name: 'Åpne datovelger for sluttdato' })).toBeTruthy();
  });

  it('3.5: en ugyldig KI-dato vises uendret med «! Må rettes»', () => {
    vis([forslag(1, 'Skytedag', { startdato: felt('2026-02-30', 'ugyldig') })]);
    expect(kontroll('Startdato').value).toBe('2026-02-30');
    expect(within(feltgruppe('Startdato')).getByText('! Ugyldig startdato – angi en gyldig dato (dd.mm.åååå).')).toBeTruthy();
    expect(godkjennKnapp().getAttribute('aria-disabled')).toBe('true');
  });

  it('3.5: merknader med bevarte avsnitt', () => {
    const merknad = 'Oppmøte kl. 0800.\n\nHusk hørselvern.';
    vis([forslag(1, 'Skytedag', { merknader: felt(merknad) })]);
    expect(kontroll('Merknader').value).toBe(merknad);
  });

  it('3.5: blokkerende felt: heltrukket ramme og «! Må rettes:» med årsaken fra valider()', () => {
    vis([forslag(1, 'Skytedag', { sluttdato: felt('2026-03-20', 'ugyldig') })]);
    const slutt = feltgruppe('Sluttdato');
    expect(slutt.querySelector('.felt-gruppe__ramme--feil')).toBeTruthy();
    expect(slutt.querySelector('.felt-gruppe__ramme--usikker')).toBeNull();
    expect(within(slutt).getByText('! Sluttdato kan ikke være før startdato.')).toBeTruthy();
    expect(kontroll('Sluttdato').value).toBe('20.03.2026');
    expect(kontroll('Sluttdato').getAttribute('aria-invalid')).toBe('true');
  });

  it('3.5: manglende felt: tomt med «! …»', () => {
    vis([forslag(1, 'Skytedag', { ansvarsomrade: felt('', 'manglende') })]);
    expect(kontroll('Ansvarsområde').value).toBe('');
    expect(within(feltgruppe('Ansvarsområde')).getByText('! Manglende ansvarsområde – fyll inn.')).toBeTruthy();
  });

  it('3.5: uten «–» når bare KI-statusen sier «manglende»', () => {
    vis([forslag(1, 'Skytedag', { tittel: felt('Skytedag', 'manglende') })]);
    expect(within(feltgruppe('Tittel')).getByText('! Manglende tittel – fyll inn.')).toBeTruthy();
  });

  it('3.5: KI-merknad på 5 001 tegn: uforkortet, «1 tegn over grensen», blokkerer; gyldig ved 5 000 og tom', () => {
    const merknad = 'a'.repeat(5_001);
    vis([forslag(1, 'Skytedag', { merknader: felt(merknad, 'ugyldig') })]);
    const merk = kontroll('Merknader');
    expect(merk.value).toBe(merknad);
    expect(merk.hasAttribute('maxlength')).toBe(false);
    expect(document.querySelector('[maxlength]')).toBeNull();
    expect(within(feltgruppe('Merknader')).getByText(/^1 tegn over grensen/)).toBeTruthy();
    expect(
      within(feltgruppe('Merknader')).getByText(
        '! Merknaden er 1 tegn for lang – kort ned eller fjern den. Den forkortes ikke automatisk.',
      ),
    ).toBeTruthy();
    expect(godkjennKnapp().getAttribute('aria-disabled')).toBe('true');

    skrivOgForlat('Merknader', 'a'.repeat(5_000));
    expect(within(feltgruppe('Merknader')).queryByText(/^! /)).toBeNull();
    expect(godkjennKnapp().hasAttribute('aria-disabled')).toBe(false);
    skrivOgForlat('Merknader', '');
    expect(godkjennKnapp().hasAttribute('aria-disabled')).toBe(false);
  });

  it('3.5: usikkert felt: stiplet ramme og «? Kontroller:», som beskriver feltet', () => {
    vis([forslag(1, 'Skytedag', { kategori: felt('Ø', 'usikker') })]);
    const kategori = feltgruppe('Kategori');
    expect(kategori.querySelector('.felt-gruppe__ramme--usikker')).toBeTruthy();
    expect(kategori.querySelector('.felt-gruppe__ramme--feil')).toBeNull();
    const melding = within(kategori).getByText(USIKKER('kategori'));
    expect(kontroll('Kategori').getAttribute('aria-describedby')).toContain(melding.id);
    expect(within(kategori).queryByText(/^! /)).toBeNull();
  });

  it('felt som er ok, har verken ramme eller melding', () => {
    vis([forslag(1, 'Skytedag')]);
    expect(aktivtSone().querySelector('.felt-gruppe__ramme--feil, .felt-gruppe__ramme--usikker')).toBeNull();
    expect(within(aktivtSone()).queryByText(/^[!?] /)).toBeNull();
    expect(within(aktivtSone()).queryByRole('group', { name: /felt må rettes/ })).toBeNull();
  });

  it('3.5: tittel mangler: tomt felt med feltstatusen; oversikten viser «(tittel mangler)»', () => {
    vis([forslag(1, '', { tittel: felt('', 'manglende') })]);
    expect(kontroll('Tittel').value).toBe('');
    expect(within(feltgruppe('Tittel')).getByText('! Manglende tittel – fyll inn.')).toBeTruthy();
    expect(listeknapper()[0]!.querySelector('.forslagsoversikt__navn')!.textContent).toBe('1. (tittel mangler)');
  });

  it('viser det forslaget som er aktivt', () => {
    vis([forslag(1, 'Skytedag'), forslag(2, 'Kurs', { kildeutdrag: [] })]);
    fireEvent.click(listeknapper()[1]!);
    expect(kontroll('Tittel').value).toBe('Kurs');
    expect(within(kildeSone()).getByText('Mangler')).toBeTruthy();
  });
});

describe('redigering (3.5)', () => {
  it('redigering av et usikkert felt fjerner «? Kontroller», stiplet ramme og «? Usikker» med en gang', () => {
    vis([forslag(1, 'Skytedag', { ansvarsomrade: felt('1. tropp', 'usikker') })]);
    expect(listeknapper()[0]!.textContent).toContain('? Usikker');
    fireEvent.change(kontroll('Ansvarsområde'), { target: { value: '2. tropp' } });
    expect(within(feltgruppe('Ansvarsområde')).queryByText(USIKKER('ansvarsomrade'))).toBeNull();
    expect(feltgruppe('Ansvarsområde').querySelector('.felt-gruppe__ramme--usikker')).toBeNull();
    expect(listeknapper()[0]!.textContent).not.toContain('? Usikker');
  });

  it('review: listen følger redigert tittel, og en tittel med bare mellomrom er «(tittel mangler)»', () => {
    vis([forslag(1, 'Skytedag')]);
    skrivOgForlat('Tittel', 'Nytt navn');
    expect(listeknapper()[0]!.querySelector('.forslagsoversikt__navn')!.textContent).toBe('1. Nytt navn');
    skrivOgForlat('Tittel', '   ');
    expect(listeknapper()[0]!.querySelector('.forslagsoversikt__navn')!.textContent).toBe('1. (tittel mangler)');
  });

  it('review: «! Må rettes» for et endret felt venter til feltet er forlatt, men «Godkjenn» er sperret med en gang', () => {
    vis([forslag(1, 'Skytedag')]);
    kontroll('Tittel').focus();
    fireEvent.change(kontroll('Tittel'), { target: { value: '' } });
    expect(within(feltgruppe('Tittel')).queryByText(/^! /)).toBeNull();
    expect(godkjennKnapp().getAttribute('aria-disabled')).toBe('true');
    // The summary names the same field as the reason under «Godkjenn».
    expect(within(aktivtSone()).getByRole('group', { name: /felt må rettes/ })).toBeTruthy();
    expect(within(aktivtSone()).getByText(/Kan ikke godkjennes ennå: Tittel må rettes./)).toBeTruthy();
    act(() => (within(aktivtSone()).getByRole('heading', { level: 2 }) as HTMLElement).focus());
    expect(within(feltgruppe('Tittel')).getByText(/^! Manglende tittel/)).toBeTruthy();
  });

  it.each(['Startdato', 'Sluttdato', 'Merknader'] as const)(
    'review: usikker %s har stiplet ramme og «? Kontroller», som beskriver feltet',
    (navn) => {
      const nokkel = { Startdato: 'startdato', Sluttdato: 'sluttdato', Merknader: 'merknader' }[navn] as Feltnavn;
      vis([forslag(1, 'Skytedag', { [nokkel]: felt(nokkel === 'merknader' ? 'Husk lue' : '2026-03-24', 'usikker') })]);
      const gruppe = feltgruppe(navn);
      expect(gruppe.querySelector('.felt-gruppe__ramme--usikker')).toBeTruthy();
      const melding = within(gruppe).getByText(USIKKER(nokkel));
      expect(kontroll(navn).getAttribute('aria-describedby')).toContain(melding.id);
    },
  );

  it('review: en KI-dato som ikke er ISO (ugyldig), er fortsatt «! Må rettes» og blokkerer «Godkjenn»', () => {
    vis([forslag(1, 'Skytedag', { startdato: felt('24.03.2026', 'ugyldig') })]);
    expect(kontroll('Startdato').value).toBe('24.03.2026');
    expect(within(feltgruppe('Startdato')).getByText(/Ugyldig startdato/)).toBeTruthy();
    expect(godkjennKnapp().getAttribute('aria-disabled')).toBe('true');
    // A date the user types is canonical again.
    skrivOgForlat('Startdato', '25.03.2026');
    expect(godkjennKnapp().getAttribute('aria-disabled')).toBeNull();
  });

  it('tilbake til KI-verdien gir «? Kontroller» tilbake', () => {
    vis([forslag(1, 'Skytedag', { ansvarsomrade: felt('1. tropp', 'usikker') })]);
    fireEvent.change(kontroll('Ansvarsområde'), { target: { value: '2. tropp' } });
    fireEvent.change(kontroll('Ansvarsområde'), { target: { value: '1. tropp' } });
    expect(within(feltgruppe('Ansvarsområde')).getByText(USIKKER('ansvarsomrade'))).toBeTruthy();
  });

  it('en tom verdi er «! Må rettes» med årsak når feltet forlates', () => {
    vis([forslag(1, 'Skytedag', { tittel: felt('Skytedag', 'usikker') })]);
    skrivOgForlat('Tittel', '');
    expect(within(feltgruppe('Tittel')).getByText('! Manglende tittel – fyll inn.')).toBeTruthy();
    expect(within(feltgruppe('Tittel')).queryByText(USIKKER('tittel'))).toBeNull();
  });

  it('avhengig dato: rettet startdato fjerner «sluttdato er før startdato», og merket teller én mindre', () => {
    vis([forslag(1, 'Skytedag', { sluttdato: felt('2026-03-20', 'ugyldig'), ansvarsomrade: felt('', 'manglende') })]);
    expect(listeknapper()[0]!.textContent).toContain('! 2 må rettes');
    skrivOgForlat('Startdato', '19.03.2026');
    expect(within(feltgruppe('Sluttdato')).queryByText(/Sluttdato kan ikke være før startdato/)).toBeNull();
    expect(listeknapper()[0]!.textContent).toContain('! 1 må rettes');
  });

  it('uferdig dato blir stående ved bytte av forslag, og «Godkjenn» er sperret', () => {
    vis([forslag(1, 'Skytedag'), forslag(2, 'Kurs')]);
    skrivOgForlat('Startdato', '12.0');
    fireEvent.click(listeknapper()[1]!);
    expect(kontroll('Startdato').value).toBe('24.03.2026');
    fireEvent.click(listeknapper()[0]!);
    expect(kontroll('Startdato').value).toBe('12.0');
    expect(godkjennKnapp().getAttribute('aria-disabled')).toBe('true');
    expect(within(aktivtSone()).getByText('Kan ikke godkjennes ennå: Startdato må rettes.')).toBeTruthy();
    fireEvent.click(godkjennKnapp());
    expect(behandlingsord(0)).toBe('Aktiv · Ubehandlet');
  });

  it('alle felt kan endres også i godkjente og avviste forslag', () => {
    vis([forslag(1, 'Skytedag'), forslag(2, 'Kurs')], undefined, { 1: 'godkjent', 2: 'avvist' });
    for (const i of [0, 1]) {
      fireEvent.click(listeknapper()[i]!);
      for (const navn of Object.keys(ETIKETT) as Feltetikett[]) {
        expect(kontroll(navn).hasAttribute('readonly')).toBe(false);
        expect(kontroll(navn).hasAttribute('aria-disabled')).toBe(false);
      }
    }
  });
});

describe('godkjenne og avvise (3.5)', () => {
  it('sperret «Godkjenn» har synlig årsak knyttet til knappen, og klikk gjør ingenting', () => {
    vis([forslag(1, 'Skytedag', { sluttdato: felt('2026-03-20', 'ugyldig'), ansvarsomrade: felt('', 'manglende') })]);
    const knapp = godkjennKnapp();
    expect(knapp.getAttribute('aria-disabled')).toBe('true');
    const arsak = document.getElementById(knapp.getAttribute('aria-describedby')!)!;
    expect(arsak.textContent).toBe('Kan ikke godkjennes ennå: Sluttdato og Ansvarsområde må rettes.');
    fireEvent.click(knapp);
    expect(behandlingsord(0)).toBe('Aktiv · Ubehandlet');
    expect(avvisKnapp().hasAttribute('aria-disabled')).toBe(false);
  });

  it('feiloppsummering øverst med lenker som flytter fokus til feltet', () => {
    vis([forslag(1, 'Skytedag', { sluttdato: felt('2026-03-20', 'ugyldig'), ansvarsomrade: felt('', 'manglende') })]);
    const oppsummering = within(aktivtSone()).getByRole('group', { name: '! 2 felt må rettes før godkjenning:' });
    const lenker = within(oppsummering).getAllByRole('link');
    expect(lenker.map((l) => l.textContent)).toEqual(['Sluttdato', 'Ansvarsområde']);
    fireEvent.click(lenker[1]!);
    expect(document.activeElement).toBe(kontroll('Ansvarsområde'));
    fireEvent.click(lenker[0]!);
    expect(document.activeElement).toBe(kontroll('Sluttdato'));
    // At the top of the active suggestion, before the fields.
    expect(oppsummering.compareDocumentPosition(kontroll('Tittel')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('årsaken oppdateres når et felt rettes', () => {
    vis([forslag(1, 'Skytedag', { sluttdato: felt('2026-03-20', 'ugyldig'), ansvarsomrade: felt('', 'manglende') })]);
    skrivOgForlat('Ansvarsområde', '2. tropp');
    expect(within(aktivtSone()).getByText('Kan ikke godkjennes ennå: Sluttdato må rettes.')).toBeTruthy();
    skrivOgForlat('Sluttdato', '25.03.2026');
    expect(godkjennKnapp().hasAttribute('aria-disabled')).toBe(false);
    expect(within(aktivtSone()).queryByText(/Kan ikke godkjennes/)).toBeNull();
  });

  it('godkjenning med usikkert felt og kilde som ikke er verifisert', () => {
    vis([
      forslag(1, 'Skytedag', {
        kategori: felt('Ø', 'usikker'),
        kildeutdrag: [{ tekst: 'x', status: 'ikke verifisert' }],
      }),
      forslag(2, 'Kurs', { kildeutdrag: [] }),
    ]);
    fireEvent.click(godkjennKnapp());
    expect(behandlingsord(0)).toBe('Godkjent');
    // And without any excerpt.
    fireEvent.click(godkjennKnapp());
    expect(behandlingsord(1)).toBe('Aktiv · Godkjent');
  });

  it('avvisning uten dialog, også fra godkjent; omgjøring tilbake krever gyldige felt', () => {
    vis([forslag(1, 'Skytedag')]);
    fireEvent.click(avvisKnapp());
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.queryByRole('alertdialog')).toBeNull();
    expect(behandlingsord(0)).toBe('Aktiv · Avvist');

    skrivOgForlat('Tittel', '');
    fireEvent.click(godkjennKnapp());
    expect(behandlingsord(0)).toBe('Aktiv · Avvist');
    skrivOgForlat('Tittel', 'Skytedag');
    fireEvent.click(godkjennKnapp());
    expect(behandlingsord(0)).toBe('Aktiv · Godkjent');
    fireEvent.click(avvisKnapp());
    expect(behandlingsord(0)).toBe('Aktiv · Avvist');
  });

  it('et godkjent forslag som blir ugyldig, forblir godkjent med «! 1 må rettes» i oversikten', () => {
    vis([forslag(1, 'Skytedag'), forslag(2, 'Kurs')]);
    fireEvent.click(godkjennKnapp());
    fireEvent.click(listeknapper()[0]!);
    skrivOgForlat('Tittel', '');
    expect(behandlingsord(0)).toBe('Aktiv · Godkjent');
    expect(listeknapper()[0]!.textContent).toContain('! 1 må rettes');
  });

  it('videregang: kunngjøring, neste ubehandlede blir aktivt, og fokus på overskriften', async () => {
    vis([forslag(1, 'A'), forslag(2, 'B'), forslag(3, 'C'), forslag(4, 'D')], undefined, {
      1: 'ubehandlet',
      2: 'ubehandlet',
      3: 'avvist',
      4: 'ubehandlet',
    });
    fireEvent.click(listeknapper()[1]!);
    fireEvent.click(godkjennKnapp());
    const overskrift = screen.getByRole('heading', { level: 2, name: 'Aktivt forslag 4 av 4' });
    expect(document.activeElement).toBe(overskrift);
    await waitFor(() => expect(screen.getByText('Forslag 2 er godkjent.').getAttribute('role')).toBe('status'));
    expect(behandlingsord(1)).toBe('Godkjent');
    expect(screen.queryByText('Alle forslag er behandlet.')).toBeNull();
  });

  it('ingen igjen: det gjeldende forblir aktivt, «Alle forslag er behandlet.» vises, og fokus på overskriften', async () => {
    vis([forslag(1, 'A'), forslag(2, 'B')], undefined, { 1: 'avvist', 2: 'ubehandlet' });
    fireEvent.click(listeknapper()[1]!);
    fireEvent.click(avvisKnapp());
    const overskrift = screen.getByRole('heading', { level: 2, name: 'Aktivt forslag 2 av 2' });
    expect(document.activeElement).toBe(overskrift);
    await waitFor(() => expect(screen.getByRole('status').textContent).toBe('Forslag 2 er avvist. Alle forslag er behandlet.'));
  });

  it('sender ingen kall, verken til /api/activities eller /api/review/commit', async () => {
    const spion = vi.fn<typeof fetch>(() => new Promise<Response>(() => {}));
    vi.stubGlobal('fetch', spion);
    vis([forslag(1, 'A', { tittel: felt('A', 'usikker') }), forslag(2, 'B')]);
    skrivOgForlat('Tittel', 'Ny');
    skrivOgForlat('Startdato', '12.0');
    skrivOgForlat('Startdato', '23.03.2026');
    fireEvent.click(godkjennKnapp());
    fireEvent.click(avvisKnapp());
    fireEvent.click(listeknapper()[0]!);
    fireEvent.click(avvisKnapp());
    await act(async () => {
      await new Promise((r) => setTimeout(r, 0));
    });
    expect(spion).not.toHaveBeenCalled();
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
  it('3.5: HTML i felt, merknader og utdrag vises bokstavelig', () => {
    const ondt = ['<b>fet</b>', '<script>alert(1)</script>', '<a href="https://example.invalid">lenke</a>'];
    vis([
      forslag(1, ondt[0]!, {
        ansvarsomrade: felt(ondt[2]!),
        merknader: felt(ondt.join('\n')),
        kildeutdrag: ondt.map((tekst) => ({ tekst, status: 'verifisert' as const })),
      }),
    ]);
    expect(document.body.querySelector('b, script, a:not(.feiloppsummering__lenke), img, i, iframe')).toBeNull();
    expect(kontroll('Tittel').value).toBe(ondt[0]);
    expect(kontroll('Ansvarsområde').value).toBe(ondt[2]);
    expect(kontroll('Merknader').value).toBe(ondt.join('\n'));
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

  it('statusoversikten står under overskriften (P08): «✓ 0 godkjent · ✕ 0 avvist · ○ M ubehandlet · 0 av M behandlet» ved start', async () => {
    await tilF7([forslag(1, 'A'), forslag(2, 'B'), forslag(3, 'C')]);
    expect(statustekst()).toBe('0 godkjent · 0 avvist · 3 ubehandlet · 0 av 3 behandlet');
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
    expect(statustekst()).toBe('0 godkjent · 0 avvist · 3 ubehandlet · 0 av 3 behandlet');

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

  it('3.5: valg oppdaterer telleren, fokus går til overskriften, og ingen kall til lagrings-API-ene', async () => {
    await tilF7([forslag(1, 'A'), forslag(2, 'B'), forslag(3, 'C')]);
    fireEvent.click(within(aktivtSone()).getByRole('button', { name: 'Godkjenn' }));
    expect(statustekst()).toBe('1 godkjent · 0 avvist · 2 ubehandlet · 1 av 3 behandlet');
    expect(document.activeElement).toBe(screen.getByRole('heading', { level: 2, name: 'Aktivt forslag 2 av 3' }));
    fireEvent.click(within(aktivtSone()).getByRole('button', { name: 'Avvis' }));
    expect(statustekst()).toBe('1 godkjent · 1 avvist · 1 ubehandlet · 2 av 3 behandlet');
    await waitFor(() => expect(screen.getByText('Forslag 2 er avvist.')).toBeTruthy());
    const kall = fetchMock.mock.calls.map(([url, init]) => ({ url: String(url), metode: init?.method ?? 'GET' }));
    expect(kall.filter(({ url }) => url.startsWith('/api/review/commit'))).toEqual([]);
    expect(kall.filter(({ url, metode }) => url.startsWith('/api/activities') && metode !== 'GET')).toEqual([]);
  });

  // Verification test, written after the implementation (bmad-build 13.12).
  it('P05: «Neste» lagrer ingenting og åpner ikke F8', async () => {
    await tilF7([forslag(1, 'A'), forslag(2, 'B')]);
    const kallFor = fetchMock.mock.calls.length;
    for (const nr of [2, 1, 2]) {
      fireEvent.click(within(aktivtSone()).getByRole('button', { name: 'Neste' }));
      expect(screen.getByRole('heading', { level: 2, name: `Aktivt forslag ${nr} av 2` })).toBeTruthy();
    }
    expect(screen.queryByRole('heading', { level: 1, name: 'Oppsummering' })).toBeNull();
    expect(statustekst()).toBe('0 godkjent · 0 avvist · 2 ubehandlet · 0 av 2 behandlet');
    expect(fetchMock.mock.calls.length).toBe(kallFor);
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

describe('3.5 review 2026-12-13: datovelger og museslipp i F7', () => {
  const startvelgerknapp = () => within(aktivtSone()).getByRole('button', { name: 'Åpne datovelger for startdato' });
  const startvelger = () => within(aktivtSone()).queryByRole('group', { name: 'Datovelger for startdato' });

  it('datovelgeren åpner på dagens dato, og et valg setter feltet og låser opp «Godkjenn»', () => {
    vis([forslag(1, 'Skytedag', { startdato: felt('', 'manglende'), sluttdato: felt('2026-12-05') })]);
    expect(godkjennKnapp().getAttribute('aria-disabled')).toBe('true');
    startvelgerknapp().focus();
    fireEvent.click(startvelgerknapp());
    expect(startvelger()).not.toBeNull();
    // `idag` reaches the picker from the harness: today is marked and has focus.
    const idag = within(startvelger()!).getByRole('button', { name: '28. november 2026' });
    expect(idag.getAttribute('aria-current')).toBe('date');
    expect(document.activeElement).toBe(idag);
    fireEvent.click(within(startvelger()!).getByRole('button', { name: '24. november 2026' }));
    expect(kontroll('Startdato').value).toBe('24.11.2026');
    expect(godkjennKnapp().getAttribute('aria-disabled')).not.toBe('true');
  });

  it('en åpen datovelger følger ikke med til neste forslag', () => {
    vis([forslag(1, 'A'), forslag(2, 'B')]);
    fireEvent.click(startvelgerknapp());
    expect(startvelger()).not.toBeNull();
    fireEvent.click(listeknapper()[1]!);
    expect(screen.getByRole('heading', { level: 2, name: 'Aktivt forslag 2 av 2' })).toBeTruthy();
    expect(startvelger()).toBeNull();
  });

  it('meldingen om et forlatt felt kommer først når museknappen slippes, og klikket treffer', async () => {
    vis([forslag(1, 'Skytedag')]);
    const tittel = kontroll('Tittel');
    tittel.focus();
    fireEvent.change(tittel, { target: { value: '' } });
    const annet = kontroll('Ansvarsområde');
    fireEvent.mouseDown(annet, { buttons: 1 });
    act(() => annet.focus());
    // Leaving the field with the button held must not move the content yet.
    expect(within(feltgruppe('Tittel')).queryByText(/Manglende tittel/)).toBeNull();
    fireEvent.mouseUp(annet);
    fireEvent.click(annet);
    expect(within(feltgruppe('Tittel')).queryByText(/Manglende tittel/)).toBeNull();
    await act(() => new Promise<void>((ferdig) => setTimeout(ferdig, 0)));
    expect(within(feltgruppe('Tittel')).getByText(/Manglende tittel/)).toBeTruthy();
    expect(document.activeElement).toBe(annet);
  });
});

  });
});

describe('Story 3.11: behandlingsstatus, avviste forslag og knapper (UX-04, UX-05, UX-06)', () => {
  const MED_FEIL = (id: number, tittel: string) =>
    forslag(id, tittel, { sluttdato: felt('', 'manglende'), kildeutdrag: [{ tekst: 'x', status: 'ikke verifisert' }] });

  it('UX-04: status vises med ikon (skjult for skjermleser), tekst og tokenklasse', () => {
    vis([forslag(1, 'A'), forslag(2, 'B'), forslag(3, 'C')], undefined, { 1: 'godkjent', 2: 'avvist', 3: 'ubehandlet' });
    const typer = ['godkjent', 'avvist', 'ubehandlet'];
    listeknapper().forEach((k, i) => {
      const status = k.querySelector('.forslagsoversikt__behandling')!;
      expect(status.classList.contains(`behandlingsstatus--${typer[i]}`)).toBe(true);
      expect(status.querySelector('svg[aria-hidden="true"]')).not.toBeNull();
      expect(status.textContent!.trim().length).toBeGreaterThan(0);
    });
  });

  it('UX-04: statuslinjen i aktivt forslag har ikon og tekst', () => {
    vis([forslag(1, 'A')]);
    const linje = aktivtSone().querySelector('.aktivt-forslag__behandling')!;
    expect(linje.textContent).toBe('Status: Ubehandlet');
    expect(linje.classList.contains('behandlingsstatus--ubehandlet')).toBe(true);
    expect(linje.querySelector('svg[aria-hidden="true"]')).not.toBeNull();
    fireEvent.click(avvisKnapp());
    expect(aktivtSone().querySelector('.aktivt-forslag__behandling')!.textContent).toBe('Status: Avvist');
  });

  it('UX-05: avvist forslag viser ingen problemmerker i oversikten, men ubehandlet og godkjent beholder dem', () => {
    vis([MED_FEIL(1, 'A'), MED_FEIL(2, 'B'), MED_FEIL(3, 'C')], undefined, { 1: 'avvist', 2: 'godkjent', 3: 'ubehandlet' });
    const merker = (i: number) => [...listeknapper()[i]!.querySelectorAll('.forslagsoversikt__merke')].map((m) => m.textContent);
    expect(merker(0)).toEqual([]);
    expect(merker(1)).toEqual(['! 1 må rettes', 'Kilde ikke verifisert']);
    expect(merker(2)).toEqual(['! 1 må rettes', 'Kilde ikke verifisert']);
  });

  it('UX-05: også «Ingen kilde» og «? Usikker» skjules for avvist', () => {
    vis([forslag(1, 'A', { kildeutdrag: [], kategori: felt('Ø', 'usikker') }), forslag(2, 'B')], undefined, { 1: 'ubehandlet', 2: 'ubehandlet' });
    expect(listeknapper()[0]!.querySelectorAll('.forslagsoversikt__merke')).toHaveLength(2);
    fireEvent.click(avvisKnapp());
    expect(listeknapper()[0]!.querySelectorAll('.forslagsoversikt__merke')).toHaveLength(0);
  });

  it('UX-05: detaljvisningen viser feltstatus for avvist forslag, og «Godkjenn» er sperret til feilen er rettet', () => {
    vis([MED_FEIL(1, 'A'), forslag(2, 'B')], undefined, { 1: 'avvist', 2: 'ubehandlet' });
    expect(listeknapper()[0]!.querySelectorAll('.forslagsoversikt__merke')).toHaveLength(0);
    expect(feltgruppe('Sluttdato').textContent).toContain('! ');
    expect(godkjennKnapp().getAttribute('aria-disabled')).toBe('true');
    fireEvent.click(godkjennKnapp());
    expect(behandlingsord(0)).toBe('Aktiv · Avvist');
    expect(within(aktivtSone()).getByText(/Kan ikke godkjennes ennå: Sluttdato må rettes\./)).toBeTruthy();
  });

  it('UX-06: «Godkjenn» er grønn bekreftknapp med ikon, «Avvis» rød variant med ikon, begge med uendret navn', () => {
    vis([forslag(1, 'A')]);
    expect(godkjennKnapp().classList.contains('button--bekreft')).toBe(true);
    expect(godkjennKnapp().classList.contains('button--primary')).toBe(false);
    expect(avvisKnapp().classList.contains('button--avvis')).toBe(true);
    expect(avvisKnapp().classList.contains('button--secondary')).toBe(false);
    for (const k of [godkjennKnapp(), avvisKnapp()]) {
      expect(k.querySelector('svg[aria-hidden="true"]')).not.toBeNull();
      expect(k.getAttribute('type')).toBe('button');
    }
  });

  it('UX-06: sperret «Godkjenn» er fortsatt aria-disabled med synlig årsak knyttet til knappen', () => {
    vis([MED_FEIL(1, 'A')]);
    const k = godkjennKnapp();
    expect(k.getAttribute('aria-disabled')).toBe('true');
    const arsak = document.getElementById(k.getAttribute('aria-describedby')!)!;
    expect(arsak.textContent).toMatch(/^Kan ikke godkjennes ennå/);
    expect(avvisKnapp().hasAttribute('aria-disabled')).toBe(false);
  });
});

describe('Story 3.11: UX-07 automatisk navigering og UX-09 én melding', () => {
  const liste = () => [1, 2, 3, 4, 5].map((i) => forslag(i, `F${i}`));
  const aktivNr = () => screen.getByRole('heading', { level: 2, name: /^Aktivt forslag \d+ av \d+$/ }).textContent;

  it('UX-07: forslag behandlet i ikke-lineær rekkefølge gir neste ubehandlede etter det gjeldende, ellers det første', () => {
    vis(liste());
    fireEvent.click(listeknapper()[2]!); // jump to 3
    fireEvent.click(godkjennKnapp());
    expect(aktivNr()).toBe('Aktivt forslag 4 av 5');
    fireEvent.click(listeknapper()[4]!); // jump to 5
    fireEvent.click(avvisKnapp());
    expect(aktivNr()).toBe('Aktivt forslag 1 av 5'); // wraps to the first unprocessed
    fireEvent.click(avvisKnapp());
    expect(aktivNr()).toBe('Aktivt forslag 2 av 5');
    fireEvent.click(godkjennKnapp());
    expect(aktivNr()).toBe('Aktivt forslag 4 av 5');
  });

  it('UX-07: omgjøring av et tidligere valg går videre til neste ubehandlede, ikke til forslaget etter det omgjorte', () => {
    vis(liste());
    fireEvent.click(godkjennKnapp()); // 1 → 2
    fireEvent.click(godkjennKnapp()); // 2 → 3
    fireEvent.click(listeknapper()[0]!); // back to 1
    fireEvent.click(avvisKnapp()); // changes 1 to rejected
    expect(behandlingsord(0)).toBe('Avvist');
    expect(aktivNr()).toBe('Aktivt forslag 3 av 5');
  });

  it('UX-07: når ingen er ubehandlet, blir det gjeldende stående, også ved omgjøring', () => {
    vis([forslag(1, 'A'), forslag(2, 'B')]);
    fireEvent.click(godkjennKnapp());
    fireEvent.click(avvisKnapp());
    expect(aktivNr()).toMatch(/Aktivt forslag 2 av/);
    fireEvent.click(listeknapper()[0]!);
    fireEvent.click(avvisKnapp());
    expect(aktivNr()).toMatch(/Aktivt forslag 1 av/);
  });

  it('UX-09: hver handling gir én synlig melding som også er live-region, uten egen «alle behandlet»-linje', async () => {
    vis([forslag(1, 'A'), forslag(2, 'B')]);
    fireEvent.click(godkjennKnapp());
    await waitFor(() => expect(screen.getByRole('status').textContent).toBe('Forslag 1 er godkjent.'));
    expect(screen.getAllByText(/Forslag 1 er godkjent/)).toHaveLength(1);
    fireEvent.click(avvisKnapp());
    await waitFor(() => expect(screen.getByRole('status').textContent).toBe('Forslag 2 er avvist. Alle forslag er behandlet.'));
    expect(screen.getAllByText(/Alle forslag er behandlet/)).toHaveLength(1);
    expect(screen.getAllByRole('status')).toHaveLength(1);
    expect(document.querySelector('.gjennomgang__alle-behandlet')).toBeNull();
  });
});

describe('Story 3.11 sluttjustering P04: usikkerhetsmerket i oversikten etter godkjenning', () => {
  const USIKKER_FORSLAG = (id: number, tittel: string) =>
    forslag(id, tittel, { kategori: felt('Ø', 'usikker'), kildeutdrag: [{ tekst: 'x', status: 'ikke verifisert' }] });
  const merker = (i: number) => [...listeknapper()[i]!.querySelectorAll('.forslagsoversikt__merke')].map((m) => m.textContent);

  it('ubehandlet forslag viser «? Usikker»; godkjent viser det ikke, men beholder kildemerket', () => {
    vis([USIKKER_FORSLAG(1, 'A'), USIKKER_FORSLAG(2, 'B')], undefined, { 1: 'ubehandlet', 2: 'godkjent' });
    expect(merker(0)).toEqual(['? Usikker', 'Kilde ikke verifisert']);
    expect(merker(1)).toEqual(['Kilde ikke verifisert']);
  });

  it('å godkjenne forslaget fjerner merket fra oversikten', () => {
    vis([USIKKER_FORSLAG(1, 'A'), forslag(2, 'B')]);
    expect(merker(0)).toContain('? Usikker');
    fireEvent.click(godkjennKnapp());
    expect(behandlingsord(0)).toBe('Godkjent');
    expect(merker(0)).not.toContain('? Usikker');
  });

  it('detaljvisningen beholder den opprinnelige usikkerheten for godkjent forslag (FR-21), og godkjent forslag kan omgjøres', () => {
    vis([USIKKER_FORSLAG(1, 'A'), forslag(2, 'B')]);
    fireEvent.click(godkjennKnapp());
    fireEvent.click(listeknapper()[0]!);
    expect(feltgruppe('Kategori').textContent).toContain(USIKKER('kategori'));
    fireEvent.click(avvisKnapp());
    expect(behandlingsord(0)).toBe('Avvist');
  });

  it('manglende felt på et godkjent forslag skjules ikke: «! 1 må rettes» står og fullføring forblir sperret', () => {
    const t = forslag(1, 'A', { kategori: felt('Ø', 'usikker'), sluttdato: felt('', 'manglende') });
    vis([t, forslag(2, 'B')], undefined, { 1: 'godkjent', 2: 'ubehandlet' });
    expect(merker(0)).toContain('! 1 må rettes');
    expect(merker(0)).not.toContain('? Usikker');
  });
});

describe('Story 3.11 sluttjustering P05: «Neste»-knappen', () => {
  const liste = () => [1, 2, 3, 4].map((i) => forslag(i, `F${i}`));
  const aktivNr = () => screen.getByRole('heading', { level: 2, name: /^Aktivt forslag \d+ av \d+$/ }).textContent;
  const nesteKnapp = () => within(aktivtSone()).getByRole('button', { name: 'Neste' });

  it('står etter «Godkjenn» og «Avvis», som nøytral sekundærknapp med chevron (SVG, skjult for skjermleser)', () => {
    vis(liste());
    const knapper = [...aktivtSone().querySelectorAll('.aktivt-forslag__handlinger button')].map((b) => b.textContent);
    expect(knapper).toEqual(['Godkjenn', 'Avvis', 'Neste']);
    expect(nesteKnapp().classList.contains('button--secondary')).toBe(true);
    expect(nesteKnapp().classList.contains('button--bekreft')).toBe(false);
    expect(nesteKnapp().getAttribute('type')).toBe('button');
    expect(nesteKnapp().querySelector('svg[aria-hidden="true"]')).not.toBeNull();
    expect(nesteKnapp().getAttribute('aria-disabled')).toBeNull();
  });

  it('går til neste ubehandlede uten å endre status, og forslaget forblir ubehandlet', () => {
    vis(liste());
    fireEvent.click(nesteKnapp());
    expect(aktivNr()).toBe('Aktivt forslag 2 av 4');
    expect(listeknapper().map((_, i) => behandlingsord(i))).toEqual(['Ubehandlet', 'Aktiv · Ubehandlet', 'Ubehandlet', 'Ubehandlet']);
    expect(screen.getByText('Status: Ubehandlet')).toBeTruthy();
  });

  it('hopper over behandlede forslag og fortsetter fra begynnelsen av listen', () => {
    vis(liste(), undefined, { 1: 'ubehandlet', 2: 'godkjent', 3: 'avvist', 4: 'ubehandlet' });
    fireEvent.click(listeknapper()[0]!);
    fireEvent.click(nesteKnapp());
    expect(aktivNr()).toBe('Aktivt forslag 4 av 4');
    fireEvent.click(nesteKnapp());
    expect(aktivNr()).toBe('Aktivt forslag 1 av 4');
  });

  it('beholder redigeringer i forslaget man forlater', () => {
    vis(liste());
    skrivOgForlat('Tittel', 'Endret tittel');
    fireEvent.click(nesteKnapp());
    expect(listeknapper()[0]!.textContent).toContain('Endret tittel');
    fireEvent.click(listeknapper()[0]!);
    expect((kontroll('Tittel') as HTMLInputElement).value).toBe('Endret tittel');
  });

  it('er utilgjengelig med synlig årsak når det aktive er det eneste ubehandlede, og gjør da ingenting', () => {
    vis([forslag(1, 'A'), forslag(2, 'B')], undefined, { 1: 'ubehandlet', 2: 'godkjent' });
    const k = nesteKnapp();
    expect(k.getAttribute('aria-disabled')).toBe('true');
    const arsak = document.getElementById(k.getAttribute('aria-describedby')!)!;
    expect(arsak.textContent).toBe('Ingen andre ubehandlede forslag.');
    fireEvent.click(k);
    expect(aktivNr()).toBe('Aktivt forslag 1 av 2');
    expect(behandlingsord(0)).toBe('Aktiv · Ubehandlet');
  });

  it('er utilgjengelig når alle er behandlet, og et behandlet forslag er aktivt', () => {
    vis([forslag(1, 'A'), forslag(2, 'B')], undefined, { 1: 'godkjent', 2: 'avvist' });
    expect(nesteKnapp().getAttribute('aria-disabled')).toBe('true');
  });

  it('tømmer meldingen om forrige valg (gjelder et annet forslag nå) uten ny kunngjøring, og gir fokus til overskriften for det nye aktive forslaget', async () => {
    vis(liste());
    fireEvent.click(godkjennKnapp());
    await waitFor(() => expect(screen.getByRole('status').textContent).toBe('Forslag 1 er godkjent.'));
    fireEvent.click(nesteKnapp());
    expect(screen.getByRole('status').textContent).toBe('');
    expect(statustekst()).toContain('1 godkjent');
    expect(aktivNr()).toBe('Aktivt forslag 3 av 4');
    expect(document.activeElement).toBe(screen.getByRole('heading', { level: 2, name: 'Aktivt forslag 3 av 4' }));
  });
});

describe('Story 3.11 sluttjustering P08: kompakt toppfelt med statusoversikt og fremdriftslinje', () => {
  const css = readFileSync(path.resolve(import.meta.dirname, '../../client/src/analyse/Gjennomgang.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const liste = (n: number) => Array.from({ length: n }, (_, i) => forslag(i + 1, `F${i + 1}`));
  const deler = () => [...document.querySelectorAll('.gjennomgangsteller__del')] as HTMLElement[];
  const grow = (el: Element) => Number((el as HTMLElement).style.flexGrow);

  it('overskrift og dokumentnavn er skilt: navnet er sekundært med dokumentikon, og navnet på overskriften er uendret', () => {
    vis(liste(1), 'Ordre_FIKTIV.docx');
    const h1 = screen.getByRole('heading', { level: 1, name: 'Gjennomgang – Ordre_FIKTIV.docx' });
    expect(h1.querySelector('.gjennomgang__tittel')!.textContent).toBe('Gjennomgang');
    const dokument = h1.querySelector('.gjennomgang__dokument')!;
    expect(dokument.textContent).toBe('Ordre_FIKTIV.docx');
    expect(dokument.querySelector('svg[aria-hidden="true"]')).not.toBeNull();
    expect(h1.getAttribute('tabindex')).toBe('-1');
  });

  it('«Gjennomgang» i overskriften har sidetittelstilen (funn fra kodegjennomgang)', () => {
    vis(liste(1));
    expect(screen.getByRole('heading', { level: 1 }).querySelector('.gjennomgang__tittel')!.classList.contains('page-title')).toBe(true);
  });

  it('statusoversikten står rett under overskriften og før meldingen, med ikon og tekst for alle tre statuser og «N av M behandlet»', () => {
    vis(liste(3), undefined, { 1: 'godkjent', 2: 'avvist', 3: 'ubehandlet' });
    const h1 = screen.getByRole('heading', { level: 1 });
    const teller = document.querySelector('.gjennomgangsteller')!;
    const melding = document.querySelector('.gjennomgang__kunngjoring')!;
    expect(h1.compareDocumentPosition(teller) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(teller.compareDocumentPosition(melding) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(statustekst()).toBe('1 godkjent · 1 avvist · 1 ubehandlet · 2 av 3 behandlet');
    const deltekst = [...teller.querySelectorAll('.behandlingsstatus')];
    expect(deltekst.map((d) => d.className.match(/behandlingsstatus--(\w+)/)![1])).toEqual(['godkjent', 'avvist', 'ubehandlet']);
    for (const d of deltekst) expect(d.querySelector('svg[aria-hidden="true"]')).not.toBeNull();
  });

  it.each([
    ['ingen behandlet', undefined, [0, 0, 4], '0 av 4 behandlet'],
    ['delvis behandlet', { 1: 'godkjent', 2: 'avvist', 3: 'avvist', 4: 'ubehandlet' } as const, [1, 2, 1], '3 av 4 behandlet'],
    ['alle behandlet', { 1: 'godkjent', 2: 'godkjent', 3: 'avvist', 4: 'avvist' } as const, [2, 2, 0], '4 av 4 behandlet'],
  ])('fremdriftslinjen tegnes fra de samme tellingene: %s', (_navn, behandling, [g, a, u], antall) => {
    vis(liste(4), undefined, behandling);
    expect(statustekst()).toContain(antall);
    const typer = deler().map((d) => d.className.match(/del--(\w+)/)![1]);
    expect(typer).toEqual(['godkjent', 'avvist', 'ubehandlet'].filter((_, i) => [g!, a!, u!][i]! > 0));
    expect(deler().map(grow)).toEqual([g!, a!, u!].filter((n) => n > 0));
  });

  it('fremdriftslinjen oppdateres når et forslag behandles, og er skjult for skjermleser', () => {
    vis(liste(2));
    expect(deler().map(grow)).toEqual([2]);
    fireEvent.click(godkjennKnapp());
    expect(deler().map(grow)).toEqual([1, 1]);
    expect(document.querySelector('.gjennomgangsteller__fremdrift')!.getAttribute('aria-hidden')).toBe('true');
    expect(statustekst()).toBe('1 godkjent · 0 avvist · 1 ubehandlet · 1 av 2 behandlet');
  });

  it('er ikke en egen live-region: meldingen etter valget er den eneste, og ingen skjermleserdupliserte tellinger', async () => {
    vis(liste(2));
    fireEvent.click(godkjennKnapp());
    await waitFor(() => expect(screen.getByRole('status').textContent).toBe('Forslag 1 er godkjent.'));
    expect(screen.getAllByRole('status')).toHaveLength(1);
    expect(document.querySelector('.gjennomgangsteller')!.querySelector('[role="status"], [aria-live]')).toBeNull();
  });

  it('er lav og kompakt: 4 px linje fra tokens, uten ramme eller stor boks, og lange navn brytes', () => {
    expect(css).toMatch(/\.gjennomgangsteller__fremdrift\s*\{[^}]*height: 4px/);
    // The track has an outline so it keeps contrast against the background (a11y review 12.12).
    expect(css).toMatch(/\.gjennomgangsteller__fremdrift\s*\{[^}]*border: 1px solid var\(--color-text-muted\)/);
    expect(css).toMatch(/\.gjennomgangsteller__del--godkjent\s*\{\s*background: var\(--color-status-approved-text\)/);
    expect(css).toMatch(/\.gjennomgangsteller__del--avvist\s*\{\s*background: var\(--color-status-rejected-text\)/);
    expect(/\.gjennomgangsteller\s*\{([^}]*)\}/.exec(css)?.[1]).not.toMatch(/border|padding/);
    expect(css).toMatch(/\.gjennomgang\s*\{[^}]*overflow-wrap: anywhere/);
    expect(/\.gjennomgang__overskrift\s*\{([^}]*)\}/.exec(css)?.[1]).toMatch(/flex-wrap: wrap/);
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\brgba?\(/i);
  });
});

  });
});

describe('3.5 review 2026-12-13: datovelger og museslipp i F7', () => {
  const startvelgerknapp = () => within(aktivtSone()).getByRole('button', { name: 'Åpne datovelger for startdato' });
  const startvelger = () => within(aktivtSone()).queryByRole('group', { name: 'Datovelger for startdato' });

  it('datovelgeren åpner på dagens dato, og et valg setter feltet og låser opp «Godkjenn»', () => {
    vis([forslag(1, 'Skytedag', { startdato: felt('', 'manglende'), sluttdato: felt('2026-12-05') })]);
    expect(godkjennKnapp().getAttribute('aria-disabled')).toBe('true');
    startvelgerknapp().focus();
    fireEvent.click(startvelgerknapp());
    expect(startvelger()).not.toBeNull();
    // `idag` reaches the picker from the harness: today is marked and has focus.
    const idag = within(startvelger()!).getByRole('button', { name: '28. november 2026' });
    expect(idag.getAttribute('aria-current')).toBe('date');
    expect(document.activeElement).toBe(idag);
    fireEvent.click(within(startvelger()!).getByRole('button', { name: '24. november 2026' }));
    expect(kontroll('Startdato').value).toBe('24.11.2026');
    expect(godkjennKnapp().getAttribute('aria-disabled')).not.toBe('true');
  });

  it('en åpen datovelger følger ikke med til neste forslag', () => {
    vis([forslag(1, 'A'), forslag(2, 'B')]);
    fireEvent.click(startvelgerknapp());
    expect(startvelger()).not.toBeNull();
    fireEvent.click(listeknapper()[1]!);
    expect(screen.getByRole('heading', { level: 2, name: 'Aktivt forslag 2 av 2' })).toBeTruthy();
    expect(startvelger()).toBeNull();
  });

  it('meldingen om et forlatt felt kommer først når museknappen slippes, og klikket treffer', async () => {
    vis([forslag(1, 'Skytedag')]);
    const tittel = kontroll('Tittel');
    tittel.focus();
    fireEvent.change(tittel, { target: { value: '' } });
    const annet = kontroll('Ansvarsområde');
    fireEvent.mouseDown(annet, { buttons: 1 });
    act(() => annet.focus());
    // Leaving the field with the button held must not move the content yet.
    expect(within(feltgruppe('Tittel')).queryByText(/Manglende tittel/)).toBeNull();
    fireEvent.mouseUp(annet);
    fireEvent.click(annet);
    expect(within(feltgruppe('Tittel')).queryByText(/Manglende tittel/)).toBeNull();
    await act(() => new Promise<void>((ferdig) => setTimeout(ferdig, 0)));
    expect(within(feltgruppe('Tittel')).getByText(/Manglende tittel/)).toBeTruthy();
    expect(document.activeElement).toBe(annet);
  });
});
