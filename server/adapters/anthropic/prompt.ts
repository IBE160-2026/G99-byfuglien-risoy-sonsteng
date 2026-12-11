/**
 * The instruction template for the language model (Story 4.1, AD-9). The text
 * lives in prompts/analyse/; the category context is filled in from shared/,
 * so the template holds no copy of the list.
 */
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { KATEGORIER } from '../../../shared/kategorier';

/** Version of the instructions; selects the file. Change it when the text changes meaning. */
export const PROMPT_VERSION = 'v2';
export const KATEGORIPLASSHOLDER = '{{KATEGORIER}}';
export const STARTPLASSHOLDER = '{{DOKUMENT_START}}';
export const SLUTTPLASSHOLDER = '{{DOKUMENT_SLUTT}}';

/** The markers around the document text in one request. */
export interface Avgrensning {
  start: string;
  slutt: string;
}

const KODETEGN = 12;
const MAKS_FORSOK = 10;

/**
 * The same for the same text and attempt, so the second attempt of Story 4.2
 * sends the same request. Letters only, so the code never looks like a year or
 * a date to the model.
 */
function kodeFra(tekst: string, forsok: number): string {
  const hash = createHash('sha256').update(`${forsok}\n${tekst}`, 'utf8').digest();
  return Array.from(hash.subarray(0, KODETEGN), (byte) => String.fromCharCode(97 + (byte % 26))).join('');
}

/**
 * Markers the document cannot contain (Story 4.3, NFR-9): a code made from the
 * text, replaced if it occurs in the text in any case. The check is what stops
 * the document from closing the delimiting. The text itself is never changed or
 * escaped, so excerpts are verified against what was sent.
 */
export function lagAvgrensning(tekst: string, lagKode: (forsok: number) => string = (i) => kodeFra(tekst, i)): Avgrensning {
  const sok = tekst.toLowerCase();
  for (let i = 0; i < MAKS_FORSOK; i++) {
    const kode = lagKode(i);
    if (!sok.includes(kode.toLowerCase())) return { start: `<dokument-${kode}>`, slutt: `</dokument-${kode}>` };
  }
  throw new Error('Fant ingen avgrensning som ikke finnes i dokumentteksten.');
}

export function lesMal(promptDir: string): Promise<string> {
  return readFile(path.join(promptDir, `system.${PROMPT_VERSION}.md`), 'utf8');
}

/**
 * Fills the markers and the category context into the template. Throws unless
 * the template has each of the three placeholders exactly once and no other, so
 * nothing is ever sent unfilled.
 */
export function fyllMal(
  mal: string,
  { start, slutt }: Avgrensning,
  kategorier: readonly { kode: string; navn: string }[] = KATEGORIER,
): string {
  const verdier: Readonly<Record<string, string>> = {
    [KATEGORIPLASSHOLDER]: kategorier.map(({ kode, navn }) => `- ${kode} – ${navn}`).join('\n'),
    [STARTPLASSHOLDER]: start,
    [SLUTTPLASSHOLDER]: slutt,
  };
  const funnet: string[] = mal.match(/\{\{[^}]*\}\}/g) ?? [];
  const ventet = Object.keys(verdier);
  if (funnet.length !== ventet.length || !ventet.every((p) => funnet.includes(p))) {
    throw new Error(`Instruksjonsmalen må ha hver av plassholderne ${ventet.join(', ')} nøyaktig én gang.`);
  }
  // One pass with a replacer function: `$` or `{{…}}` in a value is never read as a pattern.
  return mal.replace(/\{\{[^}]*\}\}/g, (p) => verdier[p]!);
}

/** The user message: only the cleaned document text, unchanged, between the markers. */
export function lagBrukermelding(tekst: string, { start, slutt }: Avgrensning): string {
  return `${start}\n${tekst}\n${slutt}`;
}
