import { cleanup, render } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { Kategorimerke } from '../../client/src/felles/Kategorimerke';

afterEach(cleanup);

const merket = (element: HTMLElement) => element.querySelector('.kategorimerke') as HTMLElement;

describe('Kategorimerke', () => {
  it('viser bokstavkode og antall', () => {
    const { container } = render(<Kategorimerke kode="Ø" antall={8} />);
    expect(merket(container).textContent).toBe('Ø 8');
  });

  it('viser bare koden uten antall', () => {
    const { container } = render(<Kategorimerke kode="U" />);
    expect(merket(container).textContent).toBe('U');
  });

  it('forkorter aldri tallet', () => {
    const { container } = render(<Kategorimerke kode="M" antall={105} />);
    expect(merket(container).textContent).toBe('M 105');
  });

  it('har ingen fokuserbare elementer og er likt for alle kategorier', () => {
    const { container } = render(
      <>
        <Kategorimerke kode="Ø" antall={1} />
        <Kategorimerke kode="A" antall={1} />
      </>,
    );
    expect(container.querySelectorAll('a, button, input, [tabindex]')).toHaveLength(0);
    const [forste, andre] = [...container.querySelectorAll('.kategorimerke')];
    expect(forste?.className).toBe(andre?.className);
    expect(forste?.getAttribute('style')).toBeNull();
  });
});

describe('Kategorimerke: stil', () => {
  const css = readFileSync(path.resolve(import.meta.dirname, '../../client/src/felles/Kategorimerke.css'), 'utf8').replace(
    /\/\*[\s\S]*?\*\//g,
    '',
  );

  it('er en pille med hvit flate, 1 px sterk kant og metadata-typografi', () => {
    expect(css).toContain('background: var(--color-background)');
    expect(css).toContain('color: var(--color-text)');
    expect(css).toContain('border: 1px solid var(--color-line-strong)');
    expect(css).toContain('border-radius: var(--radius-full)');
    expect(css).toContain('font: var(--font-metadata)');
    expect(css).toContain('white-space: nowrap');
    // A token on the shared badge; the wheel sets its own tighter padding (Arshjul.css).
    expect(css).toContain('padding: 0 var(--space-2);');
    expect(css).not.toContain('calc(');
    // The font shorthand resets the numerals.
    expect(css.indexOf('font-variant-numeric: tabular-nums')).toBeGreaterThan(css.indexOf('font: var('));
  });

  it('har ingen kategorifarger, egne farger eller egne skriftstørrelser, og kutter ingenting', () => {
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\brgba?\(|\bhsla?\(/i);
    expect(css).not.toMatch(/font-size|font-family|font-weight|text-overflow|overflow:/);
    expect(css).not.toContain('--color-focus');
    expect([...css.matchAll(/var\(--color-[\w-]+\)/g)].map((m) => m[0]).sort()).toEqual([
      'var(--color-background)',
      'var(--color-line-strong)',
      'var(--color-text)',
    ]);
  });
});
