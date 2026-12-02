/**
 * Checks for testdata/demo/manifest.json (AD-11, Story 3.1), used by
 * demo-manifest.test.ts both on the real testdata/ and on a control document
 * in a temporary folder. Each check returns what is wrong instead of
 * asserting, so the tests can show that the checks catch errors.
 */
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { demoHash, type DemoManifest } from '../../server/adapters/demo/index';
import { createTextExtractor } from '../../server/adapters/tekstuttrekk/index';
import type { Dokumentformat } from '../../server/core/ports';
import { RaattSvar } from '../../shared/raaskjema';
import { rensTekst, sammenligningsnokkel } from '../../shared/tekst';

const FIKTIVT_DOKUMENT = /_FIKTIV\.(docx|pdf)$/;

/** True when a path relative to testdata/ starts in eval/, regardless of case (AD-11; macOS and Windows ignore case). */
export function erEvalSti(sti: string): boolean {
  return sti.split('/')[0]?.toLowerCase() === 'eval';
}

/** The file format from the first bytes, the same rule as the server. */
export function formatFraInnhold(bytes: Uint8Array): Dokumentformat | undefined {
  const start = Buffer.from(bytes.subarray(0, 4)).toString('latin1');
  if (start.startsWith('PK')) return 'docx';
  if (start === '%PDF') return 'pdf';
  return undefined;
}

/** Every `*_FIKTIV.docx|pdf` under `testdataDir`, outside eval/, as sorted paths with forward slashes. */
export async function finnFiktiveDokumenter(testdataDir: string): Promise<string[]> {
  const filer = await readdir(testdataDir, { recursive: true, withFileTypes: true });
  return filer
    .filter((f) => f.isFile() && FIKTIVT_DOKUMENT.test(f.name))
    .map((f) => path.relative(testdataDir, path.join(f.parentPath, f.name)).split(path.sep).join('/'))
    .filter((sti) => !erEvalSti(sti))
    .sort();
}

/** Documents that are neither in the manifest nor in `unntak`. */
export function dokumenterUtenOppforing(
  dokumenter: readonly string[],
  manifest: DemoManifest,
  unntak: Readonly<Record<string, string>>,
): string[] {
  const iManifestet = new Set(manifest.dokumenter.map((d) => d.dokument));
  return dokumenter.filter((d) => !iManifestet.has(d) && !(d in unntak));
}

/** Files in `demoDir` (except manifest.json and .gitkeep) that no manifest entry uses as its answer. */
export async function svarUtenOppforing(demoDir: string, manifest: DemoManifest): Promise<string[]> {
  const brukt = new Set(manifest.dokumenter.map((d) => path.normalize(d.svar)));
  const filer = await readdir(demoDir, { recursive: true, withFileTypes: true });
  return filer
    .filter((f) => f.isFile() && f.name !== 'manifest.json' && f.name !== '.gitkeep')
    .map((f) => path.relative(demoDir, path.join(f.parentPath, f.name)))
    .filter((sti) => !brukt.has(path.normalize(sti)))
    .map((sti) => sti.split(path.sep).join('/'))
    .sort();
}

/**
 * Checks one manifest entry: the document is fictional (C-1) in name and text,
 * the hash matches, the answer follows RaattForslag, and every source excerpt
 * is found in the document text (FR-28). Returns the problems; empty means ok.
 */
export async function kontrollerOppforing(
  testdataDir: string,
  demoDir: string,
  { dokument, sha256, svar }: DemoManifest['dokumenter'][number],
): Promise<string[]> {
  const feil: string[] = [];
  if (!FIKTIVT_DOKUMENT.test(dokument)) feil.push(`«${dokument}» må hete …_FIKTIV.docx eller …_FIKTIV.pdf (C-1)`);

  const bytes = new Uint8Array(await readFile(path.join(testdataDir, dokument)));
  const format = formatFraInnhold(bytes);
  if (format === undefined) return [...feil, `«${dokument}» er verken .docx eller PDF ut fra innholdet`];
  const tekst = rensTekst(await createTextExtractor().trekkUt(bytes, format));
  if (!/FIKTIV/.test(tekst)) feil.push(`«${dokument}» må være merket som fiktivt i teksten (C-1)`);

  const nyHash = demoHash(tekst);
  if (nyHash !== sha256) {
    feil.push(
      `Hashen for «${dokument}» stemmer ikke med manifestet. Ny hash: ${nyHash}. ` +
        'Teksten eller uttrekket (mammoth/unpdf) er endret; kontroller dokumentet og oppdater sha256 i testdata/demo/manifest.json.',
    );
  }

  const resultat = RaattSvar.safeParse(JSON.parse(await readFile(path.join(demoDir, svar), 'utf8')));
  if (!resultat.success) return [...feil, `Demo-svaret «${svar}» for «${dokument}» følger ikke RaattForslag: ${resultat.error.message}`];

  const nokkel = sammenligningsnokkel(tekst);
  for (const [i, forslag] of resultat.data.entries()) {
    for (const utdrag of forslag.kildeutdrag) {
      const utdragNokkel = sammenligningsnokkel(utdrag);
      if (utdragNokkel === '' || !nokkel.includes(utdragNokkel)) {
        feil.push(`Kildeutdraget «${utdrag}» i forslag ${i + 1} i «${svar}» finnes ikke i «${dokument}»`);
      }
    }
  }
  return feil;
}
