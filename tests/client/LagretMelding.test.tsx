import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LagretMelding } from '../../client/src/aktivitet/LagretMelding';
import { aktivitet } from './fakeApi';

afterEach(() => {
  cleanup();
});

function vis(endring: Parameters<typeof aktivitet>[1], vist: { ar: number; maned?: number } = { ar: 2026 }) {
  const onApneManed = vi.fn();
  const onLukk = vi.fn();
  const resultat = render(
    <LagretMelding aktivitet={aktivitet(1, endring)} vist={vist} onApneManed={onApneManed} onLukk={onLukk} />,
  );
  const tekst = () => resultat.container.querySelector('.meldingsstripe__innhold')?.textContent;
  return { ...resultat, onApneManed, onLukk, tekst };
}

const lenker = () => screen.queryByRole('button', { name: /Gå til/ });

describe('LagretMelding', () => {
  it('viser tittel og periode', () => {
    const { tekst } = vis({});
    expect(tekst()).toBe('Aktiviteten «Skyteøvelse» er lagret (24.03.2026–25.03.2026).');
    expect(lenker()).toBeNull();
  });

  it('viser én dato for en éndagsaktivitet', () => {
    const { tekst } = vis({ tittel: 'Skytedag', sluttdato: '2026-03-24' });
    expect(tekst()).toBe('Aktiviteten «Skytedag» er lagret (24.03.2026).');
  });

  it('sier i årsvisningen at en aktivitet i et annet år ikke vises, med lenken «Gå til ‹måned år› →»', () => {
    const { tekst, onApneManed } = vis({ tittel: 'Vinterøvelse 2027', startdato: '2027-01-12', sluttdato: '2027-01-15' });
    expect(tekst()).toBe(
      'Aktiviteten «Vinterøvelse 2027» er lagret (12.01.2027–15.01.2027). Den vises ikke i 2026. Gå til januar 2027 →',
    );
    const lenke = screen.getByRole('button', { name: 'Gå til januar 2027 →' });
    expect(lenke.classList.contains('text-link')).toBe(true);
    fireEvent.click(lenke);
    expect(onApneManed).toHaveBeenCalledExactlyOnceWith({ ar: 2027, maned: 1 });
  });

  it('lenken peker på startdatoens måned, også over et årsskifte', () => {
    const { tekst, onApneManed } = vis({ startdato: '2026-12-30', sluttdato: '2027-01-02' }, { ar: 2025 });
    expect(tekst()).toContain('Den vises ikke i 2025.');
    fireEvent.click(screen.getByRole('button', { name: 'Gå til desember 2026 →' }));
    expect(onApneManed).toHaveBeenCalledWith({ ar: 2026, maned: 12 });
  });

  it.each([2026, 2027])('gir ingen lenke når aktiviteten berører valgt år %i', (ar) => {
    const { tekst } = vis({ startdato: '2026-12-30', sluttdato: '2027-01-02' }, { ar });
    expect(tekst()).toBe('Aktiviteten «Skyteøvelse» er lagret (30.12.2026–02.01.2027).');
    expect(lenker()).toBeNull();
  });

  it.each([
    ['2026-03-31', '2026-04-02'],
    ['2026-02-28', '2026-03-01'],
    ['2026-01-01', '2026-12-31'],
  ])('gir i månedsvisningen ingen lenke når %s–%s berører vist måned', (startdato, sluttdato) => {
    const { tekst } = vis({ startdato, sluttdato }, { ar: 2026, maned: 3 });
    expect(tekst()).not.toContain('vises ikke');
    expect(lenker()).toBeNull();
  });

  it('sier i månedsvisningen at en aktivitet utenfor måneden ikke vises, også i samme år', () => {
    const { tekst, onApneManed } = vis({ startdato: '2026-04-01', sluttdato: '2026-04-01' }, { ar: 2026, maned: 3 });
    expect(tekst()).toBe('Aktiviteten «Skyteøvelse» er lagret (01.04.2026). Den vises ikke i mars 2026. Gå til april 2026 →');
    fireEvent.click(screen.getByRole('button', { name: 'Gå til april 2026 →' }));
    expect(onApneManed).toHaveBeenCalledWith({ ar: 2026, maned: 4 });
  });

  it('lar tilleggssetningen og lenken følge vist periode', () => {
    const lagret = aktivitet(1, { startdato: '2027-01-12', sluttdato: '2027-01-15' });
    const props = { aktivitet: lagret, onApneManed: vi.fn(), onLukk: vi.fn() };
    const { rerender, container } = render(<LagretMelding {...props} vist={{ ar: 2026 }} />);
    expect(container.textContent).toContain('Den vises ikke i 2026.');
    rerender(<LagretMelding {...props} vist={{ ar: 2027 }} />);
    expect(lenker()).toBeNull();
    expect(screen.queryByText(/vises ikke/)).toBeNull();
    rerender(<LagretMelding {...props} vist={{ ar: 2027, maned: 2 }} />);
    expect(container.textContent).toContain('Den vises ikke i februar 2027.');
    expect(screen.getByRole('button', { name: 'Gå til januar 2027 →' })).toBeTruthy();
    rerender(<LagretMelding {...props} vist={{ ar: 2027, maned: 1 }} />);
    expect(lenker()).toBeNull();
  });

  it('viser tittelen som ren tekst', () => {
    const tittel = '<script>alert(1)</script><b>x</b>';
    const { tekst, container } = vis({ tittel });
    expect(tekst()).toContain(`Aktiviteten «${tittel}» er lagret`);
    expect(container.querySelector('script, b')).toBeNull();
  });

  it('bytter ut innholdet for en ny aktivitet med lik tekst, så den leses opp igjen', () => {
    const props = { vist: { ar: 2026 }, onApneManed: vi.fn(), onLukk: vi.fn() };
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
    const props = { vist: { ar: 2026 }, onApneManed: vi.fn(), onLukk };
    const { container, rerender } = render(<LagretMelding {...props} aktivitet={null} />);
    const omrade = container.querySelector('[aria-live="polite"]');
    expect(omrade!.textContent).toBe('');
    rerender(<LagretMelding {...props} aktivitet={aktivitet(1)} />);
    expect(container.querySelector('[aria-live="polite"]')).toBe(omrade);
    fireEvent.click(screen.getByRole('button', { name: 'Lukk' }));
    expect(onLukk).toHaveBeenCalledTimes(1);
  });
});
