import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Story 3.11, B14 (Sebastian, 13.12.2026): at about 800 px the form zone became narrower than the date picker, and
 * the source zone, later in the document, painted over its right edge and the «next month» button. jsdom has no
 * layout, so this pins the cause: the zone that holds the form keeps a minimum track wider than the date picker.
 */
describe('F7-sonene: datovelgeren får plass', () => {
  const css = readFileSync(path.resolve(import.meta.dirname, '../../client/src/analyse/Gjennomgang.css'), 'utf8').replace(
    /\/\*[\s\S]*?\*\//g,
    '',
  );
  const kolonner = (valg: 'tre' | 'to') =>
    new RegExp(String.raw`\.gjennomgang__soner--${valg}\s*\{[^}]*grid-template-columns:\s*([^;]*);`).exec(css)?.[1] ?? '';
  // 7 day columns of 44 px, the picker's padding (2 × 16) and border (2 × 1).
  const DATOVELGER_PX = 7 * 44 + 2 * 16 + 2;
  // The zone's own padding (2 × 24) and border (2 × 1).
  const SONE_PX = 2 * 24 + 2;

  it.each([
    ['tre', 1],
    ['to', 0],
  ] as const)('skjemasonen i %s-sone-oppsettet har et minimum bredere enn datovelgeren', (valg, indeks) => {
    const minimum = [...kolonner(valg).matchAll(/minmax\((\d+)px/g)].map((m) => Number(m[1]))[indeks];
    expect(minimum).toBeGreaterThanOrEqual(DATOVELGER_PX + SONE_PX);
  });

  it('ingen sone kan krympe til 0, slik at en senere sone aldri maler over en tidligere', () => {
    expect(kolonner('tre')).not.toMatch(/minmax\(0/);
    expect(kolonner('to')).not.toMatch(/minmax\(0/);
  });
});
