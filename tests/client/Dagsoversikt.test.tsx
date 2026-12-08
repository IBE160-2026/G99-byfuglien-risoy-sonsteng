import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { createRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Dagsoversikt, type DagsoversiktEgenskaper } from '../../client/src/maned/Dagsoversikt';
import type { Aktivitet } from '../../shared/api';
import { aktivitet } from './planeksempler';

afterEach(() => {
  cleanup();
});

const kurs: Aktivitet = { ...aktivitet('2026-03-18', '2026-03-19'), tittel: 'Førstehjelpskurs' };
const mote: Aktivitet = { ...aktivitet('2026-03-18'), tittel: 'Koordineringsmøte', kategori: 'M' };

function oversikt(egenskaper: Partial<DagsoversiktEgenskaper> = {}) {
  return (
    <Dagsoversikt
      dato="2026-03-18"
      aktiviteter={[kurs, mote]}
      overskriftRef={createRef<HTMLHeadingElement>()}
      onApneAktivitet={() => {}}
      onLukk={() => {}}
      {...egenskaper}
    />
  );
}

const vis = (egenskaper: Partial<DagsoversiktEgenskaper> = {}) => render(oversikt(egenskaper));

const liste = () => screen.getByRole('region');
const overskrift = () => screen.getByRole('heading', { level: 2 });
const rader = () => within(within(liste()).getByRole('list')).getAllByRole('button');
const lukk = () => screen.getByRole('button', { name: 'Lukk' });

describe('dagsoversikten', () => {
  it('har overskriften som navn, fokuserbar uten tabulatorstopp og merket som fokusmål', () => {
    const ref = createRef<HTMLHeadingElement>();
    vis({ overskriftRef: ref });
    expect(overskrift().textContent).toBe('Onsdag 18. mars 2026 – 2 aktiviteter');
    expect(screen.getByRole('region', { name: 'Onsdag 18. mars 2026 – 2 aktiviteter' })).toBeTruthy();
    expect(overskrift().getAttribute('tabindex')).toBe('-1');
    expect(overskrift().getAttribute('data-fokusmaal')).toBe('dagsoversikt');
    expect(ref.current).toBe(overskrift());
  });

  it('har en knapp per aktivitet i gitt rekkefølge, med tittel og under den datoer og kode', () => {
    vis();
    expect(rader().map((rad) => [...rad.children].map((linje) => linje.textContent))).toEqual([
      ['Førstehjelpskurs', '18.03.2026 – 19.03.2026 · [U]'],
      ['Koordineringsmøte', '18.03.2026 · [M]'],
    ]);
    expect(rader().map((rad) => rad.getAttribute('type'))).toEqual(['button', 'button']);
    expect(rader().map((rad) => rad.tabIndex)).toEqual([0, 0]);
  });

  it('har fullt kategorinavn i radens tilgjengelige navn', () => {
    vis();
    expect(rader().map((rad) => rad.getAttribute('aria-label'))).toEqual([
      'Førstehjelpskurs, 18.03.2026 – 19.03.2026 · [U], Utdanning og trening',
      'Koordineringsmøte, 18.03.2026 · [M], Møter og planlegging',
    ]);
  });

  it('har «Lukk» etter radene, så tabulatorrekkefølgen er radene og så «Lukk»', () => {
    const onLukk = vi.fn();
    vis({ onLukk });
    expect(within(liste()).getAllByRole('button')).toEqual([...rader(), lukk()]);
    fireEvent.click(lukk());
    expect(onLukk).toHaveBeenCalledTimes(1);
  });

  it('kaller onApneAktivitet med id og raden', () => {
    const onApneAktivitet = vi.fn();
    vis({ onApneAktivitet });
    fireEvent.click(rader()[1]!);
    expect(onApneAktivitet.mock.calls).toEqual([[mote.id, rader()[1]]]);
  });

  it('stopper en holdt Enter på en rad, men ikke et nytt trykk eller mellomrom', () => {
    vis();
    const rad = rader()[0]!;
    // A prevented keydown gives no click from the held key; focus comes back here from the details.
    expect(fireEvent.keyDown(rad, { key: 'Enter', repeat: true })).toBe(false);
    expect(fireEvent.keyDown(rad, { key: 'Enter' })).toBe(true);
    expect(fireEvent.keyDown(rad, { key: ' ' })).toBe(true);
  });

  it('viser en tittel med HTML bokstavelig', () => {
    const tittel = '<img src=x onerror=alert(1)>';
    vis({ aktiviteter: [{ ...mote, tittel }] });
    expect(rader()[0]!.firstElementChild!.textContent).toBe(tittel);
    expect(liste().querySelector('img')).toBeNull();
  });

  it('er ikke en modal: ingen dialog og ingen sperret bakgrunn', () => {
    vis();
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.querySelector('[inert], [aria-modal]')).toBeNull();
  });

  it('bruker aktivitetens id som nøkkel: en rad beholder elementet når en annen kommer foran', () => {
    const { rerender } = vis({ aktiviteter: [mote] });
    const rad = rader()[0]!;
    rerender(oversikt({ aktiviteter: [kurs, mote] }));
    expect(rader()[1]).toBe(rad);
  });

  it('har klikkmål på minst 44 px, bare CSS-variabler og aldri fokusfargen', () => {
    const css = readFileSync(path.resolve(import.meta.dirname, '../../client/src/maned/Dagsoversikt.css'), 'utf8');
    expect(css).toMatch(/\.dagsoversikt__rad\s*\{[^}]*min-height:\s*var\(--space-target-min\)/);
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i);
    expect(css).not.toContain('--color-focus');
    // «Lukk» takes its size from .button.
    vis();
    expect(lukk().classList.contains('button')).toBe(true);
  });
});
