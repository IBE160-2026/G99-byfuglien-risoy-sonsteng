/**
 * Story 3.4: problem badges, the counter and the reason under a field that must
 * be fixed, all computed from the review state (not stored on their own).
 */
import { describe, expect, it } from 'vitest';
import type { Aktivitetsforslag, Feltstatus } from '../../shared/api';
import { feltarsak, problemmerker, telling } from '../../client/src/analyse/gjennomgangsberegning';

function forslag(endringer: Partial<Aktivitetsforslag> = {}): Aktivitetsforslag {
  const felt = (verdi: string, status: Feltstatus = 'ok') => ({ verdi, status });
  return {
    id: 1,
    tittel: felt('Skytedag'),
    ansvarsomrade: felt('1. tropp'),
    startdato: felt('2026-03-24'),
    sluttdato: felt('2026-03-25'),
    kategori: felt('Ø'),
    merknader: felt(''),
    kildeutdrag: [{ tekst: 'Skytedag 24.03.2026', status: 'verifisert' }],
    ...endringer,
  };
}

const tekster = (f: Aktivitetsforslag) => problemmerker(f).map((m) => m.tekst);

describe('problemmerker', () => {
  it('ingen merker for et forslag uten problemer', () => {
    expect(problemmerker(forslag())).toEqual([]);
  });

  it('teller felt som er manglende eller ugyldige', () => {
    const f = forslag({
      ansvarsomrade: { verdi: '', status: 'manglende' },
      sluttdato: { verdi: '2026-03-20', status: 'ugyldig' },
    });
    expect(tekster(f)).toEqual(['! 2 må rettes']);
    expect(problemmerker(f)[0]!.type).toBe('ma-rettes');
  });

  it('«? Usikker» én gang, uansett hvor mange felt som er usikre', () => {
    const f = forslag({ tittel: { verdi: 'X', status: 'usikker' }, kategori: { verdi: 'U', status: 'usikker' } });
    expect(tekster(f)).toEqual(['? Usikker']);
    expect(problemmerker(f)[0]!.type).toBe('usikker');
  });

  it('«Kilde ikke verifisert» når minst ett utdrag ikke er verifisert', () => {
    const f = forslag({
      kildeutdrag: [
        { tekst: 'a', status: 'verifisert' },
        { tekst: 'b', status: 'ikke verifisert' },
      ],
    });
    expect(tekster(f)).toEqual(['Kilde ikke verifisert']);
    expect(problemmerker(f)[0]!.type).toBe('kilde');
  });

  it('«Ingen kilde» uten kildeutdrag', () => {
    expect(tekster(forslag({ kildeutdrag: [] }))).toEqual(['Ingen kilde']);
  });

  it('viser alle merkene hver for seg i fast rekkefølge', () => {
    const f = forslag({
      tittel: { verdi: '', status: 'manglende' },
      kategori: { verdi: 'U', status: 'usikker' },
      kildeutdrag: [{ tekst: 'b', status: 'ikke verifisert' }],
    });
    expect(tekster(f)).toEqual(['! 1 må rettes', '? Usikker', 'Kilde ikke verifisert']);
  });
});

describe('telling', () => {
  it('teller hver behandlingsstatus', () => {
    expect(telling({ 1: 'ubehandlet', 2: 'godkjent', 3: 'avvist', 4: 'ubehandlet' })).toEqual({
      godkjent: 1,
      avvist: 1,
      ubehandlet: 2,
    });
  });

  it('ved start er alle ubehandlet', () => {
    expect(telling({ 1: 'ubehandlet', 2: 'ubehandlet' })).toEqual({ godkjent: 0, avvist: 0, ubehandlet: 2 });
  });
});

describe('feltarsak', () => {
  it('ingen årsak for felt som er ok eller usikre', () => {
    const f = forslag({ kategori: { verdi: 'U', status: 'usikker' } });
    expect(feltarsak(f, 'tittel')).toBeUndefined();
    expect(feltarsak(f, 'kategori')).toBeUndefined();
  });

  it('årsaken fra valider(), som i F4', () => {
    const f = forslag({ sluttdato: { verdi: '2026-03-20', status: 'ugyldig' } });
    expect(feltarsak(f, 'sluttdato')).toEqual({ status: 'ugyldig', arsak: 'sluttdato er før startdato' });
  });

  it('manglende verdi', () => {
    const f = forslag({ ansvarsomrade: { verdi: '', status: 'manglende' } });
    expect(feltarsak(f, 'ansvarsomrade')).toEqual({ status: 'manglende', arsak: 'ansvarsområde er ikke fylt ut' });
  });

  it('ugyldig dato gir samme årsak som i F4, og forslaget endres ikke', () => {
    const f = forslag({ startdato: { verdi: '2026-02-30', status: 'ugyldig' } });
    const før = structuredClone(f);
    expect(feltarsak(f, 'startdato')).toEqual({
      status: 'ugyldig',
      arsak: 'datoen må være en ekte dato skrevet som dd.mm.åååå',
    });
    expect(f).toEqual(før);
  });

  it('gyldige ISO-datoer tolkes som i F4, så sluttdato før startdato har samme årsak', () => {
    const f = forslag({
      startdato: { verdi: '2026-03-24', status: 'ok' },
      sluttdato: { verdi: '2026-03-20', status: 'ugyldig' },
    });
    expect(feltarsak(f, 'sluttdato')).toEqual({ status: 'ugyldig', arsak: 'sluttdato er før startdato' });
    expect(feltarsak(f, 'startdato')).toBeUndefined();
  });

  it('merknad over grensen gir antall tegn for mye', () => {
    const f = forslag({ merknader: { verdi: 'a'.repeat(5_007), status: 'ugyldig' } });
    expect(feltarsak(f, 'merknader')).toEqual({
      status: 'ugyldig',
      arsak: '7 tegn for mye. Kort ned teksten eller fjern merknaden. Teksten forkortes ikke automatisk.',
    });
  });

  it('uten årsak når valider() gir en annen status enn forslaget', () => {
    // valider() finds nothing wrong with this value.
    const f = forslag({ tittel: { verdi: 'Skytedag', status: 'ugyldig' } });
    expect(feltarsak(f, 'tittel')).toEqual({ status: 'ugyldig', arsak: '' });
    // valider() says «ugyldig», the suggestion says «manglende».
    const g = forslag({ startdato: { verdi: '2026-02-30', status: 'manglende' } });
    expect(feltarsak(g, 'startdato')).toEqual({ status: 'manglende', arsak: '' });
  });
});
