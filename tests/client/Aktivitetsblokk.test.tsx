import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Aktivitetsblokk } from '../../client/src/maned/Aktivitetsblokk';
import type { Blokksegment } from '../../client/src/maned/beregnManedsrutenett';
import type { Aktivitet } from '../../shared/api';
import { KATEGORIER } from '../../shared/kategorier';
import { aktivitet } from './planeksempler';

afterEach(() => {
  cleanup();
});

function segment(endring: Partial<Aktivitet> = {}, blokk: Partial<Blokksegment> = {}): Blokksegment {
  const en: Aktivitet = { ...aktivitet('2026-03-24'), tittel: 'Skyteøvelse', kategori: 'Ø', ...endring };
  return {
    aktivitet: en,
    forste: en.startdato,
    siste: en.sluttdato,
    plass: 0,
    fortsFra: false,
    fortsTil: false,
    senStart: false,
    ...blokk,
  };
}

function vis(s: Blokksegment) {
  const apne = vi.fn();
  render(<Aktivitetsblokk segment={s} dager={1} onApneAktivitet={apne} />);
  return { apne, knapp: screen.getByRole('button') };
}

describe('aktivitetsblokken', () => {
  it('viser «Tittel [Kode]» og har tittel, fullt kategorinavn og dato i det tilgjengelige navnet', () => {
    const { knapp } = vis(segment());
    expect(knapp.textContent).toBe('Skyteøvelse [Ø]');
    expect(knapp.getAttribute('type')).toBe('button');
    expect(screen.getByRole('button', { name: 'Skyteøvelse [Ø], Øvelser og oppdrag, 24.03.2026' })).toBe(knapp);
  });

  it('stopper en holdt Enter, men ikke et nytt trykk eller mellomrom', () => {
    const { knapp } = vis(segment());
    // A prevented keydown gives no click from the held key; focus comes back here from the details.
    expect(fireEvent.keyDown(knapp, { key: 'Enter', repeat: true })).toBe(false);
    expect(fireEvent.keyDown(knapp, { key: 'Enter' })).toBe(true);
    expect(fireEvent.keyDown(knapp, { key: ' ' })).toBe(true);
  });

  it.each(KATEGORIER.map((k) => [k.kode, k.navn]))('henter navnet til kategori %s fra kategorilisten', (kode, navn) => {
    const { knapp } = vis(segment({ kategori: kode }));
    expect(knapp.textContent).toBe(`Skyteøvelse [${kode}]`);
    expect(knapp.getAttribute('aria-label')).toBe(`Skyteøvelse [${kode}], ${navn}, 24.03.2026`);
  });

  it('viser en ukjent kategori i planfilen slik den er lagret', () => {
    const { knapp } = vis(segment({ kategori: 'X' }));
    expect(knapp.textContent).toBe('Skyteøvelse [X]');
    expect(knapp.getAttribute('aria-label')).toBe('Skyteøvelse [X], X, 24.03.2026');
  });

  const PERIODE = { startdato: '2026-03-02', sluttdato: '2026-03-13' };
  const PERIODENAVN = 'Skyteøvelse [Ø], Øvelser og oppdrag, 02.03.2026–13.03.2026';

  it.each([
    ['fortsetter i neste uke', { fortsTil: true }, 'Skyteøvelse [Ø] forts. →', 'fortsetter i neste uke'],
    ['fortsetter fra forrige uke', { fortsFra: true }, '← forts. Skyteøvelse [Ø]', 'fortsetter fra forrige uke'],
    [
      'begge veier',
      { fortsFra: true, fortsTil: true },
      '← forts. Skyteøvelse [Ø] forts. →',
      'fortsetter fra forrige uke, fortsetter i neste uke',
    ],
    ['sen start', { fortsFra: true, senStart: true }, '← forts. Skyteøvelse [Ø]', 'startet tidligere'],
    [
      'sen start som går videre',
      { fortsFra: true, senStart: true, fortsTil: true },
      '← forts. Skyteøvelse [Ø] forts. →',
      'startet tidligere, fortsetter i neste uke',
    ],
  ])('%s: merket i teksten og i ord i navnet', (_navn, blokk, tekst, iOrd) => {
    const { knapp } = vis(segment(PERIODE, blokk));
    expect(knapp.textContent).toBe(tekst);
    expect(knapp.getAttribute('aria-label')).toBe(`${PERIODENAVN}, ${iOrd}`);
  });

  it('viser HTML i tittelen bokstavelig, uten å lage elementer (AD-13)', () => {
    const tittel = '<b>Øvelse</b><script>alert(1)</script>';
    const { knapp } = vis(segment({ tittel }));
    expect(knapp.textContent).toBe(`${tittel} [Ø]`);
    expect(knapp.querySelector('b, script')).toBeNull();
    expect(knapp.getAttribute('aria-label')).toContain(tittel);
  });

  it('kaller onApneAktivitet med id-en og knappen', () => {
    const s = segment();
    const { apne, knapp } = vis(s);
    fireEvent.click(knapp);
    expect(apne.mock.calls).toEqual([[s.aktivitet.id, knapp]]);
  });

  it('har dagene og plassen som stilen trenger', () => {
    render(<Aktivitetsblokk segment={segment({}, { plass: 1 })} dager={4} onApneAktivitet={() => {}} />);
    const knapp = screen.getByRole('button');
    expect(knapp.style.getPropertyValue('--blokk-dager')).toBe('4');
    expect(knapp.style.gridRow).toBe('3');
  });
});

describe('aktivitetsblokken: stil', () => {
  const css = readFileSync(path.resolve(import.meta.dirname, '../../client/src/maned/Aktivitetsblokk.css'), 'utf8').replace(
    /\/\*[\s\S]*?\*\//g,
    '',
  );
  const regel = /^\.aktivitetsblokk\s*\{([^}]*)\}/m.exec(css)?.[1] ?? '';

  it('er minst 44 px høy, spenner over dagene sine og bryter lange titler uten å avkorte', () => {
    expect(regel).toContain('min-height: var(--space-target-min)');
    expect(regel).toContain('var(--blokk-dager)');
    expect(regel).toContain('overflow-wrap: anywhere');
    expect(css).not.toMatch(/text-overflow|line-clamp|white-space: nowrap|overflow: hidden|\bheight: \d/);
  });

  it('bruker bare farger og typografi fra global.css, aldri fokusfargen, og ingen kategorifarger', () => {
    expect(regel).toContain('font: var(--font-month-cell-activity)');
    expect(regel).toContain('border-radius: var(--radius-md)');
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\brgba?\(|\bhsla?\(/i);
    expect(css).not.toMatch(/font-size|font-family|font-weight/);
    expect(css).not.toContain('--color-focus');
    expect(css).not.toMatch(/animation|transition|data-kategori/);
  });
});
