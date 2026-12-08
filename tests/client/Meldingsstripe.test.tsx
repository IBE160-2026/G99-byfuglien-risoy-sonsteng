import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Meldingsstripe } from '../../client/src/felles/Meldingsstripe';

afterEach(() => {
  cleanup();
  // Also after a failing test, so nothing leaks into the next one.
  vi.useRealTimers();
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
