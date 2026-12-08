/** The release signals of the hook that holds layout changes back during a mouse press. */
import { cleanup, fireEvent, render, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useEtterMuseslipp } from '../../client/src/felles/useEtterMuseslipp';

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

/** A task queued while the mouse button is held. */
function iKo() {
  const { result, unmount } = renderHook(() => useEtterMuseslipp());
  const { container } = render(
    <>
      <select aria-label="Liste">
        <option>A</option>
      </select>
      <input aria-label="Tekst" />
    </>,
  );
  const oppgave = vi.fn();
  fireEvent.mouseDown(document.body, { buttons: 1 });
  result.current(oppgave);
  return { oppgave, unmount, liste: container.querySelector('select')!, tekst: container.querySelector('input')! };
}

describe('useEtterMuseslipp', () => {
  it.each([
    ['«change» på en nedtrekksliste', (e: ReturnType<typeof iKo>) => fireEvent.change(e.liste)],
    ['pointercancel', () => fireEvent(document.body, new Event('pointercancel', { bubbles: true }))],
    ['contextmenu', () => fireEvent.contextMenu(document.body)],
    ['dragend', () => fireEvent.dragEnd(document.body)],
  ])('%s regnes som slipp', (_navn, signal) => {
    const oppsett = iKo();
    signal(oppsett);
    expect(oppsett.oppgave).not.toHaveBeenCalled();
    vi.runAllTimers();
    expect(oppsett.oppgave).toHaveBeenCalledTimes(1);
  });

  it('«change» fra et tekstfelt, som kommer midt i trykket, regnes ikke som slipp', () => {
    const { oppgave, tekst } = iKo();
    // The native event; React's own onChange does not come from it.
    tekst.dispatchEvent(new Event('change', { bubbles: true }));
    vi.runAllTimers();
    expect(oppgave).not.toHaveBeenCalled();
    fireEvent.mouseUp(document.body);
    vi.runAllTimers();
    expect(oppgave).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['venter på slipp', () => undefined],
    ['venter på tidtakeren etter slipp', () => fireEvent.mouseUp(document.body)],
  ])('en oppgave som %s, kjøres ikke etter avmontering', (_navn, forst) => {
    const { oppgave, unmount } = iKo();
    forst();
    unmount();
    fireEvent.mouseUp(document.body);
    vi.runAllTimers();
    expect(oppgave).not.toHaveBeenCalled();
  });
});
