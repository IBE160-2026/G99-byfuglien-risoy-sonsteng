import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Feiloppsummering } from '../../client/src/aktivitet/Feiloppsummering';

afterEach(() => {
  cleanup();
});

const FEIL = [
  { navn: 'sluttdato', etikett: 'Sluttdato' },
  { navn: 'kategori', etikett: 'Kategori' },
] as const;

describe('Feiloppsummering', () => {
  it('er en gruppe navngitt av tittelen, uten aria-live', () => {
    render(<Feiloppsummering feil={FEIL} onVelg={vi.fn()} />);
    const gruppe = screen.getByRole('group', { name: '! 2 felt må rettes før lagring:' });
    expect(gruppe.querySelector('[aria-live]')).toBeNull();
    expect(gruppe.closest('[aria-live], [role="status"], [role="alert"]')).toBeNull();
  });

  it('har en understreket lenke uten pil per felt, i rekkefølgen den får', () => {
    render(<Feiloppsummering feil={FEIL} onVelg={vi.fn()} />);
    const lenker = within(screen.getByRole('group')).getAllByRole('link');
    expect(lenker.map((l) => l.textContent)).toEqual(['Sluttdato', 'Kategori']);
    for (const lenke of lenker) {
      expect(lenke.classList.contains('text-link')).toBe(true);
      expect(lenke.getAttribute('href')).toBeTruthy();
    }
  });

  it('melder valgt felt uten å navigere', () => {
    const onVelg = vi.fn();
    render(<Feiloppsummering feil={FEIL} onVelg={onVelg} />);
    expect(fireEvent.click(screen.getByRole('link', { name: 'Kategori' }))).toBe(false);
    expect(onVelg).toHaveBeenCalledExactlyOnceWith('kategori');
  });

  it('bruker bare farger fra global.css og aldri fokusfargen', () => {
    const css = readFileSync(path.resolve(import.meta.dirname, '../../client/src/aktivitet/Feiloppsummering.css'), 'utf8').replace(
      /\/\*[\s\S]*?\*\//g,
      '',
    );
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\brgba?\(|\bhsla?\(/i);
    expect(css).not.toContain('--color-focus');
    expect(css).toContain('4px solid var(--color-status-blocking-line)');
    expect(css).toContain('min-height: var(--space-target-min)');
  });
});
