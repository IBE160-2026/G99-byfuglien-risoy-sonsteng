// Story 3.8: «Forkast gjennomgang» and its confirmation (UX-DR9, UX-DR38).
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ForkastGjennomgang } from '../../client/src/analyse/ForkastGjennomgang';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const SPORSMAL = 'Forslagene og endringene du har gjort i gjennomgangen, går tapt. Ingen nye aktiviteter lagres.';

function apne() {
  const onForkast = vi.fn();
  const hent = vi.fn();
  vi.stubGlobal('fetch', hent);
  render(<ForkastGjennomgang onForkast={onForkast} />);
  const utloser = screen.getByRole('button', { name: 'Forkast gjennomgang' });
  utloser.focus();
  fireEvent.click(utloser);
  return { onForkast, hent, utloser };
}

const fortsett = () => screen.getByRole('button', { name: 'Fortsett gjennomgangen' });
const forkast = () => screen.getByRole('button', { name: 'Forkast uten å lagre' });

describe('ForkastGjennomgang', () => {
  it('viser ingen dialog før brukeren velger «Forkast gjennomgang»', () => {
    render(<ForkastGjennomgang onForkast={() => undefined} />);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('spør i en dialog med det trygge valget først, fremhevet og i fokus', () => {
    apne();
    const dialog = screen.getByRole('dialog', { name: 'Forkaste gjennomgangen?' });
    expect(dialog.textContent).toContain(SPORSMAL);
    expect([...dialog.querySelectorAll('button')]).toEqual([fortsett(), forkast()]);
    expect(fortsett().className).toContain('button--primary');
    expect(forkast().className).toContain('button--secondary');
    expect(document.activeElement).toBe(fortsett());
    // The question is read with the focused button.
    const beskrivelse = fortsett().getAttribute('aria-describedby')!;
    expect(document.getElementById(beskrivelse)!.textContent).toBe(SPORSMAL);
  });

  it('holder fokus inne i dialogen', () => {
    const { utloser } = apne();
    forkast().focus();
    fireEvent.keyDown(forkast(), { key: 'Tab' });
    expect(document.activeElement).toBe(fortsett());
    fireEvent.keyDown(fortsett(), { key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(forkast());
    utloser.focus();
    expect(screen.getByRole('dialog').contains(document.activeElement)).toBe(true);
  });

  it.each([
    ['«Fortsett gjennomgangen»', () => fireEvent.click(fortsett())],
    ['Esc', () => fireEvent.keyDown(fortsett(), { key: 'Escape' })],
  ])('lukker uten å forkaste med %s og gir fokus tilbake', (_navn, velg) => {
    const { onForkast, utloser } = apne();
    velg();
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(onForkast).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(utloser);
  });

  it('forkaster én gang med «Forkast uten å lagre», uten nettverkskall', () => {
    const { onForkast, hent } = apne();
    fireEvent.click(forkast(), { detail: 1 });
    expect(onForkast).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(hent).not.toHaveBeenCalled();
  });

  it('lar ikke et holdt Enter eller andre klikk i et dobbeltklikk forkaste', () => {
    const { onForkast } = apne();
    expect(fireEvent.keyDown(forkast(), { key: 'Enter', repeat: true })).toBe(false);
    fireEvent.click(forkast(), { detail: 2 });
    expect(onForkast).not.toHaveBeenCalled();
    expect(screen.queryByRole('dialog')).not.toBeNull();
  });

  it('åpner ikke dialogen med et holdt Enter', () => {
    render(<ForkastGjennomgang onForkast={() => undefined} />);
    const utloser = screen.getByRole('button', { name: 'Forkast gjennomgang' });
    expect(fireEvent.keyDown(utloser, { key: 'Enter', repeat: true })).toBe(false);
  });

  it('sperrer holdt Enter også på «Fortsett», og Esc med repeat lukker ikke', () => {
    apne();
    expect(fireEvent.keyDown(fortsett(), { key: 'Enter', repeat: true })).toBe(false);
    fireEvent.keyDown(fortsett(), { key: 'Escape', repeat: true });
    expect(screen.queryByRole('dialog')).not.toBeNull();
  });

  it('begge knappene peker på spørsmålsteksten', () => {
    apne();
    for (const knapp of [fortsett(), forkast()]) {
      expect(document.getElementById(knapp.getAttribute('aria-describedby')!)!.textContent).toBe(SPORSMAL);
    }
  });

  it('forkaster med tastatur (detail 0)', () => {
    const { onForkast } = apne();
    fireEvent.click(forkast(), { detail: 0 });
    expect(onForkast).toHaveBeenCalledTimes(1);
  });

  it('gir fokus tilbake også når utløseren ikke hadde fokus før klikket', () => {
    render(<ForkastGjennomgang onForkast={() => undefined} />);
    const utloser = screen.getByRole('button', { name: 'Forkast gjennomgang' });
    fireEvent.click(utloser);
    fireEvent.click(fortsett());
    expect(document.activeElement).toBe(utloser);
  });
});
