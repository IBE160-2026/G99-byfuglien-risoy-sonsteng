import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { bererAr } from '../../client/src/aktivitet/bererAr';
import { LagretMelding } from '../../client/src/aktivitet/LagretMelding';
import { aktivitet } from './fakeApi';

afterEach(() => {
  cleanup();
});

describe('bererAr (midlertidig til Story 1.3)', () => {
  it.each([
    ['2026-03-24', '2026-03-25', 2026, true],
    ['2027-01-12', '2027-01-15', 2026, false],
    ['2025-01-12', '2025-01-15', 2026, false],
    ['2026-12-30', '2027-01-02', 2026, true],
    ['2026-12-30', '2027-01-02', 2027, true],
    ['2026-12-30', '2027-01-02', 2028, false],
    ['2025-06-01', '2027-06-01', 2026, true],
    ['2026-12-31', '2026-12-31', 2026, true],
    ['2027-01-01', '2027-01-01', 2026, false],
  ])('%s–%s berører %i: %s', (start, slutt, ar, ventet) => {
    expect(bererAr(start, slutt, ar)).toBe(ventet);
  });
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
