import { describe, expect, it } from 'vitest';
import { MAX_NOTE_CHARS } from '../../shared/grenser';
import { rensTekst, sammenligningsnokkel, tellTegn } from '../../shared/tekst';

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

  it('teller en enkeltstående CR som 1', () => {
    expect(tellTegn('\r')).toBe(1);
  });

  it('teller «e» + kombinerende akutt aksent (U+0301) som 1 etter NFC', () => {
    expect(tellTegn('e\u0301')).toBe(1);
    expect(tellTegn('Caf' + 'e\u0301')).toBe(4);
  });

  it('gir samme antall som kodepunktene i rensTekst(t)', () => {
    const tekst = 'Mo\u0308te\r\nkl. 18\re\u0301 👍';
    expect(tellTegn(tekst)).toBe([...rensTekst(tekst)].length);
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

describe('sammenligningsnokkel (AD-11, FR-28)', () => {
  it('slår sammen alt hvitt rom til ett mellomrom og trimmer', () => {
    for (const tekst of ['a\r\n\r\nb', 'a  b', 'a b', ' a b ']) {
      expect(sammenligningsnokkel(tekst)).toBe('a b');
    }
  });

  it('behandler tabulator, linjeskift og U+00A0 som hvitt rom', () => {
    expect(sammenligningsnokkel('a\tb\nc\u00a0d\r e')).toBe('a b c d e');
    expect(sammenligningsnokkel('\u00a0\n\t ')).toBe('');
  });

  it('endrer ikke store/små bokstaver eller tegnsetting', () => {
    const nokkel = sammenligningsnokkel('a b');
    expect(sammenligningsnokkel('A b')).not.toBe(nokkel);
    expect(sammenligningsnokkel('a b.')).not.toBe(nokkel);
    expect(sammenligningsnokkel('A b.')).toBe('A b.');
  });

  it('gir lik nøkkel for samme tekst i NFD og NFC', () => {
    const nfc = 'Øvelse på Rena, møte kl. 18'.normalize('NFC');
    const nfd = nfc.normalize('NFD');
    expect(nfd).not.toBe(nfc);
    expect(sammenligningsnokkel(nfd)).toBe(sammenligningsnokkel(nfc));
  });
});
