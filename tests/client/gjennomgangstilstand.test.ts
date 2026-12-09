/** Story 3.4: the review state and its changes (AD-2). */
import { describe, expect, it } from 'vitest';
import type { Aktivitetsforslag } from '../../shared/api';
import {
  aktiver,
  avvis,
  endreFelt,
  fokusHandtert,
  forlatFelt,
  godkjenn,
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

describe('startGjennomgang med redigerbare verdier (3.5)', () => {
  it('verdiene er KI-verdiene, datoene ISO; ingenting er besøkt', () => {
    const t = start();
    expect(t.redigering[7]).toEqual({
      verdier: {
        tittel: 'Forslag 7',
        ansvarsomrade: '1. tropp',
        startdato: '2026-03-24',
        sluttdato: '2026-03-25',
        kategori: 'Ø',
        merknader: '',
      },
      datotekst: {},
      besokt: [],
    });
    expect(t.kunngjoring).toBeNull();
  });

  it('ugyldig KI-dato blir null med den opprinnelige teksten; tom dato blir null uten tekst', () => {
    const f = {
      ...forslag(1),
      startdato: { verdi: '2026-02-30', status: 'ugyldig' as const },
      sluttdato: { verdi: '', status: 'manglende' as const },
    };
    const t = startGjennomgang({ demoMode: false, forslag: [f] }, 'x');
    expect(t.redigering[1]!.verdier.startdato).toBeNull();
    expect(t.redigering[1]!.verdier.sluttdato).toBeNull();
    expect(t.redigering[1]!.datotekst).toEqual({ startdato: '2026-02-30' });
  });

  it('øyeblikksbildet (forslag) endres aldri', () => {
    const t = start();
    const før = structuredClone(t.forslag);
    const etter = godkjenn(7)(forlatFelt(7, 'tittel')(endreFelt(7, 'tittel', 'Nytt')(t)));
    expect(etter.forslag).toBe(t.forslag);
    expect(etter.forslag).toEqual(før);
  });
});

describe('endreFelt og forlatFelt (3.5)', () => {
  it('endrer bare det ene forslaget', () => {
    const t = endreFelt(3, 'tittel', 'Nytt')(start());
    expect(t.redigering[3]!.verdier.tittel).toBe('Nytt');
    expect(t.redigering[7]!.verdier.tittel).toBe('Forslag 7');
  });

  it('gyldig dato lagres som ISO uten tekst; uferdig dato som null med tekst', () => {
    let t = endreFelt(7, 'startdato', null, '12.0')(start());
    expect(t.redigering[7]!.verdier.startdato).toBeNull();
    expect(t.redigering[7]!.datotekst.startdato).toBe('12.0');
    t = endreFelt(7, 'startdato', '2026-03-12', '12.03.2026')(t);
    expect(t.redigering[7]!.verdier.startdato).toBe('2026-03-12');
    expect(t.redigering[7]!.datotekst.startdato).toBeUndefined();
    t = endreFelt(7, 'startdato', null, '')(t);
    expect(t.redigering[7]!.verdier.startdato).toBeNull();
    expect(t.redigering[7]!.datotekst.startdato).toBeUndefined();
  });

  it('uferdig dato blir værende ved bytte av forslag, og den gamle datoen kommer ikke tilbake', () => {
    let t = endreFelt(7, 'startdato', null, '12.0')(start());
    t = aktiver(3)(t);
    t = aktiver(7)(t);
    expect(t.redigering[7]!.datotekst.startdato).toBe('12.0');
    expect(t.redigering[7]!.verdier.startdato).toBeNull();
  });

  it('forlatFelt merker feltet som besøkt; en ny endring venter til det forlates igjen', () => {
    let t = forlatFelt(7, 'tittel')(start());
    expect(t.redigering[7]!.besokt).toEqual(['tittel']);
    expect(forlatFelt(7, 'tittel')(t).redigering[7]!.besokt).toEqual(['tittel']);
    t = endreFelt(7, 'tittel', 'X')(t);
    expect(t.redigering[7]!.besokt).toEqual([]);
  });
});

describe('godkjenn og avvis (3.5)', () => {
  function fire(behandling: Record<number, 'ubehandlet' | 'godkjent' | 'avvist'> = {}) {
    const t = startGjennomgang({ demoMode: false, forslag: [forslag(1), forslag(2), forslag(3), forslag(4)] }, 'x');
    return { ...t, behandling: { ...t.behandling, ...behandling } };
  }

  it('godkjenn registrerer, kunngjør, går til neste ubehandlede og gir fokus til overskriften', () => {
    const t = godkjenn(2)({ ...fire({ 3: 'avvist' }), aktivId: 2 });
    expect(t.behandling).toEqual({ 1: 'ubehandlet', 2: 'godkjent', 3: 'avvist', 4: 'ubehandlet' });
    expect(t.aktivId).toBe(4);
    expect(t.fokusmal).toBe('aktivt-forslag');
    expect(t.kunngjoring?.tekst).toBe('Forslag 2 er godkjent.');
  });

  it('kunngjøringen bruker posisjonen, ikke id-en', () => {
    const t = startGjennomgang({ demoMode: false, forslag: [forslag(7), forslag(3)] }, 'x');
    expect(avvis(3)({ ...t, aktivId: 3 }).kunngjoring?.tekst).toBe('Forslag 2 er avvist.');
  });

  it('ellers det første ubehandlede', () => {
    const t = avvis(4)({ ...fire({ 2: 'godkjent' }), aktivId: 4 });
    expect(t.aktivId).toBe(1);
  });

  it('ingen igjen: det gjeldende forblir aktivt, og kunngjøringen sier at alle er behandlet', () => {
    const t = godkjenn(4)({ ...fire({ 1: 'avvist', 2: 'godkjent', 3: 'avvist' }), aktivId: 4 });
    expect(t.aktivId).toBe(4);
    expect(t.fokusmal).toBe('aktivt-forslag');
    expect(t.kunngjoring?.tekst).toBe('Forslag 4 er godkjent. Alle forslag er behandlet.');
  });

  it('sperret godkjenning gjør ingenting', () => {
    let t = fire();
    t = endreFelt(1, 'tittel', '')(t);
    expect(godkjenn(1)(t)).toBe(t);
  });

  it('avvis er alltid mulig, også med felt som må rettes, og fra godkjent', () => {
    let t = endreFelt(1, 'tittel', '')(fire());
    t = avvis(1)(t);
    expect(t.behandling[1]).toBe('avvist');
    const g = avvis(2)(godkjenn(2)(fire()));
    expect(g.behandling[2]).toBe('avvist');
  });

  it('omgjøring: avvist → godkjent bare når feltene er gyldige', () => {
    let t = avvis(1)(fire());
    t = endreFelt(1, 'tittel', '')(t);
    expect(godkjenn(1)(t).behandling[1]).toBe('avvist');
    t = endreFelt(1, 'tittel', 'Rettet')(t);
    expect(godkjenn(1)(t).behandling[1]).toBe('godkjent');
  });

  it('samme valg på nytt registreres som et vanlig valg, med ny kunngjøring', () => {
    const a = godkjenn(1)(fire());
    const b = godkjenn(1)({ ...a, aktivId: 1 });
    expect(b.kunngjoring?.tekst).toBe('Forslag 1 er godkjent.');
    expect(b.kunngjoring!.nr).toBeGreaterThan(a.kunngjoring!.nr);
    expect(b.aktivId).toBe(2);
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
