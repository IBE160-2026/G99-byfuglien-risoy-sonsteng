import { describe, expect, it } from 'vitest';
import { UKEDAGNAVN, ukedagsnavn } from '../../client/src/felles/ukedagnavn';

describe('ukedagsnavn', () => {
  it('har de sju ukedagene, mandag først', () => {
    expect(UKEDAGNAVN).toEqual(['mandag', 'tirsdag', 'onsdag', 'torsdag', 'fredag', 'lørdag', 'søndag']);
  });

  it.each([
    ['2026-03-16', 'mandag'],
    ['2026-03-18', 'onsdag'],
    ['2026-03-22', 'søndag'],
    ['2027-01-01', 'fredag'],
  ])('%s er en %s', (dato, navn) => {
    expect(ukedagsnavn(dato)).toBe(navn);
  });
});
