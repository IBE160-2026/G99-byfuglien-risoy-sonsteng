/**
 * Story 3.4 and 3.5: problem badges, the counter, the effective status of a
 * field and what blocks «Godkjenn», all computed from the review state (not
 * stored on their own). In 3.5 the values can be edited, so everything is
 * computed from the current values next to the unchanged snapshot.
 */
import { describe, expect, it } from 'vitest';
import type { Aktivitetsforslag, Feltstatus } from '../../shared/api';
import {
  effektivStatus,
  erEndret,
  feltarsak,
  forslagstilstand,
  godkjenningshinder,
  hindertekst,
  nesteUbehandlede,
  problemmerker,
  telling,
  tilGjennomgangForslag,
  visningsverdier,
} from '../../client/src/analyse/gjennomgangsberegning';
import {
  avvis,
  endreFelt,
  forlatFelt,
  godkjenn,
  startGjennomgang,
  type GjennomgangTilstand,
} from '../../client/src/analyse/gjennomgangstilstand';

function forslag(endringer: Partial<Aktivitetsforslag> = {}, id = 1): Aktivitetsforslag {
  const felt = (verdi: string, status: Feltstatus = 'ok') => ({ verdi, status });
  return {
    id,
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

const start = (...liste: Aktivitetsforslag[]) => startGjennomgang({ demoMode: true, forslag: liste }, 'Ordre_FIKTIV.docx');
/** The state of the first suggestion. */
const ft = (t: GjennomgangTilstand, id = t.forslag[0]!.id) => forslagstilstand(t, id);
const tekster = (t: GjennomgangTilstand, id?: number) => problemmerker(ft(t, id)).map((m) => m.tekst);

describe('problemmerker', () => {
  it('ingen merker for et forslag uten problemer', () => {
    expect(problemmerker(ft(start(forslag())))).toEqual([]);
  });

  it('teller felt som er manglende eller ugyldige', () => {
    const t = start(
      forslag({
        ansvarsomrade: { verdi: '', status: 'manglende' },
        sluttdato: { verdi: '2026-03-20', status: 'ugyldig' },
      }),
    );
    expect(tekster(t)).toEqual(['! 2 må rettes']);
    expect(problemmerker(ft(t))[0]!.type).toBe('ma-rettes');
  });

  it('«? Usikker» én gang, uansett hvor mange felt som er usikre', () => {
    const t = start(forslag({ tittel: { verdi: 'X', status: 'usikker' }, kategori: { verdi: 'U', status: 'usikker' } }));
    expect(tekster(t)).toEqual(['? Usikker']);
    expect(problemmerker(ft(t))[0]!.type).toBe('usikker');
  });

  it('«Kilde ikke verifisert» når minst ett utdrag ikke er verifisert', () => {
    const t = start(
      forslag({
        kildeutdrag: [
          { tekst: 'a', status: 'verifisert' },
          { tekst: 'b', status: 'ikke verifisert' },
        ],
      }),
    );
    expect(tekster(t)).toEqual(['Kilde ikke verifisert']);
    expect(problemmerker(ft(t))[0]!.type).toBe('kilde');
  });

  it('«Ingen kilde» uten kildeutdrag', () => {
    expect(tekster(start(forslag({ kildeutdrag: [] })))).toEqual(['Ingen kilde']);
  });

  it('viser alle merkene hver for seg i fast rekkefølge', () => {
    const t = start(
      forslag({
        tittel: { verdi: '', status: 'manglende' },
        kategori: { verdi: 'U', status: 'usikker' },
        kildeutdrag: [{ tekst: 'b', status: 'ikke verifisert' }],
      }),
    );
    expect(tekster(t)).toEqual(['! 1 må rettes', '? Usikker', 'Kilde ikke verifisert']);
  });

  it('3.5: «? Usikker» faller bort når det eneste usikre feltet er redigert', () => {
    const t = start(forslag({ ansvarsomrade: { verdi: '1. tropp', status: 'usikker' } }));
    expect(tekster(endreFelt(1, 'ansvarsomrade', '2. tropp')(t))).toEqual([]);
  });

  it('3.5: «? Usikker» står så lenge et annet felt er usikkert', () => {
    const t = start(
      forslag({ ansvarsomrade: { verdi: '1. tropp', status: 'usikker' }, tittel: { verdi: 'X', status: 'usikker' } }),
    );
    expect(tekster(endreFelt(1, 'ansvarsomrade', '2. tropp')(t))).toEqual(['? Usikker']);
  });

  it('3.5: avhengig dato – rettet startdato gir ett felt mindre som må rettes', () => {
    const t = start(
      forslag({
        sluttdato: { verdi: '2026-03-20', status: 'ugyldig' },
        ansvarsomrade: { verdi: '', status: 'manglende' },
      }),
    );
    expect(tekster(t)).toEqual(['! 2 må rettes']);
    const rettet = forlatFelt(1, 'startdato')(endreFelt(1, 'startdato', '2026-03-19', '19.03.2026')(t));
    expect(tekster(rettet)).toEqual(['! 1 må rettes']);
  });

  it('3.5: et godkjent forslag som blir ugyldig, beholder godkjenningen og får «! 1 må rettes»', () => {
    const t = endreFelt(1, 'tittel', '')(godkjenn(1)(start(forslag())));
    expect(t.behandling[1]).toBe('godkjent');
    expect(tekster(t)).toEqual(['! 1 må rettes']);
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
    const t = start(forslag({ kategori: { verdi: 'U', status: 'usikker' } }));
    expect(feltarsak(ft(t), 'tittel')).toBeUndefined();
    expect(feltarsak(ft(t), 'kategori')).toBeUndefined();
  });

  it('årsaken fra valider(), som i F4', () => {
    const t = start(forslag({ sluttdato: { verdi: '2026-03-20', status: 'ugyldig' } }));
    expect(feltarsak(ft(t), 'sluttdato')).toEqual({ status: 'ugyldig', arsak: 'Sluttdato kan ikke være før startdato.' });
  });

  it('manglende verdi', () => {
    const t = start(forslag({ ansvarsomrade: { verdi: '', status: 'manglende' } }));
    expect(feltarsak(ft(t), 'ansvarsomrade')).toEqual({ status: 'manglende', arsak: 'Manglende ansvarsområde – fyll inn.' });
  });

  it('ugyldig dato gir samme årsak som i F4, og forslaget endres ikke', () => {
    const f = forslag({ startdato: { verdi: '2026-02-30', status: 'ugyldig' } });
    const før = structuredClone(f);
    const t = start(f);
    expect(feltarsak(ft(t), 'startdato')).toEqual({
      status: 'ugyldig',
      arsak: 'Ugyldig startdato – angi en gyldig dato (dd.mm.åååå).',
    });
    expect(f).toEqual(før);
  });

  it('gyldige ISO-datoer tolkes som i F4, så sluttdato før startdato har samme årsak', () => {
    const t = start(
      forslag({
        startdato: { verdi: '2026-03-24', status: 'ok' },
        sluttdato: { verdi: '2026-03-20', status: 'ugyldig' },
      }),
    );
    expect(feltarsak(ft(t), 'sluttdato')).toEqual({ status: 'ugyldig', arsak: 'Sluttdato kan ikke være før startdato.' });
    expect(feltarsak(ft(t), 'startdato')).toBeUndefined();
  });

  it('merknad over grensen gir antall tegn for mye', () => {
    const t = start(forslag({ merknader: { verdi: 'a'.repeat(5_007), status: 'ugyldig' } }));
    expect(feltarsak(ft(t), 'merknader')).toEqual({
      status: 'ugyldig',
      arsak: 'Merknaden er 7 tegn for lang – kort ned eller fjern den. Den forkortes ikke automatisk.',
    });
  });

  it('KI-status «manglende» på et uendret felt gjelder, også når valider() ikke finner noe (uten årsak)', () => {
    const t = start(forslag({ tittel: { verdi: 'Skytedag', status: 'manglende' } }));
    expect(feltarsak(ft(t), 'tittel')).toEqual({ status: 'manglende', arsak: 'Manglende tittel – fyll inn.' });
  });
});

describe('effektivStatus og erEndret (3.5)', () => {
  it('redigering av et usikkert felt fjerner KI-statusen med en gang', () => {
    const t = start(forslag({ ansvarsomrade: { verdi: '1. tropp', status: 'usikker' } }));
    expect(effektivStatus(ft(t), 'ansvarsomrade')).toEqual({ status: 'usikker' });
    const endret = endreFelt(1, 'ansvarsomrade', '2. tropp')(t);
    expect(erEndret(ft(endret), 'ansvarsomrade')).toBe(true);
    expect(effektivStatus(ft(endret), 'ansvarsomrade')).toEqual({ status: 'ok' });
  });

  it('tilbake til KI-verdien gir KI-statusen tilbake', () => {
    const t = start(forslag({ ansvarsomrade: { verdi: '1. tropp', status: 'usikker' } }));
    const tilbake = endreFelt(1, 'ansvarsomrade', '1. tropp')(endreFelt(1, 'ansvarsomrade', '2. tropp')(t));
    expect(erEndret(ft(tilbake), 'ansvarsomrade')).toBe(false);
    expect(effektivStatus(ft(tilbake), 'ansvarsomrade')).toEqual({ status: 'usikker' });
  });

  it('en dato skrevet tilbake som dd.mm.åååå er ikke endret', () => {
    const t = start(forslag({ startdato: { verdi: '2026-03-24', status: 'usikker' } }));
    const tilbake = endreFelt(1, 'startdato', '2026-03-24', '24.03.2026')(endreFelt(1, 'startdato', null, '24.03.20')(t));
    expect(erEndret(ft(tilbake), 'startdato')).toBe(false);
    expect(effektivStatus(ft(tilbake), 'startdato')).toEqual({ status: 'usikker' });
  });

  it('en tom eller ugyldig verdi i et endret felt er fortsatt blokkerende med årsak', () => {
    const t = start(forslag({ tittel: { verdi: 'X', status: 'usikker' } }));
    expect(effektivStatus(ft(endreFelt(1, 'tittel', '')(t)), 'tittel')).toEqual({
      status: 'manglende',
      arsak: 'Manglende tittel – fyll inn.',
    });
  });

  it('uferdig dato: kanonisk null, visningsteksten er det som er skrevet, og feltet er ugyldig', () => {
    const t = endreFelt(1, 'startdato', null, '12.0')(start(forslag()));
    const r = t.redigering[1]!;
    expect(r.verdier.startdato).toBeNull();
    expect(r.datotekst.startdato).toBe('12.0');
    expect(visningsverdier(ft(t)).startdato).toBe('12.0');
    expect(effektivStatus(ft(t), 'startdato')).toMatchObject({ status: 'ugyldig' });
  });

  it('ugyldig KI-dato: kanonisk null, opprinnelig tekst og årsak vises', () => {
    const t = start(forslag({ startdato: { verdi: '2026-02-30', status: 'ugyldig' } }));
    expect(t.redigering[1]!.verdier.startdato).toBeNull();
    expect(visningsverdier(ft(t)).startdato).toBe('2026-02-30');
    expect(erEndret(ft(t), 'startdato')).toBe(false);
    expect(effektivStatus(ft(t), 'startdato')).toEqual({
      status: 'ugyldig',
      arsak: 'Ugyldig startdato – angi en gyldig dato (dd.mm.åååå).',
    });
  });

  it('merknad på 5 001 tegn er ugyldig, gyldig ved 5 000 og tom', () => {
    const t = start(forslag({ merknader: { verdi: 'a'.repeat(5_001), status: 'ugyldig' } }));
    expect(effektivStatus(ft(t), 'merknader')).toMatchObject({ status: 'ugyldig' });
    expect(t.redigering[1]!.verdier.merknader).toHaveLength(5_001);
    expect(effektivStatus(ft(endreFelt(1, 'merknader', 'a'.repeat(5_000))(t)), 'merknader')).toEqual({ status: 'ok' });
    expect(effektivStatus(ft(endreFelt(1, 'merknader', '')(t)), 'merknader')).toEqual({ status: 'ok' });
  });
});

describe('godkjenningshinder og hindertekst (3.5)', () => {
  it('ingen hinder for et gyldig forslag, også med usikre felt og uten kilde', () => {
    const t = start(forslag({ tittel: { verdi: 'X', status: 'usikker' }, kildeutdrag: [] }));
    expect(godkjenningshinder(ft(t))).toEqual([]);
    expect(hindertekst(ft(t))).toBeNull();
  });

  it('feltene som må rettes, i skjemaets rekkefølge, og årsaken ved knappen', () => {
    const t = start(
      forslag({
        ansvarsomrade: { verdi: '', status: 'manglende' },
        sluttdato: { verdi: '2026-03-20', status: 'ugyldig' },
      }),
    );
    expect(godkjenningshinder(ft(t)).map((h) => h.navn)).toEqual(['sluttdato', 'ansvarsomrade']);
    expect(hindertekst(ft(t))).toBe('Kan ikke godkjennes ennå: Sluttdato og Ansvarsområde må rettes.');
  });

  it('ett og tre felt', () => {
    const ett = start(forslag({ tittel: { verdi: '', status: 'manglende' } }));
    expect(hindertekst(ft(ett))).toBe('Kan ikke godkjennes ennå: Tittel må rettes.');
    const tre = start(
      forslag({
        tittel: { verdi: '', status: 'manglende' },
        kategori: { verdi: '', status: 'manglende' },
        merknader: { verdi: 'a'.repeat(5_001), status: 'ugyldig' },
      }),
    );
    expect(hindertekst(ft(tre))).toBe('Kan ikke godkjennes ennå: Tittel, Kategori og Merknader må rettes.');
  });
});

describe('nesteUbehandlede (3.5)', () => {
  const fire = () => start(forslag({}, 1), forslag({}, 2), forslag({}, 3), forslag({}, 4));

  it('det neste ubehandlede etter det gjeldende', () => {
    const t = { ...fire(), behandling: { 1: 'ubehandlet', 2: 'godkjent', 3: 'avvist', 4: 'ubehandlet' } as const };
    expect(nesteUbehandlede(t, 2)).toBe(4);
  });

  it('ellers det første ubehandlede', () => {
    const t = { ...fire(), behandling: { 1: 'ubehandlet', 2: 'godkjent', 3: 'avvist', 4: 'godkjent' } as const };
    expect(nesteUbehandlede(t, 4)).toBe(1);
  });

  it('undefined når ingen er ubehandlet', () => {
    const t = { ...fire(), behandling: { 1: 'avvist', 2: 'godkjent', 3: 'avvist', 4: 'godkjent' } as const };
    expect(nesteUbehandlede(t, 2)).toBeUndefined();
  });
});

describe('tilGjennomgangForslag (3.5 → 3.7b)', () => {
  it('alle forslag i rekkefølge med behandling og verdier der datoene er ISO eller null', () => {
    let t = start(
      forslag({}, 7),
      forslag({ startdato: { verdi: '2026-02-30', status: 'ugyldig' } }, 3),
      forslag({ tittel: { verdi: 'Kurs', status: 'usikker' } }, 5),
    );
    t = endreFelt(7, 'tittel', 'Skytedag 2')(t);
    t = endreFelt(7, 'sluttdato', '2026-03-26', '26.03.2026')(t);
    t = godkjenn(7)(t);
    t = avvis(3)(t);
    t = endreFelt(5, 'startdato', null, '12.0')(t);
    expect(tilGjennomgangForslag(t)).toEqual([
      {
        id: 7,
        behandling: 'godkjent',
        verdier: {
          tittel: 'Skytedag 2',
          ansvarsomrade: '1. tropp',
          startdato: '2026-03-24',
          sluttdato: '2026-03-26',
          kategori: 'Ø',
          merknader: '',
        },
      },
      {
        id: 3,
        behandling: 'avvist',
        verdier: {
          tittel: 'Skytedag',
          ansvarsomrade: '1. tropp',
          startdato: null,
          sluttdato: '2026-03-25',
          kategori: 'Ø',
          merknader: '',
        },
      },
      {
        id: 5,
        behandling: 'ubehandlet',
        verdier: {
          tittel: 'Kurs',
          ansvarsomrade: '1. tropp',
          startdato: null,
          sluttdato: '2026-03-25',
          kategori: 'Ø',
          merknader: '',
        },
      },
    ]);
  });
});
