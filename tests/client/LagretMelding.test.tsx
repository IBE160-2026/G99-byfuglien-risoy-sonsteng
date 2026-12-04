import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LagretMelding } from '../../client/src/aktivitet/LagretMelding';
import { aktivitet } from './fakeApi';

afterEach(() => {
  cleanup();
});

function vis(endring: Parameters<typeof aktivitet>[1], valgtAr = 2026) {
  const onByttAr = vi.fn();
  const onLukk = vi.fn();
  const resultat = render(
    <LagretMelding aktivitet={aktivitet(1, endring)} valgtAr={valgtAr} onByttAr={onByttAr} onLukk={onLukk} />,
  );
  const tekst = () => resultat.container.querySelector('.meldingsstripe__innhold')?.textContent;
  return { ...resultat, onByttAr, onLukk, tekst };
}

describe('LagretMelding', () => {
  it('viser tittel og periode', () => {
    const { tekst } = vis({});
    expect(tekst()).toBe('Aktiviteten «Skyteøvelse» er lagret (24.03.2026–25.03.2026).');
    expect(screen.queryByRole('button', { name: /Gå til/ })).toBeNull();
  });

  it('viser én dato for en éndagsaktivitet', () => {
    const { tekst } = vis({ tittel: 'Skytedag', sluttdato: '2026-03-24' });
    expect(tekst()).toBe('Aktiviteten «Skytedag» er lagret (24.03.2026).');
  });

  it('sier at en aktivitet i et annet år ikke vises, med lenken «Gå til ‹år›» uten pil', () => {
    const { tekst, onByttAr } = vis({ tittel: 'Vinterøvelse 2027', startdato: '2027-01-12', sluttdato: '2027-01-15' });
    expect(tekst()).toContain('Aktiviteten «Vinterøvelse 2027» er lagret (12.01.2027–15.01.2027). Den vises ikke i 2026.');
    const lenke = screen.getByRole('button', { name: 'Gå til 2027' });
    expect(lenke.textContent).toBe('Gå til 2027');
    expect(lenke.classList.contains('text-link')).toBe(true);
    fireEvent.click(lenke);
    expect(onByttAr).toHaveBeenCalledExactlyOnceWith(2027);
  });

  it('lenken peker på startdatoens år, også for et tidligere år', () => {
    const { onByttAr } = vis({ startdato: '2024-12-30', sluttdato: '2025-01-02' });
    fireEvent.click(screen.getByRole('button', { name: 'Gå til 2024' }));
    expect(onByttAr).toHaveBeenCalledWith(2024);
  });

  it.each([2026, 2027])('gir ingen lenke når aktiviteten berører valgt år %i', (valgtAr) => {
    const { tekst } = vis({ startdato: '2026-12-30', sluttdato: '2027-01-02' }, valgtAr);
    expect(tekst()).toBe('Aktiviteten «Skyteøvelse» er lagret (30.12.2026–02.01.2027).');
    expect(screen.queryByRole('button', { name: /Gå til/ })).toBeNull();
  });

  it('lenken forsvinner når året vises', () => {
    const lagret = aktivitet(1, { startdato: '2027-01-12', sluttdato: '2027-01-15' });
    const props = { aktivitet: lagret, onByttAr: vi.fn(), onLukk: vi.fn() };
    const { rerender } = render(<LagretMelding {...props} valgtAr={2026} />);
    rerender(<LagretMelding {...props} valgtAr={2027} />);
    expect(screen.queryByRole('button', { name: /Gå til/ })).toBeNull();
    expect(screen.queryByText(/vises ikke/)).toBeNull();
  });

  it('viser tittelen som ren tekst', () => {
    const tittel = '<script>alert(1)</script><b>x</b>';
    const { tekst, container } = vis({ tittel });
    expect(tekst()).toContain(`Aktiviteten «${tittel}» er lagret`);
    expect(container.querySelector('script, b')).toBeNull();
  });

  it('bytter ut innholdet for en ny aktivitet med lik tekst, så den leses opp igjen', () => {
    const props = { valgtAr: 2026, onByttAr: vi.fn(), onLukk: vi.fn() };
    const { container, rerender } = render(<LagretMelding {...props} aktivitet={aktivitet(1)} />);
    const innhold = () => container.querySelector('.meldingsstripe__innhold > span')!;
    const forste = innhold();
    rerender(<LagretMelding {...props} aktivitet={aktivitet(2)} />);
    expect(innhold().textContent).toBe(forste.textContent);
    expect(innhold()).not.toBe(forste);
    expect(forste.isConnected).toBe(false);
  });

  it('har et vedvarende område uten melding, og «Lukk» med melding', () => {
    const onLukk = vi.fn();
    const props = { valgtAr: 2026, onByttAr: vi.fn(), onLukk };
    const { container, rerender } = render(<LagretMelding {...props} aktivitet={null} />);
    const omrade = container.querySelector('[aria-live="polite"]');
    expect(omrade!.textContent).toBe('');
    rerender(<LagretMelding {...props} aktivitet={aktivitet(1)} />);
    expect(container.querySelector('[aria-live="polite"]')).toBe(omrade);
    fireEvent.click(screen.getByRole('button', { name: 'Lukk' }));
    expect(onLukk).toHaveBeenCalledTimes(1);
  });
});
