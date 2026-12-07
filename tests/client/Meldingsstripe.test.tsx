import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Meldingsstripe } from '../../client/src/felles/Meldingsstripe';

afterEach(() => {
  cleanup();
  // Also after a failing test, so nothing leaks into the next one.
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  document.body.innerHTML = '';
});

describe('Meldingsstripe', () => {
  it('har et vedvarende aria-live="polite"-område, også uten melding', () => {
    const { container, rerender } = render(<Meldingsstripe onLukk={vi.fn()}>{null}</Meldingsstripe>);
    const omrade = container.querySelector('[aria-live="polite"]');
    expect(omrade).not.toBeNull();
    expect(omrade!.textContent).toBe('');
    expect(screen.queryByRole('button')).toBeNull();
    rerender(<Meldingsstripe onLukk={vi.fn()}>Lagret.</Meldingsstripe>);
    expect(container.querySelector('[aria-live="polite"]')).toBe(omrade);
    expect(omrade!.textContent).toContain('Lagret.');
  });

  it.each([
    ['null', null],
    ['undefined', undefined],
    ['false', false],
    ['true', true],
    ['tom tekst', ''],
  ])('viser ingen stripe for %s', (_navn, innhold) => {
    const { container } = render(<Meldingsstripe onLukk={vi.fn()}>{innhold}</Meldingsstripe>);
    expect(container.querySelector('.meldingsstripe')).toBeNull();
    expect(screen.queryByRole('button')).toBeNull();
    expect(container.querySelector('[aria-live="polite"]')).not.toBeNull();
  });

  it('viser stripen for tallet 0', () => {
    const { container } = render(<Meldingsstripe onLukk={vi.fn()}>{0}</Meldingsstripe>);
    expect(container.querySelector('.meldingsstripe__innhold')?.textContent).toBe('0');
  });

  it('har «Lukk», og flytter ikke fokus', () => {
    const onLukk = vi.fn();
    const annet = document.createElement('button');
    document.body.append(annet);
    annet.focus();
    render(<Meldingsstripe onLukk={onLukk}>Lagret.</Meldingsstripe>);
    expect(document.activeElement).toBe(annet);
    const lukk = screen.getByRole('button', { name: 'Lukk' });
    expect(lukk.getAttribute('type')).toBe('button');
    fireEvent.click(lukk);
    expect(onLukk).toHaveBeenCalledTimes(1);
    annet.remove();
  });

  it('forsvinner ikke av seg selv', () => {
    vi.useFakeTimers();
    render(<Meldingsstripe onLukk={vi.fn()}>Lagret.</Meldingsstripe>);
    expect(vi.getTimerCount()).toBe(0);
    vi.advanceTimersByTime(10 * 60_000);
    expect(screen.getByText('Lagret.')).toBeTruthy();
  });
});

describe('Meldingsstripe ved rulling', () => {
  const css = readFileSync(path.resolve(import.meta.dirname, '../../client/src/felles/Meldingsstripe.css'), 'utf8');
  const rulleavstand = () => document.documentElement.style.scrollPaddingTop;

  it('festes øverst i synsfeltet, over innholdet og under modalen, bare når den har en melding', () => {
    const { container, rerender } = render(<Meldingsstripe onLukk={vi.fn()}>{null}</Meldingsstripe>);
    const omrade = container.querySelector('[aria-live="polite"]')!;
    expect(omrade.className).toBe('');
    rerender(<Meldingsstripe onLukk={vi.fn()}>Lagret.</Meldingsstripe>);
    expect(omrade.className).toBe('meldingsstripe-omrade');
    const regel = /\.meldingsstripe-omrade\s*\{([^}]*)\}/.exec(css)?.[1] ?? '';
    expect(regel).toContain('position: sticky');
    expect(regel).toContain('top: 0');
    const modal = readFileSync(path.resolve(import.meta.dirname, '../../client/src/felles/Modal.css'), 'utf8');
    const lag = (tekst: string) => Number(/z-index: (\d+)/.exec(tekst)?.[1]);
    expect(lag(regel)).toBeGreaterThan(2);
    expect(lag(regel)).toBeLessThan(lag(modal));
  });

  it('holder rulling til fokus klar av stripen, og rydder opp når den lukkes eller fjernes', () => {
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(77);
    const { rerender, unmount } = render(<Meldingsstripe onLukk={vi.fn()}>{null}</Meldingsstripe>);
    expect(rulleavstand()).toBe('');
    rerender(<Meldingsstripe onLukk={vi.fn()}>Lagret.</Meldingsstripe>);
    expect(rulleavstand()).toBe('85px');
    rerender(<Meldingsstripe onLukk={vi.fn()}>{null}</Meldingsstripe>);
    expect(rulleavstand()).toBe('');
    rerender(<Meldingsstripe onLukk={vi.fn()}>Slettet.</Meldingsstripe>);
    unmount();
    expect(rulleavstand()).toBe('');
    vi.restoreAllMocks();
  });

  it.each([
    ['dekker', 8, 1],
    ['ikke dekker', 200, 0],
  ])('ruller et element med fokus fram igjen bare når stripen %s det idet den vises', (_navn, topp, antall) => {
    const annet = document.createElement('button');
    annet.scrollIntoView = vi.fn();
    document.body.append(annet);
    annet.focus();
    const ramme = (top: number, bottom: number) => ({ top, bottom }) as DOMRect;
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
      return this === annet ? ramme(topp, topp + 40) : ramme(0, 78);
    });
    render(<Meldingsstripe onLukk={vi.fn()}>Slettet.</Meldingsstripe>);
    expect(annet.scrollIntoView).toHaveBeenCalledTimes(antall);
    expect(document.activeElement).toBe(annet);
    annet.remove();
    vi.restoreAllMocks();
  });
});

describe('Meldingsstripe: kontroller i selve stripen og musebruk', () => {
  const css = readFileSync(path.resolve(import.meta.dirname, '../../client/src/felles/Meldingsstripe.css'), 'utf8');

  it('lar ikke fokus på «Lukk» eller lenken rulle siden: de får negativ rullemarg lik polstringen', () => {
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(77);
    const { container } = render(<Meldingsstripe onLukk={vi.fn()}>Lagret.</Meldingsstripe>);
    const omrade = container.querySelector<HTMLElement>('[aria-live]')!;
    expect(omrade.style.getPropertyValue('--stripe-rulleplass')).toBe('85px');
    expect(css).toMatch(/\.meldingsstripe-omrade \*\s*\{\s*scroll-margin-top: calc\(-1 \* var\(--stripe-rulleplass, 0px\)\);/);
    vi.restoreAllMocks();
  });

  it('gir onLukk hendelsen, så musebruk kan skilles fra tastatur', () => {
    const onLukk = vi.fn();
    render(<Meldingsstripe onLukk={onLukk}>Lagret.</Meldingsstripe>);
    fireEvent.click(screen.getByRole('button', { name: 'Lukk' }), { detail: 1 });
    expect(onLukk.mock.calls[0]?.[0]?.detail).toBe(1);
  });
});

describe('Meldingsstripe: når fokus skal rulles fram', () => {
  const ramme = (top: number, bottom: number) => ({ top, bottom }) as DOMRect;

  /** Focuses `element` and gives it and the strip the given positions. */
  function plasser(element: Element, elementTopp: number, stripeTopp = 0) {
    (element as HTMLElement).focus();
    element.scrollIntoView = vi.fn();
    element.getBoundingClientRect = () => ramme(elementTopp, elementTopp + 40);
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(ramme(stripeTopp, stripeTopp + 78));
  }

  it('gjelder også en sektor i årshjulet (SVG)', () => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const sektor = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    sektor.setAttribute('tabindex', '0');
    svg.append(sektor);
    document.body.append(svg);
    plasser(sektor, 8);
    render(<Meldingsstripe onLukk={vi.fn()}>Slettet.</Meldingsstripe>);
    expect(sektor.scrollIntoView).toHaveBeenCalledTimes(1);
  });

  it('skjer ikke når stripen står på sin vanlige plass', () => {
    const knapp = document.createElement('button');
    document.body.append(knapp);
    plasser(knapp, 208, 128);
    render(<Meldingsstripe onLukk={vi.fn()}>Lagret.</Meldingsstripe>);
    expect(knapp.scrollIntoView).not.toHaveBeenCalled();
  });

  it('skjer ikke for fokus i en dialog, som ligger over stripen', () => {
    const dialog = document.createElement('div');
    dialog.setAttribute('role', 'dialog');
    const knapp = document.createElement('button');
    dialog.append(knapp);
    document.body.append(dialog);
    plasser(knapp, 8);
    render(<Meldingsstripe onLukk={vi.fn()}>Lagret.</Meldingsstripe>);
    expect(knapp.scrollIntoView).not.toHaveBeenCalled();
  });

  it('gjentas når stripen vokser, ikke ellers, og observatøren kobles fra', () => {
    let meld = () => {};
    const disconnect = vi.fn();
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(kall: () => void) {
          meld = kall;
        }
        observe() {}
        disconnect = disconnect;
      },
    );
    const hoyde = vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(78);
    const knapp = document.createElement('button');
    document.body.append(knapp);
    plasser(knapp, 8);
    const { unmount } = render(<Meldingsstripe onLukk={vi.fn()}>Lagret.</Meldingsstripe>);
    expect(knapp.scrollIntoView).toHaveBeenCalledTimes(1);
    meld();
    expect(knapp.scrollIntoView).toHaveBeenCalledTimes(1);
    hoyde.mockReturnValue(120);
    meld();
    expect(knapp.scrollIntoView).toHaveBeenCalledTimes(2);
    expect(document.documentElement.style.scrollPaddingTop).toBe('128px');
    unmount();
    expect(disconnect).toHaveBeenCalledTimes(1);
  });
});
