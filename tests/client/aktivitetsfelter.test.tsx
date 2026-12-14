import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { useState, type ReactNode } from 'react';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Datofelt } from '../../client/src/aktivitet/felter/Datofelt';
import { Kategorifelt } from '../../client/src/aktivitet/felter/Kategorifelt';
import { Merknadsfelt } from '../../client/src/aktivitet/felter/Merknadsfelt';
import { Tekstfelt } from '../../client/src/aktivitet/felter/Tekstfelt';
import { Modal } from '../../client/src/felles/Modal';
import { KATEGORIER } from '../../shared/kategorier';

afterEach(() => {
  cleanup();
});

/** Releases the mouse button and lets what waited for it happen. */
async function slipp(slik: () => void = () => fireEvent.mouseUp(document.body)) {
  slik();
  await act(() => new Promise<void>((ferdig) => setTimeout(ferdig, 0)));
}

const teller = () => screen.getByText(/ · maks 5.000 tegn$/);

describe('Tekstfelt', () => {
  it('har synlig etikett, viser startverdien og melder endringer', () => {
    const onEndre = vi.fn();
    render(<Tekstfelt etikett="Tittel (obligatorisk)" verdi="Skyteøvelse" onEndre={onEndre} />);
    const input = screen.getByRole<HTMLInputElement>('textbox', { name: 'Tittel (obligatorisk)' });
    expect(input.value).toBe('Skyteøvelse');
    expect(input.hasAttribute('maxlength')).toBe(false);
    expect(input.getAttribute('aria-invalid')).toBeNull();
    expect(input.getAttribute('aria-describedby')).toBeNull();
    expect(input.closest('.felt-gruppe__ramme--feil')).toBeNull();
    fireEvent.change(input, { target: { value: 'Ny tittel' } });
    expect(onEndre).toHaveBeenCalledWith('Ny tittel');
    expect(input.value).toBe('Skyteøvelse'); // controlled
  });

  it.each([
    [{ status: 'manglende', arsak: 'Manglende tittel – fyll inn.' } as const, '! Manglende tittel – fyll inn.'],
    [{ status: 'ugyldig', arsak: 'noe er galt' } as const, '! noe er galt'],
  ])('viser feltmeldingen rett under feltet og knytter den til feltet', (feil, tekst) => {
    render(<Tekstfelt etikett="Tittel (obligatorisk)" verdi="" onEndre={vi.fn()} feil={feil} />);
    const input = screen.getByRole('textbox', { name: 'Tittel (obligatorisk)' });
    const melding = screen.getByText(tekst);
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe(melding.id);
    expect(input.compareDocumentPosition(melding) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    // The error frame surrounds both the control and the message.
    expect(input.closest('.felt-gruppe__ramme--feil')?.contains(melding)).toBe(true);
  });
});

describe('Kategorifelt', () => {
  it('er en nedtrekksliste med «Velg kategori» og de ni kategoriene i rekkefølgen fra shared/', () => {
    render(<Kategorifelt etikett="Kategori (obligatorisk)" verdi="" onEndre={vi.fn()} />);
    const liste = screen.getByRole<HTMLSelectElement>('combobox', { name: 'Kategori (obligatorisk)' });
    expect(liste.tagName).toBe('SELECT');
    expect(liste.value).toBe('');
    const valg = within(liste).getAllByRole<HTMLOptionElement>('option');
    expect(valg.map((v) => v.textContent)).toEqual([
      'Velg kategori',
      'Ø – Øvelser og oppdrag',
      'U – Utdanning og trening',
      'S – Seremonier og oppstillinger',
      'M – Møter og planlegging',
      'P – Personell og velferd',
      'L – Materiell og logistikk',
      'E – Inspeksjon og evaluering',
      'F – Frister',
      'A – Annet',
    ]);
    expect(valg.map((v) => v.value)).toEqual(['', ...KATEGORIER.map((k) => k.kode)]);
  });

  it('viser startverdien og melder koden', () => {
    const onEndre = vi.fn();
    render(<Kategorifelt etikett="Kategori (obligatorisk)" verdi="M" onEndre={onEndre} />);
    const liste = screen.getByRole<HTMLSelectElement>('combobox');
    expect(liste.value).toBe('M');
    fireEvent.change(liste, { target: { value: 'F' } });
    expect(onEndre).toHaveBeenCalledWith('F');
  });

  it('viser feltmelding', () => {
    const feil = { status: 'manglende', arsak: 'Manglende kategori – velg kategori.' } as const;
    render(<Kategorifelt etikett="Kategori (obligatorisk)" verdi="" onEndre={vi.fn()} feil={feil} />);
    expect(screen.getByRole('combobox').getAttribute('aria-describedby')).toBe(
      screen.getByText('! Manglende kategori – velg kategori.').id,
    );
  });
});

describe('Merknadsfelt', () => {
  it('er et flerlinjefelt uten maxlength som bevarer tomme linjer', () => {
    const onEndre = vi.fn();
    render(<Merknadsfelt etikett="Merknader (valgfritt)" verdi={'a\n\nb'} onEndre={onEndre} />);
    const felt = screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Merknader (valgfritt)' });
    expect(felt.tagName).toBe('TEXTAREA');
    expect(felt.value).toBe('a\n\nb');
    expect(felt.hasAttribute('maxlength')).toBe(false);
    fireEvent.change(felt, { target: { value: 'a\n\n\nb\n' } });
    expect(onEndre).toHaveBeenCalledWith('a\n\n\nb\n');
  });
});

const ARSAK = 'arsak-id';
const arsak = <p id={ARSAK}>Feltene kan ikke endres før lagringen er avklart.</p>;

describe('sperrede felt', () => {
  it('tekstfeltet er skrivebeskyttet, kan få fokus og peker på årsaken', () => {
    const onEndre = vi.fn();
    render(
      <>
        {arsak}
        <Tekstfelt etikett="Tittel (obligatorisk)" verdi="Skyteøvelse" onEndre={onEndre} sperretArsakId={ARSAK} />
      </>,
    );
    const felt = screen.getByRole<HTMLInputElement>('textbox', { name: 'Tittel (obligatorisk)' });
    expect(felt.readOnly).toBe(true);
    expect(felt.hasAttribute('disabled')).toBe(false);
    expect(felt.getAttribute('aria-describedby')).toBe(ARSAK);
    felt.focus();
    expect(document.activeElement).toBe(felt);
    fireEvent.change(felt, { target: { value: 'Endret' } });
    expect(onEndre).not.toHaveBeenCalled();
    expect(felt.value).toBe('Skyteøvelse');
  });

  it('peker både på feltmeldingen og på årsaken til sperren', () => {
    const feil = { status: 'manglende', arsak: 'Manglende tittel – fyll inn.' } as const;
    render(<Tekstfelt etikett="Tittel (obligatorisk)" verdi="" onEndre={vi.fn()} feil={feil} sperretArsakId={ARSAK} />);
    const melding = screen.getByText('! Manglende tittel – fyll inn.');
    expect(screen.getByRole('textbox').getAttribute('aria-describedby')).toBe(`${melding.id} ${ARSAK}`);
  });

  it('merknadsfeltet er skrivebeskyttet og bevarer teksten', () => {
    const onEndre = vi.fn();
    render(<Merknadsfelt etikett="Merknader (valgfritt)" verdi={'a\n\nb'} onEndre={onEndre} sperretArsakId={ARSAK} />);
    const felt = screen.getByRole<HTMLTextAreaElement>('textbox');
    expect(felt.readOnly).toBe(true);
    expect(felt.hasAttribute('disabled')).toBe(false);
    expect(felt.getAttribute('aria-describedby')).toBe(`${teller().id} ${ARSAK}`);
    fireEvent.change(felt, { target: { value: 'Endret' } });
    expect(onEndre).not.toHaveBeenCalled();
    expect(felt.value).toBe('a\n\nb');
  });

  it('kategorilisten er merket utilgjengelig og tar ikke imot valg', () => {
    const onEndre = vi.fn();
    render(<Kategorifelt etikett="Kategori (obligatorisk)" verdi="M" onEndre={onEndre} sperretArsakId={ARSAK} />);
    const liste = screen.getByRole<HTMLSelectElement>('combobox');
    expect(liste.getAttribute('aria-disabled')).toBe('true');
    expect(liste.getAttribute('aria-describedby')).toBe(ARSAK);
    expect(liste.disabled).toBe(false);
    fireEvent.change(liste, { target: { value: 'F' } });
    expect(onEndre).not.toHaveBeenCalled();
    expect(liste.value).toBe('M');
    // A press must not open the list, but gives focus as usual.
    expect(fireEvent.mouseDown(liste)).toBe(false);
    expect(document.activeElement).toBe(liste);
    for (const key of ['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'Home', 'End', 'PageDown', 'Enter', ' ', 'f']) {
      expect(fireEvent.keyDown(liste, { key }), key).toBe(false);
    }
    expect(fireEvent.keyDown(liste, { key: 'ArrowDown', altKey: true })).toBe(false);
    // Moving on, Esc and the browser's own shortcuts still work.
    for (const key of ['Tab', 'Escape', 'F5']) expect(fireEvent.keyDown(liste, { key }), key).toBe(true);
    expect(fireEvent.keyDown(liste, { key: 'r', ctrlKey: true })).toBe(true);
  });

  it('en kategoriliste uten sperre lar tastatur og mus virke som vanlig', () => {
    render(<Kategorifelt etikett="Kategori (obligatorisk)" verdi="M" onEndre={vi.fn()} />);
    const liste = screen.getByRole('combobox');
    expect(liste.getAttribute('aria-disabled')).toBeNull();
    expect(fireEvent.mouseDown(liste)).toBe(true);
    expect(fireEvent.keyDown(liste, { key: 'ArrowDown' })).toBe(true);
  });

  const datoMedSperre = (sperret: boolean, onEndre = vi.fn()) => (
    <>
      {arsak}
      <Datofelt
        etikett="Startdato (obligatorisk)"
        feltnavn="startdato"
        idag="2026-12-02"
        verdi="24.03.2026"
        onEndre={onEndre}
        sperretArsakId={sperret ? ARSAK : undefined}
      />
    </>
  );

  it('datofeltet er skrivebeskyttet, og datovelgerknappen er utilgjengelig med årsak', () => {
    const onEndre = vi.fn();
    render(datoMedSperre(true, onEndre));
    const felt = screen.getByRole<HTMLInputElement>('textbox');
    const knapp = screen.getByRole('button', { name: 'Åpne datovelger for startdato' });
    expect(felt.readOnly).toBe(true);
    expect(felt.getAttribute('aria-describedby')).toBe(ARSAK);
    expect(knapp.getAttribute('aria-disabled')).toBe('true');
    expect(knapp.getAttribute('aria-describedby')).toBe(ARSAK);
    expect(knapp.hasAttribute('disabled')).toBe(false);
    knapp.focus();
    expect(document.activeElement).toBe(knapp);
    fireEvent.click(knapp);
    expect(screen.queryByRole('grid')).toBeNull();
    expect(knapp.getAttribute('aria-expanded')).toBe('false');
    fireEvent.change(felt, { target: { value: '01.01.2030' } });
    expect(onEndre).not.toHaveBeenCalled();
    expect(felt.value).toBe('24.03.2026');
  });

  it('en åpen datovelger lukkes når sperren inntrer, og åpnes ikke igjen av seg selv', () => {
    const onEndre = vi.fn();
    const { rerender } = render(datoMedSperre(false, onEndre));
    const knapp = screen.getByRole('button', { name: 'Åpne datovelger for startdato' });
    knapp.focus();
    fireEvent.click(knapp);
    expect(screen.getByRole('grid').contains(document.activeElement)).toBe(true);
    rerender(datoMedSperre(true, onEndre));
    expect(screen.queryByRole('grid')).toBeNull();
    expect(document.activeElement).toBe(knapp);
    rerender(datoMedSperre(false, onEndre));
    expect(screen.queryByRole('grid')).toBeNull();
    expect(onEndre).not.toHaveBeenCalled();
  });

  it('lukker en åpen datovelger uten å flytte fokus som står et annet sted', () => {
    const { rerender } = render(datoMedSperre(false));
    fireEvent.click(screen.getByRole('button', { name: 'Åpne datovelger for startdato' }));
    const felt = screen.getByRole('textbox');
    felt.focus();
    rerender(datoMedSperre(true));
    expect(screen.queryByRole('grid')).toBeNull();
    expect(document.activeElement).toBe(felt);
  });
});

const IDAG = '2026-12-02'; // a Wednesday

interface ProveDatofeltProps {
  start?: string;
  onEndre?: (v: string) => void;
  startmaned?: { ar: number; maned: number };
}

function ProveDatofelt({ start = '', onEndre, startmaned }: ProveDatofeltProps) {
  const [verdi, setVerdi] = useState(start);
  return (
    <Datofelt
      etikett="Startdato (obligatorisk)"
      feltnavn="startdato"
      idag={IDAG}
      startmaned={startmaned}
      verdi={verdi}
      onEndre={(v) => {
        setVerdi(v);
        onEndre?.(v);
      }}
    />
  );
}

const datofelt = () => screen.getByRole<HTMLInputElement>('textbox', { name: 'Startdato (obligatorisk)' });
const velgerknapp = () => screen.getByRole('button', { name: 'Åpne datovelger for startdato' });
const velger = () => screen.queryByRole('group', { name: 'Datovelger for startdato' });
const dag = (navn: string) => screen.getByRole('button', { name: navn });
const trykk = (tast: string) => fireEvent.keyDown(document.activeElement!, { key: tast });
const iFokus = () => document.activeElement?.getAttribute('aria-label');

function apneVelger() {
  velgerknapp().focus();
  fireEvent.click(velgerknapp());
}

describe('Datofelt med datovelger', () => {
  it('kan skrives i, viser startverdien og gir teksten videre uendret', () => {
    const onEndre = vi.fn();
    render(<ProveDatofelt start="24.03.2026" onEndre={onEndre} />);
    expect(datofelt().value).toBe('24.03.2026');
    expect(datofelt().placeholder).toBe('dd.mm.åååå');
    fireEvent.change(datofelt(), { target: { value: '1.3.2026' } });
    expect(onEndre).toHaveBeenCalledWith('1.3.2026');
    expect(datofelt().value).toBe('1.3.2026');
    expect(velger()).toBeNull();
  });

  it('viser et SVG-kalenderikon skjult for skjermleser, med uendret navn (UX-03)', () => {
    render(<ProveDatofelt />);
    const knapp = velgerknapp();
    const ikon = knapp.querySelector('svg');
    expect(ikon).not.toBeNull();
    expect(ikon!.getAttribute('aria-hidden')).toBe('true');
    expect(knapp.textContent).toBe('');
    expect(knapp.getAttribute('aria-label')).toMatch(/^Åpne datovelger for /);
  });

  // Verification test, written after the implementation (bmad-build 13.12): the size is in the stylesheet, jsdom does not lay out.
  it('har en datovelgerknapp på minst 44 px i stilen (UX-03)', () => {
    const css = readFileSync(path.resolve(import.meta.dirname, '../../client/src/aktivitet/felter/felter.css'), 'utf8');
    const regel = /\.felt-gruppe__velgerknapp\s*\{([^}]*)\}/.exec(css)?.[1] ?? '';
    expect(regel).toContain('width: var(--space-target-min)');
    expect(regel).toContain('min-height: var(--space-target-min)');
  });

  it('har ingen forhåndsutfylt dato', () => {
    render(<ProveDatofelt />);
    expect(datofelt().value).toBe('');
  });

  it.each(['', 'tull', '30.02.2026'])(
    'åpner på inneværende måned uten forhåndsvalgt dato (feltet har «%s»)',
    (tekst) => {
      render(<ProveDatofelt start={tekst} />);
      apneVelger();
      expect(velger()).not.toBeNull();
      expect(velgerknapp().getAttribute('aria-expanded')).toBe('true');
      expect(screen.getByText('Desember 2026')).toBeTruthy();
      expect(velger()!.querySelector('[aria-selected="true"], [aria-pressed="true"]')).toBeNull();
      expect(iFokus()).toBe('2. desember 2026'); // today has focus, it is not selected
      expect(dag('2. desember 2026').getAttribute('aria-current')).toBe('date');
      expect(datofelt().value).toBe(tekst);
    },
  );

  it.each(['', 'tull', '30.02.2026'])(
    'med startmåned åpner den på måneden uten forhåndsvalgt dato, med fokus på den 1. (feltet har «%s»)',
    (tekst) => {
      render(<ProveDatofelt start={tekst} startmaned={{ ar: 2026, maned: 3 }} />);
      apneVelger();
      expect(screen.getByText('Mars 2026')).toBeTruthy();
      expect(velger()!.querySelector('[aria-selected="true"], [aria-pressed="true"]')).toBeNull();
      expect(iFokus()).toBe('1. mars 2026');
      expect(velger()!.querySelector('[aria-current="date"]')).toBeNull();
      expect(datofelt().value).toBe(tekst);
    },
  );

  it.each([undefined, { ar: 2026, maned: 3 }])('med en gyldig dato i feltet åpner den på datoens måned og år, med fokus på datoen (startmåned %o)', (startmaned) => {
    render(<ProveDatofelt start="17.08.2027" startmaned={startmaned} />);
    apneVelger();
    expect(screen.getByText('August 2027')).toBeTruthy();
    expect(iFokus()).toBe('17. august 2027');
    expect(velger()!.querySelector('[aria-selected="true"], [aria-pressed="true"]')).toBeNull();
    expect(datofelt().value).toBe('17.08.2027');
  });

  it('følger en dato som er skrevet inn etter forrige åpning', () => {
    render(<ProveDatofelt />);
    apneVelger();
    fireEvent.click(velgerknapp());
    fireEvent.change(datofelt(), { target: { value: ' 05.01.2025 ' } });
    apneVelger();
    expect(screen.getByText('Januar 2025')).toBeTruthy();
    expect(iFokus()).toBe('5. januar 2025');
  });

  it('med startmåneden til «i dag» får dagen i dag fokus', () => {
    render(<ProveDatofelt startmaned={{ ar: 2026, maned: 12 }} />);
    apneVelger();
    expect(iFokus()).toBe('2. desember 2026');
    expect(dag('2. desember 2026').getAttribute('aria-current')).toBe('date');
  });

  it('med startmåned samme månedsnummer et annet år får den 1. fokus', () => {
    render(<ProveDatofelt startmaned={{ ar: 2027, maned: 12 }} />);
    apneVelger();
    expect(iFokus()).toBe('1. desember 2027');
  });

  it('åpner på startmåneden igjen etter at brukeren har bladd og lukket', () => {
    render(<ProveDatofelt startmaned={{ ar: 2026, maned: 3 }} />);
    apneVelger();
    fireEvent.click(screen.getByRole('button', { name: 'Neste måned' }));
    expect(screen.getByText('April 2026')).toBeTruthy();
    fireEvent.click(velgerknapp());
    apneVelger();
    expect(screen.getByText('Mars 2026')).toBeTruthy();
  });

  it('viser uken fra mandag, med datoene under riktig ukedag', () => {
    render(<ProveDatofelt />);
    apneVelger();
    const rader = within(screen.getByRole('grid')).getAllByRole('row');
    expect([...rader[0]!.querySelectorAll('th')].map((th) => th.textContent)).toEqual(['Ma', 'Ti', 'On', 'To', 'Fr', 'Lø', 'Sø']);
    expect([...rader[0]!.querySelectorAll('th')].map((th) => th.getAttribute('abbr'))).toEqual([
      'mandag',
      'tirsdag',
      'onsdag',
      'torsdag',
      'fredag',
      'lørdag',
      'søndag',
    ]);
    expect([...rader[1]!.querySelectorAll('td')].map((td) => td.textContent)).toEqual(['', '1', '2', '3', '4', '5', '6']);
    expect(within(screen.getByRole('grid')).getAllByRole('button')).toHaveLength(31);
    expect(rader.every((rad) => rad.children.length === 7)).toBe(true);
  });

  it('har ett tabulatorstopp blant dagene', () => {
    render(<ProveDatofelt />);
    apneVelger();
    const dager = within(screen.getByRole('grid')).getAllByRole<HTMLButtonElement>('button');
    expect(dager.filter((d) => d.tabIndex === 0).map((d) => d.getAttribute('aria-label'))).toEqual(['2. desember 2026']);
  });

  it('flytter mellom dager med piltastene, også til en annen måned og et annet år', () => {
    render(<ProveDatofelt />);
    apneVelger();
    trykk('ArrowRight');
    expect(iFokus()).toBe('3. desember 2026');
    trykk('ArrowLeft');
    trykk('ArrowDown');
    expect(iFokus()).toBe('9. desember 2026');
    trykk('ArrowUp');
    trykk('ArrowUp');
    expect(iFokus()).toBe('25. november 2026');
    expect(screen.getByText('November 2026')).toBeTruthy();
    for (let i = 0; i < 6; i++) trykk('ArrowDown');
    expect(iFokus()).toBe('6. januar 2027');
    expect(screen.getByText('Januar 2027')).toBeTruthy();
  });

  it('hindrer at piltastene også ruller laget bak velgeren', () => {
    render(<ProveDatofelt />);
    apneVelger();
    for (const key of ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']) {
      let ikkeHindret = true;
      act(() => {
        ikkeHindret = fireEvent.keyDown(document.activeElement!, { key });
      });
      expect(ikkeHindret, key).toBe(false);
    }
  });

  it('velger med Enter, lukker velgeren og gir fokus til datovelgerknappen', () => {
    const onEndre = vi.fn();
    render(<ProveDatofelt onEndre={onEndre} />);
    apneVelger();
    trykk('ArrowRight');
    expect(trykk('Enter')).toBe(false); // no native click or form submission in addition
    expect(onEndre).toHaveBeenCalledExactlyOnceWith('03.12.2026');
    expect(datofelt().value).toBe('03.12.2026');
    expect(velger()).toBeNull();
    expect(document.activeElement).toBe(velgerknapp());
  });

  it('virker med mus', () => {
    render(<ProveDatofelt />);
    fireEvent.click(velgerknapp());
    fireEvent.click(screen.getByRole('button', { name: 'Neste måned' }));
    expect(screen.getByText('Januar 2027')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Forrige måned' }));
    fireEvent.click(screen.getByRole('button', { name: 'Forrige måned' }));
    expect(screen.getByText('November 2026')).toBeTruthy();
    fireEvent.click(dag('30. november 2026'));
    expect(datofelt().value).toBe('30.11.2026');
    expect(velger()).toBeNull();
  });

  it('beholder fokus på månedsknappen når måneden byttes, og har et tabulatorstopp i den nye måneden', () => {
    render(<ProveDatofelt />);
    apneVelger();
    const neste = screen.getByRole('button', { name: 'Neste måned' });
    neste.focus();
    fireEvent.click(neste);
    expect(document.activeElement).toBe(neste);
    expect(dag('2. januar 2027').tabIndex).toBe(0);
  });

  it('lukkes med Esc og gir fokus til datovelgerknappen, også fra månedsknappene', () => {
    const onEndre = vi.fn();
    render(<ProveDatofelt onEndre={onEndre} />);
    apneVelger();
    expect(trykk('Escape')).toBe(false);
    expect(velger()).toBeNull();
    expect(document.activeElement).toBe(velgerknapp());
    apneVelger();
    screen.getByRole('button', { name: 'Forrige måned' }).focus();
    trykk('Escape');
    expect(velger()).toBeNull();
    expect(document.activeElement).toBe(velgerknapp());
    expect(onEndre).not.toHaveBeenCalled();
  });

  it('i en modal lukker Esc bare datovelgeren; neste Esc lukker modalen', () => {
    const onLukk = vi.fn();
    render(
      <Modal tittel="Prøve" onLukk={onLukk}>
        <ProveDatofelt />
      </Modal>,
    );
    apneVelger();
    trykk('Escape');
    expect(velger()).toBeNull();
    expect(onLukk).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(velgerknapp());
    trykk('Escape');
    expect(onLukk).toHaveBeenCalledTimes(1);
  });

  it('lukkes av et nytt trykk på knappen, av klikk utenfor og når fokus går ut av feltet', async () => {
    render(
      <>
        <ProveDatofelt />
        <button type="button">Utenfor</button>
      </>,
    );
    const utenfor = screen.getByRole('button', { name: 'Utenfor' });
    fireEvent.click(velgerknapp());
    fireEvent.click(velgerknapp());
    expect(velger()).toBeNull();
    fireEvent.click(velgerknapp());
    fireEvent.mouseDown(screen.getByText('Desember 2026'));
    expect(velger()).not.toBeNull();
    fireEvent.mouseDown(utenfor);
    // The picker is in the document flow: closing it before the release would move what is pressed.
    expect(velger()).not.toBeNull();
    await slipp();
    expect(velger()).toBeNull();
    apneVelger();
    // Some browsers give no target when a button is pressed with the mouse.
    fireEvent.focusOut(document.activeElement!, { relatedTarget: null });
    expect(velger()).not.toBeNull();
    fireEvent.focusOut(document.activeElement!, { relatedTarget: utenfor });
    expect(velger()).toBeNull();
  });

  it('beholder fokus når det trykkes med mus på månedsnavnet eller en tom rute i velgeren', () => {
    render(<ProveDatofelt />);
    apneVelger();
    // Preventing the default keeps a browser from moving focus out of the field.
    expect(fireEvent.mouseDown(screen.getByText('Desember 2026'))).toBe(false);
    expect(fireEvent.mouseDown(screen.getByRole('grid').querySelector('td')!)).toBe(false);
    expect(fireEvent.mouseDown(dag('3. desember 2026'))).toBe(true);
    expect(velger()).not.toBeNull();
  });

  it('åpner ikke velgeren igjen og velger ingen dag når Enter holdes nede', () => {
    const onEndre = vi.fn();
    render(<ProveDatofelt onEndre={onEndre} />);
    // The default action of Enter on a button is a click; repeats must not give one.
    velgerknapp().focus();
    expect(fireEvent.keyDown(velgerknapp(), { key: 'Enter' })).toBe(true);
    expect(fireEvent.keyDown(velgerknapp(), { key: 'Enter', repeat: true })).toBe(false);
    fireEvent.click(velgerknapp());
    expect(fireEvent.keyDown(document.activeElement!, { key: 'Enter', repeat: true })).toBe(false);
    expect(onEndre).not.toHaveBeenCalled();
    expect(velger()).not.toBeNull();
    trykk('Enter');
    expect(onEndre).toHaveBeenCalledExactlyOnceWith('02.12.2026');
  });

  it.each(['altKey', 'ctrlKey', 'metaKey'] as const)('slipper piltaster med %s igjennom', (modifikator) => {
    render(<ProveDatofelt />);
    apneVelger();
    for (const key of ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']) {
      expect(fireEvent.keyDown(document.activeElement!, { key, [modifikator]: true }), key).toBe(true);
      expect(iFokus()).toBe('2. desember 2026');
    }
  });

  it('flytter fokus fra en dag uten tabulatorstopp også når målet alt har stoppet', () => {
    render(<ProveDatofelt />);
    apneVelger();
    dag('3. desember 2026').focus();
    trykk('ArrowLeft');
    expect(iFokus()).toBe('2. desember 2026');
    // Nothing is left waiting that could take focus from a month button later.
    const neste = screen.getByRole('button', { name: 'Neste måned' });
    neste.focus();
    fireEvent.click(neste);
    expect(document.activeElement).toBe(neste);
  });

  it('i en modal lukker en holdt Esc bare datovelgeren', () => {
    const onLukk = vi.fn();
    render(
      <Modal tittel="Prøve" onLukk={onLukk}>
        <ProveDatofelt />
      </Modal>,
    );
    apneVelger();
    trykk('Escape');
    fireEvent.keyDown(document.activeElement!, { key: 'Escape', repeat: true });
    expect(velger()).toBeNull();
    expect(onLukk).not.toHaveBeenCalled();
  });

  it.each(['2. desember 2026', 'Neste måned'])(
    'holder fokus i modalen ved museklikk på bakgrunnen med fokus på «%s» i velgeren',
    async (navn) => {
      render(
        <Modal tittel="Prøve" onLukk={vi.fn()}>
          <ProveDatofelt />
        </Modal>,
      );
      apneVelger();
      screen.getByRole('button', { name: navn }).focus();
      // The layer prevents the default action, so only the code moves focus.
      expect(fireEvent.mouseDown(screen.getByRole('dialog').parentElement!)).toBe(false);
      await slipp();
      expect(velger()).toBeNull();
      expect(document.activeElement).toBe(velgerknapp());
    },
  );

  it('flytter ikke fokus som står utenfor velgeren når den lukkes av et klikk utenfor', async () => {
    render(
      <>
        <ProveDatofelt />
        <button type="button">Utenfor</button>
      </>,
    );
    fireEvent.click(velgerknapp());
    datofelt().focus();
    fireEvent.mouseDown(screen.getByRole('button', { name: 'Utenfor' }));
    await slipp();
    expect(velger()).toBeNull();
    expect(document.activeElement).toBe(datofelt());
  });

  it('har bare knapper som ikke sender skjemaet', () => {
    render(<ProveDatofelt />);
    fireEvent.click(velgerknapp());
    for (const knapp of screen.getAllByRole('button')) expect(knapp.getAttribute('type')).toBe('button');
  });

  it('viser feltmelding rett under feltet', () => {
    const feil = { status: 'manglende', arsak: 'Manglende startdato – fyll inn dato.' } as const;
    render(<Datofelt etikett="Startdato (obligatorisk)" feltnavn="startdato" idag={IDAG} verdi="" onEndre={vi.fn()} feil={feil} />);
    expect(datofelt().getAttribute('aria-invalid')).toBe('true');
    expect(datofelt().getAttribute('aria-describedby')).toBe(
      screen.getByText('! Manglende startdato – fyll inn dato.').id,
    );
  });
});

describe('forlatt felt (Story 1.6)', () => {
  const felter = [
    ['Tekstfelt', 'textbox', (p: object) => <Tekstfelt etikett="Felt" verdi="" onEndre={vi.fn()} {...p} />],
    ['Kategorifelt', 'combobox', (p: object) => <Kategorifelt etikett="Felt" verdi="" onEndre={vi.fn()} {...p} />],
    ['Merknadsfelt', 'textbox', (p: object) => <Merknadsfelt etikett="Felt" verdi="" onEndre={vi.fn()} {...p} />],
    ['Datofelt', 'textbox', (p: object) => <Datofelt etikett="Felt" feltnavn="startdato" idag="2026-12-02" verdi="" onEndre={vi.fn()} {...p} />],
  ] as const;

  it.each(felter)('%s gir kontrollen til ref og melder fra når fokus går ut', (_navn, rolle, felt) => {
    const onForlat = vi.fn();
    const ref = vi.fn();
    render(
      <>
        {felt({ onForlat, ref })}
        <button type="button">Utenfor</button>
      </>,
    );
    const kontroll = screen.getByRole(rolle, { name: 'Felt' });
    expect(ref).toHaveBeenLastCalledWith(kontroll);
    const utenfor = screen.getByRole('button', { name: 'Utenfor' });
    act(() => kontroll.focus());
    act(() => utenfor.focus());
    expect(onForlat).toHaveBeenCalledExactlyOnceWith(utenfor);
    // Focus lost to the page is also leaving.
    act(() => kontroll.focus());
    act(() => kontroll.blur());
    expect(onForlat).toHaveBeenLastCalledWith(null);
    expect(onForlat).toHaveBeenCalledTimes(2);
  });

  it.each(felter)('%s er ikke forlatt når bare vinduet mister fokus', (_navn, rolle, felt) => {
    const onForlat = vi.fn();
    render(felt({ onForlat }));
    const kontroll = screen.getByRole(rolle, { name: 'Felt' });
    act(() => kontroll.focus());
    // The browser sends blur, but the element stays the active one.
    fireEvent.focusOut(kontroll, { relatedTarget: null });
    expect(onForlat).not.toHaveBeenCalled();
  });

  it('datofeltet er ikke forlatt mellom tekst, datovelgerknapp og velger', () => {
    const onForlat = vi.fn();
    const onEndre = vi.fn();
    render(
      <>
        <Datofelt etikett="Startdato (obligatorisk)" feltnavn="startdato" idag={IDAG} verdi="" onEndre={onEndre} onForlat={onForlat} />
        <button type="button">Utenfor</button>
      </>,
    );
    act(() => datofelt().focus());
    act(() => velgerknapp().focus());
    fireEvent.click(velgerknapp()); // the picker takes focus
    trykk('ArrowDown');
    act(() => screen.getByRole('button', { name: 'Neste måned' }).focus());
    fireEvent.click(dag('9. desember 2026'));
    expect(onEndre).toHaveBeenCalledExactlyOnceWith('09.12.2026');
    expect(velger()).toBeNull();
    expect(document.activeElement).toBe(velgerknapp());
    act(() => datofelt().focus());
    expect(onForlat).not.toHaveBeenCalled();
    act(() => screen.getByRole('button', { name: 'Utenfor' }).focus());
    expect(onForlat).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['mouseup', () => fireEvent.mouseUp(document.body)],
    // The list of a select can keep the mouseup: the next sign of a released button is enough.
    ['en bevegelse uten knapp nede', () => fireEvent.mouseMove(document.body, { buttons: 0 })],
    ['et tastetrykk', () => fireEvent.keyDown(document.body, { key: 'a' })],
  ])('datovelgeren lukkes først etter %s når fokus går ut mens museknappen er nede', async (_navn, slik) => {
    render(
      <>
        <ProveDatofelt />
        <button type="button">Utenfor</button>
      </>,
    );
    const utenfor = screen.getByRole('button', { name: 'Utenfor' });
    apneVelger();
    fireEvent.mouseDown(utenfor, { buttons: 1 });
    act(() => utenfor.focus());
    fireEvent.mouseMove(utenfor, { buttons: 1 });
    expect(velger()).not.toBeNull();
    slik();
    // The click comes right after the release, before anything may move.
    expect(velger()).not.toBeNull();
    await slipp(() => undefined);
    expect(velger()).toBeNull();
  });
});

describe('museklikk i feltgruppen (Story 1.6)', () => {
  const feil = { status: 'ugyldig', arsak: 'x' } as const;
  /** The dialog around the form can take focus; it must not count as a control of the field. */
  const iDialog = (felt: ReactNode) => render(<div tabIndex={-1}>{felt}</div>);
  /** False when the default action, moving focus, is prevented. */
  const trykkPa = (element: Element) => fireEvent.mouseDown(element);

  it.each([
    ['Tekstfelt', 'textbox', <Tekstfelt etikett="Felt" verdi="" onEndre={vi.fn()} feil={feil} />],
    ['Kategorifelt', 'combobox', <Kategorifelt etikett="Felt" verdi="" onEndre={vi.fn()} feil={feil} />],
    ['Merknadsfelt', 'textbox', <Merknadsfelt etikett="Felt" verdi="" onEndre={vi.fn()} feil={feil} />],
    ['Datofelt', 'textbox', <Datofelt etikett="Felt" feltnavn="startdato" idag="2026-12-02" verdi="" onEndre={vi.fn()} feil={feil} />],
  ] as const)('%s: etikett, melding og ramme flytter ikke fokus; kontrollen virker som før', (_navn, rolle, felt) => {
    const { container } = iDialog(felt);
    expect(trykkPa(screen.getByText('Felt'))).toBe(false);
    expect(trykkPa(screen.getByText('! x'))).toBe(false);
    expect(trykkPa(container.querySelector('.felt-gruppe')!)).toBe(false);
    expect(trykkPa(container.querySelector('.felt-gruppe__ramme')!)).toBe(false);
    const teller = container.querySelector('.felt-gruppe__teller');
    if (teller) expect(trykkPa(teller)).toBe(false);
    expect(trykkPa(screen.getByRole(rolle, { name: 'Felt' }))).toBe(true);
  });

  it('datovelgerknappen, tegnet i den og dagene i velgeren virker som før', () => {
    iDialog(<ProveDatofelt />);
    expect(trykkPa(velgerknapp())).toBe(true);
    expect(trykkPa(velgerknapp().firstElementChild!)).toBe(true);
    fireEvent.click(velgerknapp());
    expect(trykkPa(dag('3. desember 2026'))).toBe(true);
    expect(trykkPa(screen.getByRole('button', { name: 'Neste måned' }))).toBe(true);
  });
});

describe('tegnteller (Story 1.6)', () => {
  const merknad = (verdi: string, resten: object = {}) => <Merknadsfelt etikett="Merknader (valgfritt)" verdi={verdi} onEndre={vi.fn()} {...resten} />;

  it('står under feltet i metadata-typografi, beskriver det og annonseres ikke', () => {
    const { rerender } = render(merknad(''));
    const felt = screen.getByRole('textbox');
    expect(teller().textContent).toBe('0 tegn · maks 5\u00a0000 tegn');
    expect(teller().classList.contains('metadata')).toBe(true);
    expect(teller().closest('[aria-live], [role="status"], [role="alert"]')).toBeNull();
    expect(felt.getAttribute('aria-describedby')).toBe(teller().id);
    expect(felt.compareDocumentPosition(teller()) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    rerender(merknad('a'.repeat(5120)));
    expect(teller().textContent).toBe('120 tegn over grensen · maks 5\u00a0000 tegn');
  });

  it('beskriver feltet sammen med feltmeldingen og sperreårsaken, i den rekkefølgen', () => {
    const feil = { status: 'ugyldig', arsak: 'x' } as const;
    render(merknad('', { feil, sperretArsakId: ARSAK }));
    const melding = screen.getByText('! x');
    expect(screen.getByRole('textbox').getAttribute('aria-describedby')).toBe(`${teller().id} ${melding.id} ${ARSAK}`);
  });
});
