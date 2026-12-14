/**
 * Story 3.11 sluttjustering P06 (statusfarger og ikoner i F8) og P07 (avstand mellom knappene). Utformingen
 * leses fra markup og CSS; kontrasten måles i nettleser og noteres i story-3-11-gjennomforing.md.
 */
import { cleanup, render, screen } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { Oppsummering } from '../../../client/src/fullforing/Oppsummering';
import type { Behandling, GjennomgangForslag } from '../../../client/src/fullforing/regler';

afterEach(() => {
  cleanup();
});

const grunn = { tittel: 'FIKTIV øvelse', ansvarsomrade: 'S3', startdato: '2026-03-10', sluttdato: '2026-03-12', kategori: 'Ø', merknader: '' };
let nr = 0;
const f = (behandling: Behandling): GjennomgangForslag => ({ id: ++nr, behandling, verdier: { ...grunn } });

function vis(forslag: GjennomgangForslag[]) {
  render(<Oppsummering forslag={forslag} valgtAr={2026} planFor={[]} onTilbake={() => {}} onFullfort={() => {}} onTilArshjulet={() => {}} />);
}

const css = (fil: string) =>
  readFileSync(path.resolve(import.meta.dirname, `../../../client/src/${fil}`), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

describe('P06: statuslinjen i oppsummeringen', () => {
  it('har ikon, tekst og statusklasse for godkjent og avvist, og teksten er uendret', () => {
    vis([f('godkjent'), f('godkjent'), f('avvist')]);
    const linje = screen.getByText('2 godkjent', { exact: false }).closest('p')!;
    expect(linje.textContent).toBe('2 godkjent · 1 avvist');
    const [godkjent, avvist] = [...linje.querySelectorAll('.behandlingsstatus')];
    expect(godkjent!.classList.contains('behandlingsstatus--godkjent')).toBe(true);
    expect(avvist!.classList.contains('behandlingsstatus--avvist')).toBe(true);
    for (const del of [godkjent!, avvist!]) {
      expect(del.querySelector('svg[aria-hidden="true"]')).not.toBeNull();
      expect(del.textContent!.trim().length).toBeGreaterThan(0);
    }
  });

  it('bruker samme ikon som gjennomgangen (hake og kryss)', () => {
    vis([f('godkjent'), f('avvist')]);
    const stier = [...document.querySelectorAll('.oppsummering__status path')].map((p) => p.getAttribute('d'));
    expect(stier).toEqual(['M5 12.5l4.5 4.5L19 7.5', 'M6 6l12 12M18 6L6 18']);
  });

  it('beholder den andre tellelinjen i vanlig tekstfarge, uten statusklasse eller ikon (B1)', () => {
    vis([f('godkjent'), f('avvist')]);
    const andre = screen.getByText(/aktivitet lagres/).closest('p')!;
    expect(andre.textContent).toBe('1 aktivitet lagres · 1 forslag forkastes');
    expect(andre.querySelector('svg, [class*="behandlingsstatus"]')).toBeNull();
    expect(andre.className).not.toMatch(/status/);
  });

  it('beholder kalenderår, duplikatvarsel og eksplisitt fullføring', () => {
    vis([f('godkjent')]);
    expect(screen.getByText('Gjelder kalenderår: 2026')).toBeTruthy();
    expect(screen.getByText(/Mulige duplikater må du sjekke selv/)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Fullfør og lagre' })).toBeTruthy();
  });

  it('bruker statustokens (ikke hardkodede farger), også med stilen fra gjennomgangen', () => {
    const stil = css('analyse/Gjennomgang.css');
    expect(stil).toMatch(/\.behandlingsstatus--godkjent\s*\{\s*color: var\(--color-status-approved-text\)/);
    expect(stil).toMatch(/\.behandlingsstatus--avvist\s*\{\s*color: var\(--color-status-rejected-text\)/);
    expect(css('fullforing/Oppsummering.css')).not.toMatch(/#[0-9a-f]{3,8}\b|\brgba?\(/i);
  });
});

describe('P07: avstand mellom knappene', () => {
  it('har knappene i én rad med moderat, konsistent avstand fra tokens, som bryter ved smal bredde', () => {
    vis([f('godkjent')]);
    const rad = document.querySelector('.oppsummering__knapper')!;
    expect([...rad.querySelectorAll('button')].map((b) => b.textContent)).toEqual([
      'Fullfør og lagre',
      'Tilbake til gjennomgangen',
      '← Til årshjulet',
    ]);
    const regel = /\.oppsummering__knapper\s*\{([^}]*)\}/.exec(css('fullforing/Oppsummering.css'))?.[1] ?? '';
    expect(regel).toMatch(/display: flex/);
    expect(regel).toMatch(/flex-wrap: wrap/);
    expect(regel).toMatch(/gap: var\(--space-(2|3)\) var\(--space-gap\)/);
  });

  it('holder prioriteringen: «Fullfør og lagre» primær, de to andre sekundære', () => {
    vis([f('godkjent')]);
    expect(screen.getByRole('button', { name: 'Fullfør og lagre' }).classList.contains('button--primary')).toBe(true);
    expect(screen.getByRole('button', { name: 'Tilbake til gjennomgangen' }).classList.contains('button--secondary')).toBe(true);
    expect(screen.getByRole('button', { name: '← Til årshjulet' }).classList.contains('button--secondary')).toBe(true);
  });
});
