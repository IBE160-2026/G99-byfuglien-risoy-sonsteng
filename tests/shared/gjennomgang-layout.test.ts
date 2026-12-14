/**
 * F7 at widths where the middle zone is narrower than the date picker (internal pilot 13.12): jsdom lays nothing
 * out, so this only guards the rules. The layout itself was measured in a browser at 800–1920 px.
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const css = readFileSync(path.resolve(import.meta.dirname, '../../client/src/analyse/Gjennomgang.css'), 'utf8');

describe('F7: skjemaet i smal sone', () => {
  it('datovelgeren utvider ikke kolonnene og tegnes over nabosonen', () => {
    expect(css).toMatch(/\.aktivt-forslag__skjema,\s*\.aktivt-forslag \.felt-gruppe,\s*\.aktivt-forslag \.felt-gruppe__ramme\s*\{\s*grid-template-columns: minmax\(0, 1fr\);/);
    expect(css).toMatch(/\.aktivt-forslag \.datovelger\s*\{[^}]*position: relative;[^}]*z-index: 1;[^}]*width: max-content;/);
  });

  it('kategori og ansvarsområde står ved siden av hverandre bare når det lengste kategorinavnet får plass', () => {
    expect(css).toMatch(/\.aktivt-forslag__rad--valg\s*\{[^}]*minmax\(min\(100%, 300px\), 1fr\)/);
  });

  // UX decision 13.12: the two dates stay side by side; the wider minimum must not reach their row.
  it('datoraden beholder 220 px, så start- og sluttdato står side om side', () => {
    expect(css).toMatch(/\.aktivt-forslag__rad\s*\{[^}]*minmax\(min\(100%, 220px\), 1fr\)/);
  });
});
