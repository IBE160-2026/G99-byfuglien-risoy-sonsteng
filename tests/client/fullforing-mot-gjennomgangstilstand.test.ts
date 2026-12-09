/** Integrasjon 3.7b ↔ 3.5: den ekte gjennomgangstilstanden gir riktig grunnlag for oppsummering og fullføring. */
import { describe, expect, it } from 'vitest';
import type { Aktivitetsforslag } from '../../shared/api';
import { avvis, endreFelt, godkjenn, startGjennomgang } from '../../client/src/analyse/gjennomgangstilstand';
import { hindringstekst, oppsummer, tilCommitKropp, tilGjennomgangForslag } from '../../client/src/fullforing/regler';

const felt = (verdi: string) => ({ verdi, status: 'ok' as const });
const forslag = (id: number, tittel: string): Aktivitetsforslag => ({
  id, tittel: felt(tittel), ansvarsomrade: felt('S3'), startdato: felt('2026-12-30'), sluttdato: felt('2027-01-02'),
  kategori: felt('Ø'), merknader: felt(''), kildeutdrag: [],
});
const grunnlag = (t: ReturnType<typeof startGjennomgang>) => tilGjennomgangForslag(t.forslag, t.behandling, t.redigering);

describe('3.7b mot den ekte gjennomgangstilstanden (3.4/3.5)', () => {
  it('ubehandlede forslag hindrer oppsummering', () => {
    const t = startGjennomgang({ demoMode: true, forslag: [forslag(1, 'A'), forslag(2, 'B')] }, 'x_FIKTIV.docx');
    expect(hindringstekst(grunnlag(t))).toBe('Kan ikke gå til oppsummering ennå: 2 forslag er ikke behandlet.');
  });

  it('commit-kroppen har de redigerte verdiene, bare godkjente, og årene følger datoene', () => {
    let t = startGjennomgang({ demoMode: true, forslag: [forslag(1, 'A'), forslag(2, 'B'), forslag(3, 'C')] }, 'x_FIKTIV.docx');
    t = endreFelt(1, 'tittel', 'Rettet A')(t);
    t = godkjenn(1)(t);
    t = avvis(2)(t);
    t = godkjenn(3)(t);
    expect(hindringstekst(grunnlag(t))).toBeNull();
    const kropp = tilCommitKropp(grunnlag(t));
    expect(kropp.aktiviteter.map((a) => a.tittel)).toEqual(['Rettet A', 'C']);
    expect(Object.keys(kropp.aktiviteter[0]!).sort()).toEqual(['ansvarsomrade', 'kategori', 'merknader', 'sluttdato', 'startdato', 'tittel']);
    expect(oppsummer(grunnlag(t))).toEqual({ lagres: 2, forkastes: 1, ar: [2026, 2027] });
  });

  it('et godkjent forslag som senere rettes til ugyldig, stopper oppsummeringen igjen', () => {
    let t = startGjennomgang({ demoMode: true, forslag: [forslag(1, 'A')] }, 'x_FIKTIV.docx');
    t = godkjenn(1)(t);
    t = endreFelt(1, 'tittel', '')(t);
    expect(hindringstekst(grunnlag(t))).toBe('Kan ikke gå til oppsummering ennå: 1 godkjent forslag har felt som må rettes.');
  });
});

describe('to adaptere, samme resultat (3.5 sin `tilGjennomgangForslag(t)` og 3.7b sin)', () => {
  it('gir identisk grunnlag også med redigering, avvisning og ugyldig dato', async () => {
    const { tilGjennomgangForslag: fra35 } = await import('../../client/src/analyse/gjennomgangsberegning');
    let t = startGjennomgang({ demoMode: true, forslag: [forslag(1, 'A'), forslag(2, 'B'), forslag(3, 'C')] }, 'x_FIKTIV.docx');
    t = endreFelt(1, 'tittel', 'Rettet')(t);
    t = endreFelt(2, 'sluttdato', null, '31.02.2026')(t);
    t = godkjenn(1)(t);
    t = avvis(3)(t);
    expect(grunnlag(t)).toEqual(fra35(t));
  });
});
