import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Arvelger } from '../../client/src/arshjul/Arvelger';

afterEach(() => {
  cleanup();
});

function Velger({ start = 2026, valgt = () => {} }: { start?: number; valgt?: (ar: number) => void }) {
  const [ar, setAr] = useState(start);
  return (
    <Arvelger
      valgtAr={ar}
      onByttAr={(nytt) => {
        valgt(nytt);
        setAr(nytt);
      }}
    />
  );
}

const velger = () => screen.getByRole('navigation', { name: 'Kalenderår' });
const valgtAr = () => velger().querySelector('[aria-current="page"]');
const knapp = (name: string) => within(velger()).getByRole('button', { name });
const forrige = () => within(velger()).getByRole('button', { name: /^Forrige kalenderår/ });
const neste = () => within(velger()).getByRole('button', { name: /^Neste kalenderår/ });

/** What is visible in the picker, without the decorative separators. */
const synlig = () =>
  [...velger().children].filter((e) => e.getAttribute('aria-hidden') !== 'true').map((e) => e.textContent);

/** For tests that click through many years: they take seconds, and passed the default 5 s on a loaded machine. */
const LANG_FRIST_MS = 20_000;

describe('kalenderårvelgeren', () => {
  it('viser «‹ 2025», valgt år og «2027 ›» (UX-01)', () => {
    render(<Velger />);
    expect(synlig()).toEqual(['‹ 2025', '2026', '2027 ›']);
  });

  it('har to knapper, altså ett tabulatorstopp per retning (UX-01)', () => {
    render(<Velger />);
    const knapper = within(velger()).getAllByRole('button');
    expect(knapper).toHaveLength(2);
    for (const k of knapper) expect(k.tabIndex).toBe(0);
  });

  it('har tilgjengelig navn som inneholder den synlige teksten, og skjuler pilen for skjermleser', () => {
    render(<Velger />);
    for (const k of within(velger()).getAllByRole('button')) {
      const aar = /\d{4}/.exec(k.textContent ?? '')![0];
      expect(k.getAttribute('aria-label')).toContain(aar);
      expect(k.querySelector('[aria-hidden="true"]')).not.toBeNull();
    }
  });

  it('markerer valgt år med aria-current; det er ikke en knapp', () => {
    render(<Velger />);
    expect(velger().querySelectorAll('[aria-current]')).toHaveLength(1);
    expect(valgtAr()?.textContent).toBe('2026');
    expect(valgtAr()?.closest('button')).toBeNull();
    expect(within(velger()).getAllByRole('button')).toHaveLength(2);
  });

  it('gir knappene navn med målåret', () => {
    render(<Velger />);
    expect(forrige().getAttribute('aria-label')).toBe('Forrige kalenderår, 2025');
    expect(neste().getAttribute('aria-label')).toBe('Neste kalenderår, 2027');
    for (const k of within(velger()).getAllByRole('button')) expect(k.getAttribute('type')).toBe('button');
  });

  it.each([
    ['Forrige kalenderår, 2025', 2025],
    ['Neste kalenderår, 2027', 2027],
  ])('«%s» velger %i', (navn, ventet) => {
    const valgt = vi.fn();
    render(<Velger valgt={valgt} />);
    fireEvent.click(knapp(navn));
    expect(valgt).toHaveBeenCalledExactlyOnceWith(ventet);
    expect(synlig()).toEqual([`‹ ${ventet - 1}`, String(ventet), `${ventet + 1} ›`]);
  });

  it.each([
    ['neste-knappen', () => neste(), 'Neste kalenderår, 2028'],
    ['forrige-knappen', () => forrige(), 'Forrige kalenderår, 2024'],
  ])('beholder fokus på samme knapp etter bytte med %s', (_navn, finn, navnEtter) => {
    render(<Velger />);
    const valgt = finn() as HTMLButtonElement;
    valgt.focus();
    fireEvent.click(valgt);
    expect(document.activeElement).toBe(valgt);
    expect(knapp(navnEtter)).toBe(valgt);
  });

  it('har ingen grense bakover eller framover', () => {
    render(<Velger />);
    for (let i = 0; i < 27; i++) fireEvent.click(forrige());
    expect(valgtAr()?.textContent).toBe('1999');
    for (let i = 0; i < 101; i++) fireEvent.click(neste());
    expect(valgtAr()?.textContent).toBe('2100');
  }, LANG_FRIST_MS);
});

const css = readFileSync(path.resolve(import.meta.dirname, '../../client/src/arshjul/Arvelger.css'), 'utf8').replace(
  /\/\*[\s\S]*?\*\//g,
  '',
);

function regler(velgeren: RegExp): string {
  return [...css.matchAll(/([^{}]+)\{([^}]*)\}/g)]
    .filter((treff) => velgeren.test((treff[1] ?? '').trim()))
    .map((treff) => treff[2])
    .join('\n');
}

describe('kalenderårvelgerens stil (UX-DR4)', () => {
  it('markerer valgt år nøytralt med 2 px sterk kant, panelbakgrunn og md-avrunding', () => {
    const valgt = regler(/\.arvelger__valgt$/);
    expect(valgt).toContain('border: 2px solid var(--color-line-strong)');
    expect(valgt).toContain('background: var(--color-panel)');
    expect(valgt).toContain('border-radius: var(--radius-md)');
  });

  it('har minst 44 px høye og brede klikkmål', () => {
    const felles = regler(/\.arvelger__knapp,\s*\.arvelger__valgt$/);
    expect(felles).toContain('min-height: var(--space-target-min)');
    expect(felles).toContain('min-width: var(--space-target-min)');
  });

  it('bruker bare variabler og aldri fokusfargen', () => {
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\brgba?\(|\bhsla?\(/i);
    expect(css).not.toContain('--color-focus');
    expect(css).not.toContain('--color-primary');
  });
});
