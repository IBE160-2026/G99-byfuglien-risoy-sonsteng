/**
 * Demo adapter for AnalysisProvider (AD-10, AD-11, FR-18). Recognises a test
 * document by the SHA-256 of sammenligningsnokkel(tekst) in
 * testdata/demo/manifest.json and returns the stored demo answer in the raw
 * schema (AD-16). It reads only from its demo folder (never testdata/eval/),
 * makes no network calls and reads no API key (C-3). File names are never used.
 */
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { z } from 'zod';
import { sammenligningsnokkel } from '../../../shared/tekst';
import { type AnalysisProvider, DemoUnknownDocumentError } from '../../core/ports';

/** SHA-256 (lower-case hex) of the comparison key of the text (AD-11). */
export function demoHash(tekst: string): string {
  return createHash('sha256').update(sammenligningsnokkel(tekst), 'utf8').digest('hex');
}

/** A relative path with forward slashes that stays inside its base folder. */
const RelativSti = z
  .string()
  .min(1)
  .refine(
    (sti) => !sti.includes('\\') && !path.posix.isAbsolute(sti) && !sti.split('/').some((del) => del === '..' || del === '.' || del === ''),
    { message: 'må være en relativ sti uten «.» og «..» som holder seg inne i mappen' },
  );

/**
 * testdata/demo/manifest.json. `dokument` is the test document relative to
 * testdata/ and is used only by the manifest test; the adapter uses only
 * `sha256` → `svar` (relative to the demo folder).
 */
export const DemoManifest = z.strictObject({
  dokumenter: z.array(
    z.strictObject({
      dokument: RelativSti,
      sha256: z.string().regex(/^[0-9a-f]{64}$/, 'må være SHA-256 som 64 små heksadesimale tegn'),
      svar: RelativSti,
    }),
  ),
});
export type DemoManifest = z.infer<typeof DemoManifest>;

/** Reads and checks the manifest in `demoDir`. Throws when it is missing or malformed. */
export async function lesManifest(demoDir: string): Promise<DemoManifest> {
  const tekst = await readFile(path.join(demoDir, 'manifest.json'), 'utf8');
  return DemoManifest.parse(JSON.parse(tekst));
}

export interface DemoAnalysisProviderOptions {
  /** The folder with manifest.json and the demo answers (testdata/demo/). */
  demoDir: string;
}

/**
 * The manifest is read on every call: it is small, the result is
 * deterministic, and an empty manifest gives no startup error.
 */
export function createDemoAnalysisProvider({ demoDir }: DemoAnalysisProviderOptions): AnalysisProvider {
  return {
    async analyser(tekst: string, signal: AbortSignal): Promise<unknown> {
      signal.throwIfAborted();
      const hash = demoHash(tekst);
      const manifest = await lesManifest(demoDir);
      signal.throwIfAborted();
      const treff = manifest.dokumenter.find((d) => d.sha256 === hash);
      if (treff === undefined) throw new DemoUnknownDocumentError();
      const svar: unknown = JSON.parse(await readFile(path.join(demoDir, treff.svar), 'utf8'));
      signal.throwIfAborted();
      return svar;
    },
  };
}
