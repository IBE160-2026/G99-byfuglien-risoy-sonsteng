import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Manedsnavigasjon } from '../../client/src/maned/Manedsnavigasjon';
import type { Maned } from '../../shared/dato';

afterEach(() => {
  cleanup();
});

function Navigasjon({ start, onByttManed, onTilArsvisning }: { start: Maned; onByttManed?: (m: Maned) => void; onTilArsvisning?: () => void }) {
  const [vist, setVist] = useState(start);
  return (
    <Manedsnavigasjon
      ar={vist.ar}
      maned={vist.maned}
      onByttManed={(ny) => {
        setVist(ny);
        onByttManed?.(ny);
      }}
      onTilArsvisning={onTilArsvisning ?? (() => {})}
    />
  );
}

const nav = () => screen.getByRole('navigation', { name: 'Måned' });
const tittel = () => screen.getByRole('heading', { level: 1 });
const knapp = (name: string) => screen.getByRole('button', { name });
/** The month navigation in reading order: the accessible name of each part that is not a separator. */
const deler = () =>
  [...nav().children]
    .filter((el) => el.getAttribute('aria-hidden') !== 'true')
    .map((el) => el.getAttribute('aria-label') ?? el.textContent);

describe('månedsnavigasjonen', () => {
  it('merker sidetittelen som fokusmålet for måneden', () => {
    render(<Navigasjon start={{ ar: 2026, maned: 3 }} />);
    expect(document.querySelectorAll('[data-fokusmaal="maned"]')).toHaveLength(1);
    expect(tittel().getAttribute('data-fokusmaal')).toBe('maned');
  });

  it('har formen «◀ Februar 2026 | Mars 2026 | April 2026 ▶» og «Til årsvisning (2026)»', () => {
    render(<Navigasjon start={{ ar: 2026, maned: 3 }} />);
    expect(nav().textContent).toBe('◀Februar 2026|Mars 2026|April 2026▶');
    expect(deler()).toEqual([
      'Forrige måned: Februar 2026',
      'Mars 2026',
      'Neste måned: April 2026',
    ]);
    expect(tittel().textContent).toBe('Mars 2026');
    expect(tittel().getAttribute('aria-current')).toBe('page');
    expect(nav().querySelectorAll('[aria-current]')).toHaveLength(1);
    expect(nav().contains(tittel())).toBe(true);
    const til = knapp('Til årsvisning (2026)');
    expect(nav().contains(til)).toBe(false);
    expect(nav().compareDocumentPosition(til) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.getAllByRole('button').every((b) => b.getAttribute('type') === 'button')).toBe(true);
  });

  it('gir sidetittelen fokus uten å gjøre den til et tabulatorstopp', () => {
    render(<Navigasjon start={{ ar: 2026, maned: 3 }} />);
    expect(tittel().getAttribute('tabindex')).toBe('-1');
    expect(document.activeElement).toBe(tittel());
  });

  it('har én knapp, og dermed ett tabulatorstopp, per retning, med pil og månedsnavn i samme knapp', () => {
    render(<Navigasjon start={{ ar: 2026, maned: 3 }} />);
    const knapper = within(nav()).getAllByRole('button');
    expect(knapper.map((b) => b.textContent)).toEqual(['◀Februar 2026', 'April 2026▶']);
    expect(knapper.every((b) => b.tabIndex === 0)).toBe(true);
    expect(nav().querySelectorAll('button, [href], [tabindex]:not([tabindex="-1"])')).toHaveLength(2);
  });

  it('har et tilgjengelig navn som inneholder den synlige månedsteksten (WCAG 2.5.3)', () => {
    render(<Navigasjon start={{ ar: 2026, maned: 3 }} />);
    for (const b of within(nav()).getAllByRole('button')) {
      const synlig = [...b.children].filter((el) => el.getAttribute('aria-hidden') !== 'true').map((el) => el.textContent);
      expect(synlig).toHaveLength(1);
      expect(b.getAttribute('aria-label')).toContain(synlig[0]);
    }
  });

  it.each([
    ['pilen', '◀'],
    ['månedsnavnet', 'Februar 2026'],
    ['pilen', '▶'],
    ['månedsnavnet', 'April 2026'],
  ])('klikk på %s «%s» bytter måned, og fokus står på sidetittelen', (_navn, tekst) => {
    render(<Navigasjon start={{ ar: 2026, maned: 3 }} />);
    const del = within(nav()).getByText(tekst);
    const ventet = tekst === '◀' || tekst === 'Februar 2026' ? 'Februar 2026' : 'April 2026';
    act(() => del.closest('button')?.focus());
    fireEvent.click(del);
    expect(tittel().textContent).toBe(ventet);
    expect(document.activeElement).toBe(tittel());
  });

  it('går over årsskiftet og tilbake, med fokus på sidetittelen etter hvert bytte', () => {
    const onByttManed = vi.fn();
    render(<Navigasjon start={{ ar: 2026, maned: 12 }} onByttManed={onByttManed} />);
    fireEvent.click(knapp('Neste måned: Januar 2027'));
    expect(onByttManed).toHaveBeenLastCalledWith({ ar: 2027, maned: 1 });
    expect(nav().textContent).toBe('◀Desember 2026|Januar 2027|Februar 2027▶');
    expect(knapp('Til årsvisning (2027)')).toBeTruthy();
    expect(document.activeElement).toBe(tittel());
    act(() => knapp('Forrige måned: Desember 2026').focus());
    fireEvent.click(knapp('Forrige måned: Desember 2026'));
    expect(onByttManed).toHaveBeenLastCalledWith({ ar: 2026, maned: 12 });
    expect(tittel().textContent).toBe('Desember 2026');
    expect(knapp('Til årsvisning (2026)')).toBeTruthy();
    expect(document.activeElement).toBe(tittel());
  });

  it('flytter ikke fokus ved en ny rendring av samme måned', () => {
    const props = { onByttManed: () => {}, onTilArsvisning: () => {} };
    const { rerender } = render(<Manedsnavigasjon ar={2026} maned={3} {...props} />);
    const til = knapp('Til årsvisning (2026)');
    act(() => til.focus());
    rerender(<Manedsnavigasjon ar={2026} maned={3} {...props} />);
    expect(document.activeElement).toBe(til);
  });

  it('melder «Til årsvisning»', () => {
    const onTilArsvisning = vi.fn();
    render(<Navigasjon start={{ ar: 2026, maned: 3 }} onTilArsvisning={onTilArsvisning} />);
    fireEvent.click(knapp('Til årsvisning (2026)'));
    expect(onTilArsvisning).toHaveBeenCalledTimes(1);
  });

  it('skjuler pilene og skilletegnene for skjermleser', () => {
    render(<Navigasjon start={{ ar: 2026, maned: 3 }} />);
    const skjult = [...nav().querySelectorAll('[aria-hidden="true"]')].map((el) => el.textContent);
    expect(skjult).toEqual(['◀', '|', '|', '▶']);
    expect(within(nav()).getAllByRole('button')).toHaveLength(2);
  });
});

describe('månedsnavigasjonen: stil', () => {
  const css = readFileSync(path.resolve(import.meta.dirname, '../../client/src/maned/Manedsnavigasjon.css'), 'utf8').replace(
    /\/\*[\s\S]*?\*\//g,
    '',
  );

  it('gir de tre månedsplassene en fast minste bredde i brede vinduer, så det som følger ikke flytter seg', () => {
    render(<Navigasjon start={{ ar: 2026, maned: 5 }} />);
    for (const navn of ['Forrige måned: April 2026', 'Neste måned: Juni 2026']) {
      expect(knapp(navn).classList.contains('manedsnavigasjon__nabo')).toBe(true);
    }
    const bred = /@media \(min-width: (\d+)px\) \{((?:[^{}]*\{[^}]*\})*)\s*\}/.exec(css);
    // 1366 px is a common laptop width; the buttons must stand still there too (approved 2026-12-07).
    expect(Number(bred?.[1])).toBe(1366);
    // The neighbour buttons also hold the arrow, so their width adds a target size to the text.
    expect(/\.manedsnavigasjon__nabo\s*\{([^}]*)\}/.exec(bred?.[2] ?? '')?.[1]).toMatch(
      /min-width: calc\([\d.]+em \+ var\(--space-target-min\)\)/,
    );
    expect(/\.manedsnavigasjon__tittel\s*\{([^}]*)\}/.exec(bred?.[2] ?? '')?.[1]).toMatch(/min-width: [\d.]+em/);
    expect(css.replace(bred?.[0] ?? '', '')).not.toMatch(/min-width: (calc\()?[\d.]+em/);
  });

  it('har plasser brede nok for de lengste månedsnavnene', () => {
    const tall = (monster: RegExp) => Number(monster.exec(css)?.[1]);
    const nabo = tall(/min-width: calc\(([\d.]+)em \+ var\(--space-target-min\)\)/);
    const tittel = tall(/__tittel\s*\{\s*min-width: ([\d.]+)em/);
    // Widest content measured in Edge 2026-12-07: 174 px in a button (18 px type), 255 px in the title (32 px type).
    expect(nabo * 18 + 44).toBeGreaterThanOrEqual(174);
    expect(tittel * 32).toBeGreaterThanOrEqual(255);
  });

  it('holder fokusringen rundt sidetittelen klar av skilletegnene', () => {
    const tokens = readFileSync(path.resolve(import.meta.dirname, '../../client/src/styles/global.css'), 'utf8');
    const px = (navn: string) => Number(new RegExp(`--${navn}: ([0-9]+)px`).exec(tokens)?.[1]);
    const ring = /:focus-visible\s*\{[^}]*outline: (\d+)px[^}]*outline-offset: (\d+)px/.exec(tokens);
    const gap = /\.manedsnavigasjon\s*\{[^}]*gap: var\(--(space-\d)\)/.exec(css)?.[1] ?? '';
    const marg = /\.manedsnavigasjon__tittel\s*\{[^}]*margin: 0 var\(--(space-\d)\)/.exec(css)?.[1] ?? '';
    expect(px(gap) + px(marg)).toBeGreaterThanOrEqual(Number(ring?.[1]) + Number(ring?.[2]));
  });

  it('har klikkmål på minst 44 px', () => {
    const regel = /\.manedsnavigasjon__knapp\s*\{([^}]*)\}/.exec(css)?.[1] ?? '';
    expect(regel).toContain('min-width: var(--space-target-min)');
    expect(regel).toContain('min-height: var(--space-target-min)');
  });

  it('bruker bare farger og typografi fra global.css, aldri fokusfargen, og ingen animasjon', () => {
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\brgba?\(|\bhsla?\(/i);
    expect(css).not.toMatch(/font-size|font-family|font-weight/);
    expect(css).not.toContain('--color-focus');
    expect(css).not.toMatch(/animation|transition/);
  });
});
