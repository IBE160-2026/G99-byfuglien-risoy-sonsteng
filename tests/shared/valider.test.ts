import { describe, expect, it } from 'vitest';
import { MAX_NOTE_CHARS } from '../../shared/grenser';
import { formaterAntall, valider, type AktivitetFelter } from '../../shared/valider';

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

describe('valider() med datoformat «visning» (klienten)', () => {
  const visning: AktivitetFelter = { ...gyldig, startdato: '24.03.2026', sluttdato: '26.03.2026' };
  const medVisning = (endring: Partial<AktivitetFelter>) => valider({ ...visning, ...endring }, { datoformat: 'visning' });
  const arsak = 'datoen må være en ekte dato skrevet som dd.mm.åååå';

  it.each(['24.03.2026', '29.02.2028', ' 24.03.2026 '])('godtar «%s»', (dato) => {
    expect(medVisning({ startdato: dato, sluttdato: dato })).toEqual({ gyldig: true, feltstatus: {} });
  });

  it.each(['30.02.2026', '1.3.2026', '24.3.2026', '2026-03-14'])('«%s» er ugyldig i begge datofelt', (dato) => {
    expect(medVisning({ startdato: dato, sluttdato: dato }).feltstatus).toEqual({
      startdato: { status: 'ugyldig', arsak },
      sluttdato: { status: 'ugyldig', arsak },
    });
  });

  it.each(['', '   '])('tomt datofelt «%s» er manglende', (tom) => {
    const r = medVisning({ startdato: tom, sluttdato: tom });
    expect(r.feltstatus.startdato).toEqual({ status: 'manglende', arsak: 'startdato er ikke fylt ut' });
    expect(r.feltstatus.sluttdato).toEqual({ status: 'manglende', arsak: 'sluttdato er ikke fylt ut' });
  });

  it('sammenligner rekkefølgen etter tolking, ikke som tekst', () => {
    expect(medVisning({ startdato: '28.02.2026', sluttdato: '01.03.2026' }).gyldig).toBe(true);
    expect(medVisning({ startdato: '01.03.2026', sluttdato: '28.02.2026' }).feltstatus).toEqual({
      sluttdato: { status: 'ugyldig', arsak: 'sluttdato er før startdato' },
    });
  });

  it('standardformatet er uendret ÅÅÅÅ-MM-DD (serveren)', () => {
    expect(valider(visning).feltstatus.startdato).toEqual({ status: 'ugyldig', arsak: 'startdato er ikke en gyldig dato' });
    expect(valider(gyldig).gyldig).toBe(true);
  });
});

describe('bare mellomrom (Story 1.6)', () => {
  it.each([' ', '\t', '\n', ' \t\r\n '])('tittel og ansvarsområde «%j» får egen årsak', (tekst) => {
    const arsak = 'feltet kan ikke bare inneholde mellomrom';
    const { feltstatus } = med({ tittel: tekst, ansvarsomrade: tekst });
    expect(feltstatus.tittel).toEqual({ status: 'manglende', arsak });
    expect(feltstatus.ansvarsomrade).toEqual({ status: 'manglende', arsak });
  });

  it('et helt tomt felt har fortsatt årsaken «ikke fylt ut»', () => {
    const { feltstatus } = med({ tittel: '', ansvarsomrade: '' });
    expect(feltstatus.tittel).toEqual({ status: 'manglende', arsak: 'tittel er ikke fylt ut' });
    expect(feltstatus.ansvarsomrade).toEqual({ status: 'manglende', arsak: 'ansvarsområde er ikke fylt ut' });
  });
});

describe('formaterAntall', () => {
  it.each([
    [0, '0'],
    [120, '120'],
    [5000, '5 000'],
    [1234567, '1 234 567'],
  ])('%i skrives «%s»', (antall, tekst) => {
    expect(formaterAntall(antall)).toBe(tekst);
  });
});
