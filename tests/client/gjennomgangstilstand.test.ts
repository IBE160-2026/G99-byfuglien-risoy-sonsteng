/** Story 3.4: the review state and its changes (AD-2). */
import { describe, expect, it } from 'vitest';
import type { Aktivitetsforslag } from '../../shared/api';
import {
  aktiver,
  fokusHandtert,
  skjulOversikt,
  startGjennomgang,
  visOversikt,
} from '../../client/src/analyse/gjennomgangstilstand';

function forslag(id: number): Aktivitetsforslag {
  const felt = (verdi: string) => ({ verdi, status: 'ok' as const });
  return {
    id,
    tittel: felt(`Forslag ${id}`),
    ansvarsomrade: felt('1. tropp'),
    startdato: felt('2026-03-24'),
    sluttdato: felt('2026-03-25'),
    kategori: felt('Ø'),
    merknader: felt(''),
    kildeutdrag: [],
  };
}

const start = () => startGjennomgang({ demoMode: true, forslag: [forslag(7), forslag(3)] }, 'Ordre_FIKTIV.docx');

describe('startGjennomgang', () => {
  it('første forslag er aktivt, alle er ubehandlet, og overskriften skal ha fokus', () => {
    const t = start();
    expect(t.aktivId).toBe(7);
    expect(t.behandling).toEqual({ 7: 'ubehandlet', 3: 'ubehandlet' });
    expect(t.fokusmal).toBe('overskrift');
    expect(t.oversiktSkjult).toBe(false);
    expect(t.demoMode).toBe(true);
    expect(t.filnavn).toBe('Ordre_FIKTIV.docx');
  });
});

describe('aktiver', () => {
  it('setter aktivId og fokusmal null', () => {
    const t = aktiver(3)(start());
    expect(t.aktivId).toBe(3);
    expect(t.fokusmal).toBeNull();
  });

  it('beholder skjult oversikt', () => {
    const t = aktiver(3)(skjulOversikt(start()));
    expect(t.oversiktSkjult).toBe(true);
    expect(t.aktivId).toBe(3);
  });
});

describe('skjulOversikt og visOversikt', () => {
  it('«Skjul» skjuler oversikten og gir fokus til «Vis alle forslag»', () => {
    const t = skjulOversikt(start());
    expect(t.oversiktSkjult).toBe(true);
    expect(t.fokusmal).toBe('vis-alle');
  });

  it('«Vis alle forslag» viser oversikten og gir fokus til listen', () => {
    const t = visOversikt(skjulOversikt(start()));
    expect(t.oversiktSkjult).toBe(false);
    expect(t.fokusmal).toBe('liste');
  });
});

describe('fokusHandtert', () => {
  it('nullstiller fokusmal', () => {
    expect(fokusHandtert(start()).fokusmal).toBeNull();
  });

  it('gir samme objekt når fokusmal allerede er null', () => {
    const t = aktiver(3)(start());
    expect(fokusHandtert(t)).toBe(t);
  });
});
