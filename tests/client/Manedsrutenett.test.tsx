import { cleanup, render, screen, within } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it } from 'vitest';
import { Manedsrutenett } from '../../client/src/maned/Manedsrutenett';
import type { Aktivitet } from '../../shared/api';
import { aktivitet } from './planeksempler';

afterEach(() => {
  cleanup();
});

function vis(ar: number, maned: number, aktiviteter: Aktivitet[] = []) {
  return render(<Manedsrutenett ar={ar} maned={maned} aktiviteter={aktiviteter} />);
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

  it('har ingen knapper eller aktiviteter (Story 2.2)', () => {
    const enAktivitet = aktivitet('2026-03-18');
    vis(2026, 3, [enAktivitet]);
    expect(within(tabell()).queryAllByRole('button')).toHaveLength(0);
    expect(document.body.textContent).not.toContain(enAktivitet.tittel);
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
    forsteVisning.innerHTML = renderToString(<Manedsrutenett ar={2026} maned={3} aktiviteter={[]} />);
    const omrade = forsteVisning.querySelector('[role="status"]');
    expect(omrade).not.toBeNull();
    expect(omrade?.textContent).toBe('');
  });

  it('beholder status-området når måneden byttes, så meldingen leses opp', () => {
    const aktiviteter = [aktivitet('2026-03-15')];
    const { rerender } = vis(2026, 3, aktiviteter);
    const omrade = status();
    expect(omrade.textContent).toBe('');
    rerender(<Manedsrutenett ar={2027} maned={1} aktiviteter={aktiviteter} />);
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

  it('har tabulære tall i rutenettet', () => {
    vis(2026, 3);
    expect(tabell().classList.contains('tabular-nums')).toBe(true);
  });
});
