import { describe, expect, it } from 'vitest';
import { MAX_NOTE_CHARS } from '../../shared/grenser';
import { valider, type AktivitetFelter } from '../../shared/valider';

const gyldig: AktivitetFelter = {
  tittel: 'Skyteøvelse',
  ansvarsomrade: 'Troppssjef',
  startdato: '2026-03-24',
  sluttdato: '2026-03-26',
  kategori: 'Ø',
  merknader: 'Fiktiv aktivitet.',
};

function med(endring: Partial<AktivitetFelter>) {
  return valider({ ...gyldig, ...endring });
}

describe('valider() med gyldig input (FR-2)', () => {
  it('godtar en aktivitet med alle felt gyldige, uten feltstatus', () => {
    expect(valider(gyldig)).toEqual({ gyldig: true, feltstatus: {} });
  });

  it('godtar en éndagsaktivitet', () => {
    expect(med({ startdato: '2026-03-24', sluttdato: '2026-03-24' }).gyldig).toBe(true);
  });

  it('godtar en aktivitet over årsskiftet', () => {
    expect(med({ startdato: '2026-12-30', sluttdato: '2027-01-02' }).gyldig).toBe(true);
  });

  it('godtar alle ni kategorikoder', () => {
    for (const kategori of ['Ø', 'U', 'S', 'M', 'P', 'L', 'E', 'F', 'A']) {
      expect(med({ kategori }).gyldig).toBe(true);
    }
  });
});

describe('valider() med ugyldig input (FR-2)', () => {
  it.each(['', ' ', '\t', '\n', ' \t\r\n '])('tittel og ansvarsområde «%j» er manglende', (tom) => {
    const r = med({ tittel: tom, ansvarsomrade: tom });
    expect(r.gyldig).toBe(false);
    expect(r.feltstatus.tittel?.status).toBe('manglende');
    expect(r.feltstatus.ansvarsomrade?.status).toBe('manglende');
  });

  it('tom startdato og sluttdato er manglende', () => {
    const r = med({ startdato: '', sluttdato: '  ' });
    expect(r.feltstatus.startdato?.status).toBe('manglende');
    expect(r.feltstatus.sluttdato?.status).toBe('manglende');
  });

  it.each(['2026-02-30', '2026-13-01', '24.03.2026'])('datoen %s er ugyldig', (dato) => {
    const r = med({ startdato: dato, sluttdato: dato });
    expect(r.feltstatus.startdato?.status).toBe('ugyldig');
    expect(r.feltstatus.sluttdato?.status).toBe('ugyldig');
  });

  it('sluttdato før startdato er ugyldig på sluttdato', () => {
    const r = med({ startdato: '2026-03-24', sluttdato: '2026-03-23' });
    expect(r.feltstatus).toEqual({ sluttdato: { status: 'ugyldig', arsak: 'sluttdato er før startdato' } });
  });

  it.each(['', 'X', 'Øvelser', 'ø'])('kategori «%s» er manglende', (kategori) => {
    expect(med({ kategori }).feltstatus.kategori?.status).toBe('manglende');
  });

  it('gir en norsk årsak for hver feltstatus', () => {
    const r = valider({ tittel: '', ansvarsomrade: '', startdato: '', sluttdato: '2026-02-30', kategori: 'X', merknader: '' });
    expect(Object.keys(r.feltstatus).sort()).toEqual(['ansvarsomrade', 'kategori', 'sluttdato', 'startdato', 'tittel']);
    for (const feil of Object.values(r.feltstatus)) {
      expect(feil.arsak.length).toBeGreaterThan(5);
    }
  });
});

describe('merknader (FR-6)', () => {
  it('tom merknad er gyldig', () => {
    expect(med({ merknader: '' }).gyldig).toBe(true);
  });

  it('nøyaktig MAX_NOTE_CHARS = 5 000 er gyldig', () => {
    expect(MAX_NOTE_CHARS).toBe(5000);
    expect(med({ merknader: 'a'.repeat(5000) }).gyldig).toBe(true);
  });

  it('5 001 er ugyldig med antall tegn for mye', () => {
    const r = med({ merknader: 'a'.repeat(5001) });
    expect(r.feltstatus.merknader?.status).toBe('ugyldig');
    expect(r.feltstatus.merknader?.arsak).toBe(
      '1 tegn for mye. Kort ned teksten eller fjern merknaden. Teksten forkortes ikke automatisk.',
    );
  });

  it('skriver store tall med mellomrom som tusenskille', () => {
    expect(med({ merknader: 'a'.repeat(5000 + 1200) }).feltstatus.merknader?.arsak).toMatch(/^1 200 tegn for mye/);
  });

  it('4 998 tegn + CRLF + 1 tegn = 5 000 er gyldig', () => {
    expect(med({ merknader: `${'a'.repeat(4998)}\r\nb` }).gyldig).toBe(true);
  });

  it('teller ett emoji som 1', () => {
    expect(med({ merknader: `${'a'.repeat(4999)}👍` }).gyldig).toBe(true);
    expect(med({ merknader: `${'a'.repeat(5000)}👍` }).gyldig).toBe(false);
  });
});
