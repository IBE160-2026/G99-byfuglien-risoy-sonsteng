/**
 * Checks testdata/demo/manifest.json against the test documents (AD-11, Story 3.1).
 * One test per manifest entry; an empty manifest gives only the structure test,
 * so the checks lock each document as soon as it is added. Reads only
 * testdata/ documents and testdata/demo/, never testdata/eval/.
 */
import { readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { DemoManifest, demoHash } from '../../server/adapters/demo/index';
import { createTextExtractor } from '../../server/adapters/tekstuttrekk/index';
import type { Dokumentformat } from '../../server/core/ports';
import { RaattSvar } from '../../shared/raaskjema';
import { rensTekst, sammenligningsnokkel } from '../../shared/tekst';

const testdataDir = path.resolve(import.meta.dirname, '../../testdata');
const demoDir = path.join(testdataDir, 'demo');
const manifestFil = path.join(demoDir, 'manifest.json');

// Read at collection time so every entry gets its own test.
const manifest = DemoManifest.parse(JSON.parse(readFileSync(manifestFil, 'utf8')));

function formatFraInnhold(bytes: Uint8Array): Dokumentformat | undefined {
  const start = Buffer.from(bytes.subarray(0, 4)).toString('latin1');
  if (start.startsWith('PK')) return 'docx';
  if (start === '%PDF') return 'pdf';
  return undefined;
}

describe('testdata/demo/manifest.json', () => {
  it('har gyldig form og peker aldri inn i testdata/eval/', () => {
    for (const { dokument, svar } of manifest.dokumenter) {
      expect(dokument.split('/')[0], dokument).not.toBe('eval');
      expect(path.resolve(demoDir, svar).startsWith(demoDir + path.sep), svar).toBe(true);
    }
  });

  it('har hver hash bare én gang', () => {
    const hasher = manifest.dokumenter.map((d) => d.sha256);
    expect(new Set(hasher).size).toBe(hasher.length);
  });

  for (const { dokument, sha256, svar } of manifest.dokumenter) {
    it(`«${dokument}» er fiktivt, har riktig hash og et demo-svar der alle kildeutdrag finnes i teksten`, async () => {
      expect(dokument, `«${dokument}» må hete …_FIKTIV.docx eller …_FIKTIV.pdf (C-1)`).toMatch(
        /_FIKTIV\.(docx|pdf)$/,
      );

      const bytes = new Uint8Array(await readFile(path.join(testdataDir, dokument)));
      const format = formatFraInnhold(bytes);
      expect(format, `«${dokument}» er verken .docx eller PDF ut fra innholdet`).toBeDefined();
      const tekst = rensTekst(await createTextExtractor().trekkUt(bytes, format!));
      expect(tekst, `«${dokument}» må være merket som fiktivt i teksten (C-1)`).toMatch(/FIKTIV/);

      const nyHash = demoHash(tekst);
      expect(
        nyHash,
        `Hashen for «${dokument}» stemmer ikke med manifestet. Ny hash: ${nyHash}. ` +
          'Teksten eller uttrekket (mammoth/unpdf) er endret; kontroller dokumentet og oppdater sha256 i testdata/demo/manifest.json.',
      ).toBe(sha256);

      const raatt: unknown = JSON.parse(await readFile(path.join(demoDir, svar), 'utf8'));
      const resultat = RaattSvar.safeParse(raatt);
      expect(resultat.success, `Demo-svaret «${svar}» for «${dokument}» følger ikke RaattForslag: ${resultat.error?.message}`).toBe(true);

      const nokkel = sammenligningsnokkel(tekst);
      for (const [i, forslag] of (resultat.data ?? []).entries()) {
        for (const utdrag of forslag.kildeutdrag) {
          const utdragNokkel = sammenligningsnokkel(utdrag);
          expect(
            utdragNokkel !== '' && nokkel.includes(utdragNokkel),
            `Kildeutdraget «${utdrag}» i forslag ${i + 1} i «${svar}» finnes ikke i «${dokument}»`,
          ).toBe(true);
        }
      }
    });
  }
});
