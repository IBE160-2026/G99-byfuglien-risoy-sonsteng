import { describe, expect, it } from 'vitest';
import { MAX_NOTE_CHARS } from '../../shared/grenser';
import { rensTekst, tellTegn } from '../../shared/tekst';

describe('tellTegn (AD-12)', () => {
  it('teller kodepunkter', () => {
    expect(tellTegn('')).toBe(0);
    expect(tellTegn('abc')).toBe(3);
    expect(tellTegn('æøå')).toBe(3);
  });

  it('teller ett emoji som 1', () => {
    expect(tellTegn('👍')).toBe(1);
  });

  it('teller CRLF og CR som ett linjeskift', () => {
    expect(tellTegn('a\r\nb')).toBe(3);
    expect(tellTegn('a\rb')).toBe(3);
    expect(tellTegn('a\nb')).toBe(3);
  });

  it('4 998 tegn + CRLF + 1 tegn = MAX_NOTE_CHARS', () => {
    expect(tellTegn(`${'a'.repeat(4998)}\r\nb`)).toBe(MAX_NOTE_CHARS);
  });
});

describe('rensTekst', () => {
  it('gjør CRLF og CR om til \\n', () => {
    expect(rensTekst('a\r\nb\rc\nd')).toBe('a\nb\nc\nd');
  });

  it('gjør teksten om til Unicode NFC', () => {
    const dekomponert = 'Möte'; // o + combining diaeresis
    expect(rensTekst(dekomponert)).toBe('Möte');
  });

  it('bevarer avsnitt, mellomrom og lengde', () => {
    const tekst = '  Første avsnitt.\n\n\nAndre avsnitt.\t\n  ';
    expect(rensTekst(tekst)).toBe(tekst);
    const lang = 'x'.repeat(MAX_NOTE_CHARS + 500);
    expect(rensTekst(lang)).toBe(lang);
  });
});
