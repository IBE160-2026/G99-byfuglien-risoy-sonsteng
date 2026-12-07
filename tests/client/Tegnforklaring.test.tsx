import { cleanup, render, screen, within } from '@testing-library/react';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { Tegnforklaring } from '../../client/src/arshjul/Tegnforklaring';

afterEach(cleanup);

/** The category list of the acceptance criteria (EXPERIENCE.md › Kategoriliste). */
const FORVENTET = [
  ['Ø', 'Øvelser og oppdrag'],
  ['U', 'Utdanning og trening'],
  ['S', 'Seremonier og oppstillinger'],
  ['M', 'Møter og planlegging'],
  ['P', 'Personell og velferd'],
  ['L', 'Materiell og logistikk'],
  ['E', 'Inspeksjon og evaluering'],
  ['F', 'Frister'],
  ['A', 'Annet'],
];

const rader = () =>
  within(screen.getByRole('list'))
    .getAllByRole('listitem')
    .map((rad) => [rad.querySelector('.kategorimerke')?.textContent, rad.querySelector('.tegnforklaring__navn')?.textContent]);

describe('Tegnforklaring', () => {
  it('har overskriften «Tegnforklaring», som også navngir området', () => {
    render(<Tegnforklaring />);
    expect(screen.getByRole('heading', { level: 2, name: 'Tegnforklaring' })).toBeTruthy();
    expect(screen.getByRole('complementary', { name: 'Tegnforklaring' })).toBeTruthy();
  });

  it('viser alle ni kodene med fulle navn i kategorilistens rekkefølge, uten antall', () => {
    render(<Tegnforklaring />);
    expect(rader()).toEqual(FORVENTET);
  });

  it('har ingen fokuserbare elementer', () => {
    const { container } = render(<Tegnforklaring />);
    expect(container.querySelectorAll('a, button, input, select, textarea, summary, [tabindex]')).toHaveLength(0);
  });

  it('er lik hver gang den tegnes', () => {
    const forste = render(<Tegnforklaring />).container.textContent;
    cleanup();
    expect(render(<Tegnforklaring />).container.textContent).toBe(forste);
  });
});

const kilde = path.resolve(import.meta.dirname, '../../client/src');

/** All stylesheets of the client, without comments. */
const stilark = readdirSync(kilde, { recursive: true, encoding: 'utf8' })
  .filter((fil) => fil.endsWith('.css'))
  .map((fil) => ({ fil, css: readFileSync(path.join(kilde, fil), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '') }));

const egen = stilark.find((s) => s.fil.endsWith('Tegnforklaring.css'))?.css ?? '';

describe('Tegnforklaring: stil', () => {
  it('skjules ikke av noen regel i noe stilark, heller ikke i mediespørringer', () => {
    // The innermost rules, so rules inside @media are included.
    const regler = stilark.flatMap(({ css }) =>
      [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
        .filter((treff) => /tegnforklaring/i.test(treff[1] ?? ''))
        .map((treff) => treff[2] ?? ''),
    );
    expect(regler.length).toBeGreaterThan(0);
    for (const deklarasjoner of regler) {
      expect(deklarasjoner).not.toMatch(
        /display:\s*none|visibility:\s*(hidden|collapse)|content-visibility|opacity:\s*0(?![.\d])|(?<![\w-])(max-)?(height|width):\s*0|overflow(-[xy])?:\s*(hidden|clip)|text-overflow|clip(-path)?:|position:\s*(absolute|fixed)|transform:|(?<![\w-])(left|top):\s*-/,
      );
    }
  });

  it('bruker bare farger og typografi fra global.css, aldri fokusfargen', () => {
    expect(egen).not.toMatch(/#[0-9a-f]{3,8}\b|\brgba?\(|\bhsla?\(/i);
    expect(egen).not.toMatch(/font-size|font-family|font-weight/);
    expect(egen).not.toContain('--color-focus');
    expect(egen).toContain('font: var(--font-label)');
    expect(egen).toContain('font: var(--font-metadata)');
  });
});
