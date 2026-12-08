import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Manedsrutenett } from '../../client/src/maned/Manedsrutenett';
import type { Aktivitet } from '../../shared/api';
import { aktivitet } from './planeksempler';

afterEach(() => {
  cleanup();
});

const ingenting = () => {};

function rutenett(ar: number, maned: number, aktiviteter: Aktivitet[] = [], kall: Partial<Kall> = {}) {
  return (
    <Manedsrutenett
      ar={ar}
      maned={maned}
      aktiviteter={aktiviteter}
      onApneAktivitet={kall.apneAktivitet ?? ingenting}
      onApneDag={kall.apneDag ?? ingenting}
    />
  );
}

interface Kall {
  apneAktivitet: (id: string, utloser: HTMLElement) => void;
  apneDag: (dato: string, utloser: HTMLElement) => void;
}

function vis(ar: number, maned: number, aktiviteter: Aktivitet[] = [], kall: Partial<Kall> = {}) {
  return render(rutenett(ar, maned, aktiviteter, kall));
}

const tabell = () => screen.getByRole('table');
const radoverskrifter = () => within(tabell()).getAllByRole('rowheader').map((th) => th.textContent);
const rader = () => [...tabell().querySelectorAll('tbody tr')];
const dagceller = (rad: number) => [...rader()[rad]!.querySelectorAll('td')];
const datotekster = (rad: number) => dagceller(rad).map((td) => td.textContent);
const utenfor = (rad: number) => dagceller(rad).map((td) => td.classList.contains('manedsrutenett__dag--utenfor'));
const radMed = (dato: string) => tabell().querySelector(`time[datetime="${dato}"]`)!.closest('tr')!.querySelector('th')!.textContent;
const status = () => screen.getByRole('status');
const TOM_MARS = 'Ingen aktiviteter er lagt inn i mars 2026.';

describe('månedsrutenettet', () => {
  it('har kolonnen «Uke» og kolonnene Man–Søn, mandag først', () => {
    vis(2026, 3);
    const kolonner = within(tabell()).getAllByRole('columnheader');
    expect(kolonner.map((th) => th.textContent)).toEqual(['Uke', 'Man', 'Tir', 'Ons', 'Tor', 'Fre', 'Lør', 'Søn']);
    expect(kolonner.map((th) => th.getAttribute('scope'))).toEqual(Array.from({ length: 8 }, () => 'col'));
    expect(kolonner.slice(1).map((th) => th.getAttribute('abbr'))).toEqual([
      'mandag',
      'tirsdag',
      'onsdag',
      'torsdag',
      'fredag',
      'lørdag',
      'søndag',
    ]);
  });

  it('har navnet til måneden', () => {
    vis(2026, 3);
    expect(screen.getByRole('table', { name: 'Mars 2026' })).toBeTruthy();
  });

  it('har radene «Uke 9» til «Uke 14» for mars 2026, hver med sju dager', () => {
    vis(2026, 3);
    expect(radoverskrifter()).toEqual(['Uke 9', 'Uke 10', 'Uke 11', 'Uke 12', 'Uke 13', 'Uke 14']);
    for (const rad of rader()) {
      expect(rad.querySelector('th')?.getAttribute('scope')).toBe('row');
      expect(rad.querySelectorAll('td')).toHaveLength(7);
    }
  });

  it('skriver dager utenfor måneden med måned og merker dem, dagene i måneden bare med tallet', () => {
    vis(2026, 3);
    expect(datotekster(0)).toEqual(['23.2', '24.2', '25.2', '26.2', '27.2', '28.2', '1']);
    expect(utenfor(0)).toEqual([true, true, true, true, true, true, false]);
    expect(datotekster(1)).toEqual(['2', '3', '4', '5', '6', '7', '8']);
    expect(utenfor(1)).toEqual(Array.from({ length: 7 }, () => false));
    expect(datotekster(5)).toEqual(['30', '31', '1.4', '2.4', '3.4', '4.4', '5.4']);
    expect(utenfor(5)).toEqual([false, false, true, true, true, true, true]);
    expect(dagceller(0)[0]?.querySelector('time')?.getAttribute('datetime')).toBe('2026-02-23');
  });

  it('merker dager i samme måned et annet sted i året riktig over årsskiftet', () => {
    vis(2027, 1);
    expect(datotekster(0)).toEqual(['28.12', '29.12', '30.12', '31.12', '1', '2', '3']);
    expect(utenfor(0)).toEqual([true, true, true, true, false, false, false]);
  });

  it.each([
    [2025, 12, ['Uke 49', 'Uke 50', 'Uke 51', 'Uke 52', 'Uke 1']],
    [2026, 1, ['Uke 1', 'Uke 2', 'Uke 3', 'Uke 4', 'Uke 5']],
    [2026, 12, ['Uke 49', 'Uke 50', 'Uke 51', 'Uke 52', 'Uke 53']],
    [2027, 1, ['Uke 53', 'Uke 1', 'Uke 2', 'Uke 3', 'Uke 4']],
    [2028, 1, ['Uke 52', 'Uke 1', 'Uke 2', 'Uke 3', 'Uke 4', 'Uke 5']],
    [2021, 2, ['Uke 5', 'Uke 6', 'Uke 7', 'Uke 8']],
  ])('%i-%i har radene %j', (ar, maned, ventet) => {
    vis(ar, maned);
    expect(radoverskrifter()).toEqual(ventet);
  });

  it.each([
    [2025, 12, '2025-12-29', 'Uke 1'],
    [2026, 1, '2026-01-29', 'Uke 5'],
    [2026, 12, '2026-12-31', 'Uke 53'],
    [2027, 1, '2027-01-02', 'Uke 53'],
  ])('i %i-%i står %s i raden «%s»', (ar, maned, dato, uke) => {
    vis(ar, maned);
    expect(radMed(dato)).toBe(uke);
  });

  it('har ingen knapper i en tom måned', () => {
    vis(2026, 3);
    expect(within(tabell()).queryAllByRole('button')).toHaveLength(0);
  });
});

const med = (tittel: string, startdato: string, sluttdato: string = startdato): Aktivitet => ({
  ...aktivitet(startdato, sluttdato),
  tittel,
  kategori: 'Ø',
});

const celle = (dato: string) => tabell().querySelector(`time[datetime="${dato}"]`)!.closest('td')!;
const knapper = (element: Element) => [...element.querySelectorAll('button')];
const tekster = (element: Element) => knapper(element).map((k) => k.textContent);
/** The number of days a block covers, as the style reads it. */
const dager = (k: HTMLElement) => Number(k.style.getPropertyValue('--blokk-dager'));

describe('månedsrutenettet: aktiviteter', () => {
  it('viser «Skyteøvelse [Ø]» i cellen 24.03 i uke 13, med tilgjengelig navn', () => {
    vis(2026, 3, [med('Skyteøvelse', '2026-03-24')]);
    const blokk = screen.getByRole('button', { name: 'Skyteøvelse [Ø], Øvelser og oppdrag, 24.03.2026' });
    expect(blokk.textContent).toBe('Skyteøvelse [Ø]');
    expect(blokk.closest('td')).toBe(celle('2026-03-24'));
    expect(radMed('2026-03-24')).toBe('Uke 13');
    expect(within(tabell()).getAllByRole('button')).toEqual([blokk]);
  });

  it('har én blokk per ukerad i startdagens celle, over bare dagene i raden', () => {
    vis(2026, 3, [med('Vinterøvelse', '2026-03-02', '2026-03-13')]);
    expect(tekster(celle('2026-03-02'))).toEqual(['Vinterøvelse [Ø] forts. →']);
    expect(tekster(celle('2026-03-09'))).toEqual(['← forts. Vinterøvelse [Ø]']);
    expect(knapper(tabell()).map(dager)).toEqual([7, 5]);
  });

  it.each([
    ['2026-09-29', '2026-10-02', [[2026, 9], [2026, 10]], 'Uke 40'],
    ['2026-12-30', '2027-01-02', [[2026, 12], [2027, 1]], 'Uke 53'],
  ] as const)('viser %s–%s over alle fire dager i begge månedene', (startdato, sluttdato, maneder, uke) => {
    const aktiviteter = [med('Over skillet', startdato, sluttdato)];
    for (const [ar, maned] of maneder) {
      vis(ar, maned, aktiviteter);
      const [blokk, ...flere] = knapper(tabell());
      expect(flere).toEqual([]);
      expect(blokk!.closest('td')).toBe(celle(startdato));
      expect(radMed(startdato)).toBe(uke);
      expect(dager(blokk!)).toBe(4);
      cleanup();
    }
  });

  it('viser ikke en aktivitet som bare ligger i nabomånedens dager (M6-1)', () => {
    vis(2026, 3, [med('April', '2026-04-01', '2026-04-02')]);
    expect(within(tabell()).queryAllByRole('button')).toHaveLength(0);
  });

  it.each([
    [2, 2, []],
    [3, 2, ['+1 flere']],
    [5, 2, ['+3 flere']],
  ])('%i aktiviteter på en dag gir %i blokker og knappene %j', (antall, blokker, flere) => {
    vis(2026, 3, Array.from({ length: antall }, (_, n) => med(`A${n}`, '2026-03-18')));
    const alle = tekster(celle('2026-03-18'));
    expect(alle.slice(0, blokker)).toEqual(['A0 [Ø]', 'A1 [Ø]']);
    expect(alle.slice(blokker)).toEqual(flere);
    expect(within(tabell()).getAllByRole('button')).toHaveLength(alle.length);
  });

  it.each([
    [5, '2026-03-18', '+3 flere aktiviteter onsdag 18. mars 2026'],
    [3, '2026-03-12', '+1 flere aktivitet torsdag 12. mars 2026'],
    [4, '2026-03-02', '+2 flere aktiviteter mandag 2. mars 2026'],
    [4, '2026-03-01', '+2 flere aktiviteter søndag 1. mars 2026'],
  ])('%i aktiviteter %s gir knappen «%s»', (antall, dato, navn) => {
    vis(2026, 3, Array.from({ length: antall }, () => aktivitet(dato)));
    const knapp = screen.getByRole('button', { name: navn });
    expect(knapp.getAttribute('type')).toBe('button');
    expect(knapp.closest('td')).toBe(celle(dato));
  });

  it('har ingen «+N flere» på dager utenfor måneden', () => {
    vis(2026, 3, [1, 2, 3].map((n) => med(`A${n}`, '2026-02-28', '2026-03-01')));
    expect(tekster(celle('2026-02-28'))).toEqual(['A1 [Ø]', 'A2 [Ø]']);
    expect(tekster(celle('2026-03-01'))).toEqual(['+1 flere']);
  });

  it('har knappene i datorekkefølge: ukerad, mandag–søndag, blokker og så «+N flere»', () => {
    vis(2026, 3, [
      med('Sen', '2026-03-18'),
      med('Lang', '2026-03-17', '2026-03-19'),
      med('Tidlig', '2026-03-18'),
      med('Skjult', '2026-03-18'),
      med('Forst', '2026-03-03'),
      med('Torsdag', '2026-03-19'),
    ]);
    expect(tekster(tabell())).toEqual([
      'Forst [Ø]',
      'Lang [Ø]',
      'Sen [Ø]',
      '+2 flere',
      'Torsdag [Ø]',
    ]);
    // The tab order is the order in the document.
    expect(knapper(tabell()).every((k) => !k.hasAttribute('tabindex'))).toBe(true);
  });

  it('legger blokkene i hver sin linje, den første i rekkefølgen øverst', () => {
    vis(2026, 3, [med('B', '2026-03-18'), med('A', '2026-03-18'), med('C', '2026-03-18')]);
    expect(knapper(celle('2026-03-18')).map((k) => [k.textContent, k.style.gridRow])).toEqual([
      ['A [Ø]', '2'],
      ['B [Ø]', '3'],
      ['+1 flere', ''],
    ]);
  });

  it('sier i ord at en blokk med sen start har startet tidligere', () => {
    vis(2026, 3, [med('P', '2026-03-09'), med('Q', '2026-03-09'), med('X', '2026-03-09', '2026-03-11'), med('Y', '2026-03-11')]);
    expect(tekster(celle('2026-03-09'))).toEqual(['P [Ø]', 'Q [Ø]', '+1 flere']);
    expect(tekster(celle('2026-03-10'))).toEqual(['← forts. X [Ø]']);
    expect(tekster(celle('2026-03-11'))).toEqual(['Y [Ø]']);
    expect(knapper(celle('2026-03-10'))[0]!.getAttribute('aria-label')).toBe(
      'X [Ø], Øvelser og oppdrag, 09.03.2026–11.03.2026, startet tidligere',
    );
  });

  it('kaller onApneAktivitet og onApneDag med knappen som utløste dem', () => {
    const apneAktivitet = vi.fn();
    const apneDag = vi.fn();
    const planen = [med('A', '2026-03-18'), med('B', '2026-03-18'), med('C', '2026-03-18')];
    vis(2026, 3, planen, { apneAktivitet, apneDag });
    const [a, , flere] = knapper(celle('2026-03-18'));
    fireEvent.click(a!);
    expect(apneAktivitet.mock.calls).toEqual([[planen[0]!.id, a]]);
    fireEvent.click(flere!);
    expect(apneDag.mock.calls).toEqual([['2026-03-18', flere]]);
    expect(apneAktivitet).toHaveBeenCalledTimes(1);
  });

  it('har tabellrollene uttrykkelig, så de beholdes når stilen legger radene som rutenett', () => {
    vis(2026, 3);
    expect(tabell().getAttribute('role')).toBe('table');
    expect([...tabell().querySelectorAll('thead, tbody')].map((e) => e.getAttribute('role'))).toEqual(['rowgroup', 'rowgroup']);
    expect([...tabell().querySelectorAll('tr')].every((e) => e.getAttribute('role') === 'row')).toBe(true);
    expect([...tabell().querySelectorAll('thead th')].every((e) => e.getAttribute('role') === 'columnheader')).toBe(true);
    expect([...tabell().querySelectorAll('tbody th')].every((e) => e.getAttribute('role') === 'rowheader')).toBe(true);
    expect([...tabell().querySelectorAll('td')].every((e) => e.getAttribute('role') === 'cell')).toBe(true);
  });

  it('oppdaterer blokkene når planen byttes', () => {
    const forste = med('A', '2026-03-18');
    const { rerender } = vis(2026, 3, [forste]);
    const blokk = knapper(tabell())[0]!;
    rerender(rutenett(2026, 3, [med('0 før', '2026-03-18'), forste]));
    expect(tekster(tabell())).toEqual(['0 før [Ø]', 'A [Ø]']);
    // Keyed by id: the same button stays.
    expect(knapper(tabell())[1]).toBe(blokk);
  });
});

describe('månedsrutenettet: tom måned', () => {
  it.each([
    ['tom plan', []],
    ['bare en aktivitet 01.04.2026 i nabomånedens dager', [aktivitet('2026-04-01')]],
    ['bare en aktivitet i mars et annet år', [aktivitet('2025-03-15')]],
  ])('viser hele rutenettet og meldingen ved %s', (_navn, aktiviteter) => {
    vis(2026, 3, aktiviteter);
    expect(status().textContent).toBe(TOM_MARS);
    expect(rader()).toHaveLength(6);
  });

  it.each([
    ['2026-02-28', '2026-03-01'],
    ['2026-03-31', '2026-04-02'],
    ['2026-01-01', '2026-12-31'],
    ['2026-03-15', '2026-03-15'],
  ])('har ingen melding når %s–%s berører måneden', (startdato, sluttdato) => {
    vis(2026, 3, [aktivitet(startdato, sluttdato)]);
    expect(status().textContent).toBe('');
  });

  it('har status-området før teksten settes inn', () => {
    const forsteVisning = document.createElement('div');
    forsteVisning.innerHTML = renderToString(rutenett(2026, 3));
    const omrade = forsteVisning.querySelector('[role="status"]');
    expect(omrade).not.toBeNull();
    expect(omrade?.textContent).toBe('');
  });

  it('beholder status-området når måneden byttes, så meldingen leses opp', () => {
    const aktiviteter = [aktivitet('2026-03-15')];
    const { rerender } = vis(2026, 3, aktiviteter);
    const omrade = status();
    expect(omrade.textContent).toBe('');
    rerender(rutenett(2027, 1, aktiviteter));
    expect(status()).toBe(omrade);
    expect(omrade.textContent).toBe('Ingen aktiviteter er lagt inn i januar 2027.');
  });
});

describe('månedsrutenettet: stil', () => {
  const css = readFileSync(path.resolve(import.meta.dirname, '../../client/src/maned/Manedsrutenett.css'), 'utf8').replace(
    /\/\*[\s\S]*?\*\//g,
    '',
  );

  it('viser dager utenfor måneden i panelfarge med dempet dato', () => {
    const regel = /\.manedsrutenett__dag--utenfor\s*\{([^}]*)\}/.exec(css)?.[1] ?? '';
    expect(regel).toContain('background: var(--color-panel)');
    expect(regel).toContain('color: var(--color-text-muted)');
  });

  it('bruker bare farger og typografi fra global.css, aldri fokusfargen, og ingen animasjon', () => {
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\brgba?\(|\bhsla?\(/i);
    expect(css).not.toMatch(/font-size|font-family|font-weight/);
    expect(css).not.toContain('--color-focus');
    expect(css).not.toMatch(/animation|transition/);
  });

  const regel = (velger: RegExp) => velger.exec(css)?.[1] ?? '';

  it('lar radene vokse med innholdet og klipper ingenting, heller ikke fokusringen', () => {
    expect(regel(/\.manedsrutenett tr\s*\{([^}]*)\}/)).toContain('display: grid');
    expect(regel(/\.manedsrutenett__dag\s*\{([^}]*)\}/)).toContain('grid-template-rows: subgrid');
    expect(css).not.toMatch(/overflow: hidden|text-overflow|line-clamp/);
    expect(css).not.toMatch(/(?<!min-)height: /);
  });

  it('har «+N flere» med klikkmål på minst 44 px', () => {
    const flere = regel(/\.manedsrutenett__flere\s*\{([^}]*)\}/);
    expect(flere).toContain('min-height: var(--space-target-min)');
    expect(flere).toContain('min-width: var(--space-target-min)');
  });

  it('tegner fokusringen til «+N flere» over blokken over', () => {
    const fokus = regel(/\.manedsrutenett__flere:focus-visible\s*\{([^}]*)\}/);
    expect(fokus).toContain('position: relative');
    // The blocks have z-index 1.
    expect(fokus).toContain('z-index: 2');
  });

  it('har tabulære tall i rutenettet', () => {
    vis(2026, 3);
    expect(tabell().classList.contains('tabular-nums')).toBe(true);
  });
});
