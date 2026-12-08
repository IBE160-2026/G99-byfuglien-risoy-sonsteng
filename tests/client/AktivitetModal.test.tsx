import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AktivitetModal } from '../../client/src/aktivitet/AktivitetModal';
import type { Aktivitet } from '../../shared/api';
import { aktivitet } from './planeksempler';

afterEach(() => {
  cleanup();
  document.body.replaceChildren();
});

const kurs: Aktivitet = { ...aktivitet('2026-03-18'), tittel: 'Førstehjelpskurs' };

function vis() {
  const onLukk = vi.fn();
  render(
    <AktivitetModal
      aktivitet={kurs}
      visning="detaljer"
      onVisning={() => {}}
      onLukk={onLukk}
      onSlettet={() => {}}
      onSlettetEtterLukking={() => {}}
      ukjenteSlettinger={new Map()}
      idag="2026-03-02"
      aktiviteter={[kurs]}
      onPlanEndret={() => {}}
      startHenting={() => () => {}}
    />,
  );
  return { onLukk, dialog: screen.getByRole('dialog') };
}

describe('den felles aktivitetsmodalen', () => {
  it('viser detaljene i én modal med tittelen «Aktivitetsdetaljer»', () => {
    const { dialog } = vis();
    expect(screen.getAllByRole('dialog')).toHaveLength(1);
    expect(screen.getByRole('dialog', { name: 'Aktivitetsdetaljer' })).toBe(dialog);
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(dialog.textContent).toContain('Førstehjelpskurs');
  });

  it('har innledende fokus på selve dialogen', () => {
    const { dialog } = vis();
    expect(document.activeElement).toBe(dialog);
  });

  it('holder fokus inne med «Rediger» først og «Lukk» sist', () => {
    const { dialog } = vis();
    const rediger = screen.getByRole('button', { name: 'Rediger' });
    const lukk = screen.getByRole('button', { name: 'Lukk' });
    expect(fireEvent.keyDown(dialog, { key: 'Tab', shiftKey: true })).toBe(false);
    expect(document.activeElement).toBe(lukk);
    expect(fireEvent.keyDown(lukk, { key: 'Tab' })).toBe(false);
    expect(document.activeElement).toBe(rediger);
  });

  it.each([
    ['«Lukk»', () => fireEvent.click(screen.getByRole('button', { name: 'Lukk' }))],
    ['Esc', () => fireEvent.keyDown(document.activeElement!, { key: 'Escape' })],
  ])('ber om lukking med %s', (_navn, lukk) => {
    const { onLukk } = vis();
    lukk();
    expect(onLukk).toHaveBeenCalledTimes(1);
  });
});
