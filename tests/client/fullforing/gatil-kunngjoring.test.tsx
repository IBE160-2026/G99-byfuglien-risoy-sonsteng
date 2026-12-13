/**
 * Story 3.11, code review 13.12 (alternative A, approved by Lars and Sebastian): the reason under «Gå til
 * oppsummering» is shown as before, but only the part about approved suggestions that must be fixed is a live
 * region. The count of unprocessed suggestions is not announced; the message in F7 tells about the choice.
 */
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { GaTilOppsummering } from '../../../client/src/fullforing/GaTilOppsummering';
import { hindringstekst, type Behandling, type GjennomgangForslag } from '../../../client/src/fullforing/regler';

afterEach(cleanup);

const forslag = (id: number, behandling: Behandling, tittel = `F${id}`): GjennomgangForslag => ({
  id,
  behandling,
  verdier: { tittel, ansvarsomrade: '1. tropp', startdato: '2026-03-24', sluttdato: '2026-03-25', kategori: 'Ø', merknader: '' },
});
const FEIL = (id: number) => forslag(id, 'godkjent', '');
const vis = (liste: GjennomgangForslag[]) => <GaTilOppsummering forslag={liste} onGaTil={() => {}} />;
const synlig = () => document.getElementById('ga-til-oppsummering-arsak')!.textContent;
const region = () => screen.getByRole('status');
const MED_FEIL = '1 godkjent forslag har felt som må rettes.';

/** Changes to the live region while `gjor` runs: what a screen reader would be told about. */
function endringer(gjor: () => void): number {
  const observator = new MutationObserver(() => {});
  observator.observe(region(), { childList: true, subtree: true, characterData: true });
  gjor();
  const antall = observator.takeRecords().length;
  observator.disconnect();
  return antall;
}

describe('«Gå til oppsummering»: hva som kunngjøres', () => {
  it.each([
    ['bare ubehandlede', [forslag(1, 'ubehandlet'), forslag(2, 'godkjent')]],
    ['bare feil', [FEIL(1), forslag(2, 'godkjent')]],
    ['begge deler', [FEIL(1), forslag(2, 'ubehandlet')]],
    ['ingen hindringer', [forslag(1, 'godkjent')]],
  ])('viser den samme teksten som før: %s', (_navn, liste) => {
    render(vis(liste));
    expect(synlig()).toBe(hindringstekst(liste) ?? '');
  });

  it('antallet ubehandlede forslag står utenfor live-regionen', () => {
    render(vis([forslag(1, 'ubehandlet'), forslag(2, 'ubehandlet')]));
    expect(synlig()).toContain('2 forslag er ikke behandlet.');
    expect(region().textContent).toBe('');
  });

  it('godkjente forslag som må rettes kunngjøres, uten antallet ubehandlede', () => {
    const { rerender } = render(vis([forslag(1, 'godkjent'), forslag(2, 'ubehandlet')]));
    expect(endringer(() => rerender(vis([FEIL(1), forslag(2, 'ubehandlet')])))).toBeGreaterThan(0);
    expect(region().textContent).toBe(MED_FEIL);
  });

  it('et valg som bare endrer antallet ubehandlede, endrer ikke live-regionen', () => {
    const { rerender } = render(vis([FEIL(1), forslag(2, 'ubehandlet'), forslag(3, 'ubehandlet')]));
    expect(endringer(() => rerender(vis([FEIL(1), forslag(2, 'godkjent'), forslag(3, 'ubehandlet')])))).toBe(0);
  });

  it('når siste forslag behandles og noe fortsatt må rettes, kunngjøres det på nytt', () => {
    const { rerender } = render(vis([FEIL(1), forslag(2, 'ubehandlet')]));
    expect(endringer(() => rerender(vis([FEIL(1), forslag(2, 'avvist')])))).toBeGreaterThan(0);
    expect(region().textContent).toBe(MED_FEIL);
  });
});
