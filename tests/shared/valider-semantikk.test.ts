import { describe, expect, it } from 'vitest';
import { arsakUtenGrunn, usikkerTekst, valider, type AktivitetFelter, type Feltnavn } from '../../shared/valider';

/**
 * Story 3.11, UX-02: the message texts changed, the rules did not. `valider()` must give the same
 * `gyldig` and the same status per field as before the change for every case below; only `arsak` is
 * text. The expected statuses were taken from valider() before the wording changed.
 */
const GYLDIG: AktivitetFelter = {
  tittel: 'Skyteøvelse',
  ansvarsomrade: '1. tropp',
  startdato: '2026-03-24',
  sluttdato: '2026-03-26',
  kategori: 'Ø',
  merknader: '',
};

type Status = 'manglende' | 'ugyldig';
type Forventet = Partial<Record<Feltnavn, Status>>;

const TILFELLER: [string, Partial<AktivitetFelter>, 'iso' | 'visning', Forventet][] = [
  ['gyldig (iso)', {}, 'iso', {}],
  ['gyldig (visning)', { startdato: '24.03.2026', sluttdato: '26.03.2026' }, 'visning', {}],
  ['tom tittel', { tittel: '' }, 'iso', { tittel: 'manglende' }],
  ['tittel med mellomrom', { tittel: '  \t' }, 'iso', { tittel: 'manglende' }],
  ['tomt ansvarsområde', { ansvarsomrade: '' }, 'iso', { ansvarsomrade: 'manglende' }],
  ['ansvarsområde med mellomrom', { ansvarsomrade: ' ' }, 'iso', { ansvarsomrade: 'manglende' }],
  ['tom startdato', { startdato: '' }, 'iso', { startdato: 'manglende' }],
  ['tom sluttdato', { sluttdato: '' }, 'iso', { sluttdato: 'manglende' }],
  ['ugyldig startdato (iso)', { startdato: '2026-02-30' }, 'iso', { startdato: 'ugyldig' }],
  ['ugyldig sluttdato (iso)', { sluttdato: '24.03.2026' }, 'iso', { sluttdato: 'ugyldig' }],
  ['ugyldig startdato (visning)', { startdato: '1.3.2026', sluttdato: '26.03.2026' }, 'visning', { startdato: 'ugyldig' }],
  ['ugyldig sluttdato (visning)', { startdato: '24.03.2026', sluttdato: '30.02.2026' }, 'visning', { sluttdato: 'ugyldig' }],
  ['sluttdato før startdato (iso)', { sluttdato: '2026-03-23' }, 'iso', { sluttdato: 'ugyldig' }],
  ['sluttdato før startdato (visning)', { startdato: '24.03.2026', sluttdato: '23.03.2026' }, 'visning', { sluttdato: 'ugyldig' }],
  ['samme dag er gyldig', { sluttdato: '2026-03-24' }, 'iso', {}],
  ['ugyldig kategori', { kategori: 'Z' }, 'iso', { kategori: 'manglende' }],
  ['tom kategori', { kategori: '' }, 'iso', { kategori: 'manglende' }],
  ['merknad på 5 000 tegn er gyldig', { merknader: 'a'.repeat(5000) }, 'iso', {}],
  ['merknad på 5 001 tegn', { merknader: 'a'.repeat(5001) }, 'iso', { merknader: 'ugyldig' }],
  [
    'alt galt',
    { tittel: '', ansvarsomrade: '', startdato: '', sluttdato: '', kategori: '', merknader: 'a'.repeat(5010) },
    'iso',
    { tittel: 'manglende', ansvarsomrade: 'manglende', startdato: 'manglende', sluttdato: 'manglende', kategori: 'manglende', merknader: 'ugyldig' },
  ],
];

describe('valider(): samme semantikk etter ny ordlyd (UX-02)', () => {
  it.each(TILFELLER)('%s', (_navn, endring, datoformat, forventet) => {
    const r = valider({ ...GYLDIG, ...endring }, { datoformat });
    expect(r.gyldig).toBe(Object.keys(forventet).length === 0);
    expect(Object.fromEntries(Object.entries(r.feltstatus).map(([felt, f]) => [felt, f.status]))).toEqual(forventet);
    for (const f of Object.values(r.feltstatus)) expect(f.arsak).not.toBe('');
  });
});

describe('meldingene i EXPERIENCE.md › Voice and Tone (UX-02)', () => {
  const arsak = (endring: Partial<AktivitetFelter>, datoformat: 'iso' | 'visning' = 'visning') => {
    const f = { ...GYLDIG, startdato: '24.03.2026', sluttdato: '26.03.2026', ...endring };
    return valider(f, { datoformat }).feltstatus;
  };

  it('manglende og ugyldig, fra valider()', () => {
    expect(arsak({ tittel: '' }).tittel?.arsak).toBe('Manglende tittel – fyll inn.');
    expect(arsak({ tittel: ' ' }).tittel?.arsak).toBe('Manglende tittel – fyll inn tekst, ikke bare mellomrom.');
    expect(arsak({ ansvarsomrade: '' }).ansvarsomrade?.arsak).toBe('Manglende ansvarsområde – fyll inn.');
    expect(arsak({ ansvarsomrade: ' ' }).ansvarsomrade?.arsak).toBe('Manglende ansvarsområde – fyll inn tekst, ikke bare mellomrom.');
    expect(arsak({ startdato: '' }).startdato?.arsak).toBe('Manglende startdato – fyll inn dato.');
    expect(arsak({ sluttdato: '' }).sluttdato?.arsak).toBe('Manglende sluttdato – fyll inn dato.');
    expect(arsak({ startdato: 'x' }).startdato?.arsak).toBe('Ugyldig startdato – angi en gyldig dato (dd.mm.åååå).');
    expect(arsak({ sluttdato: 'x' }).sluttdato?.arsak).toBe('Ugyldig sluttdato – angi en gyldig dato (dd.mm.åååå).');
    expect(arsak({ sluttdato: '23.03.2026' }).sluttdato?.arsak).toBe('Sluttdato kan ikke være før startdato.');
    expect(arsak({ kategori: '' }).kategori?.arsak).toBe('Manglende kategori – velg kategori.');
  });

  it('dato ugyldig i serversvar (ISO)', () => {
    expect(arsak({ startdato: '2026-02-30', sluttdato: '2026-03-26' }, 'iso').startdato?.arsak).toBe('Ugyldig startdato – angi en gyldig dato.');
    expect(arsak({ startdato: '2026-03-24', sluttdato: 'x' }, 'iso').sluttdato?.arsak).toBe('Ugyldig sluttdato – angi en gyldig dato.');
  });

  it('merknad over grensen: sier at den må kortes ned eller fjernes, og at den aldri forkortes automatisk', () => {
    expect(arsak({ merknader: 'a'.repeat(5001) }).merknader?.arsak).toBe(
      'Merknaden er 1 tegn for lang – kort ned eller fjern den. Den forkortes ikke automatisk.',
    );
    expect(arsak({ merknader: 'a'.repeat(5120) }).merknader?.arsak).toBe(
      'Merknaden er 120 tegn for lang – kort ned eller fjern den. Den forkortes ikke automatisk.',
    );
  });

  it('uten årsak fra analysen (arsakUtenGrunn)', () => {
    expect(arsakUtenGrunn('tittel', 'manglende')).toBe('Manglende tittel – fyll inn.');
    expect(arsakUtenGrunn('ansvarsomrade', 'manglende')).toBe('Manglende ansvarsområde – fyll inn.');
    expect(arsakUtenGrunn('startdato', 'manglende')).toBe('Manglende startdato – fyll inn dato.');
    expect(arsakUtenGrunn('kategori', 'manglende')).toBe('Manglende kategori – velg kategori.');
    expect(arsakUtenGrunn('sluttdato', 'ugyldig')).toBe('Ugyldig sluttdato – angi en gyldig dato (dd.mm.åååå).');
  });

  it('usikker', () => {
    expect(usikkerTekst('startdato')).toBe('Usikker dato – kontroller mot kilden.');
    expect(usikkerTekst('sluttdato')).toBe('Usikker dato – kontroller mot kilden.');
    expect(usikkerTekst('kategori')).toBe('Usikker kategori – kontroller forslaget.');
    expect(usikkerTekst('tittel')).toBe('Usikker tittel – kontroller mot kilden.');
    expect(usikkerTekst('ansvarsomrade')).toBe('Usikkert ansvarsområde – kontroller mot kilden.');
    expect(usikkerTekst('merknader')).toBe('Usikker merknad – kontroller mot kilden.');
  });

  it('ingen prefiks «Må rettes:» eller «Kontroller:»', () => {
    const alle = Object.values(arsak({ tittel: '', startdato: 'x', kategori: '', merknader: 'a'.repeat(6000) })).map((f) => f.arsak);
    for (const t of [...alle, usikkerTekst('tittel')]) expect(t).not.toMatch(/Må rettes|Kontroller:/);
  });
});
