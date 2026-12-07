/**
 * The instruction template for the language model (Story 4.1, AD-9). The text
 * lives in prompts/analyse/; the category context is filled in from shared/,
 * so the template holds no copy of the list.
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { KATEGORIER } from '../../../shared/kategorier';

/** Version of the instructions; selects the file. Change it when the text changes meaning. */
export const PROMPT_VERSION = 'v1';
export const KATEGORIPLASSHOLDER = '{{KATEGORIER}}';

/** Markers around the document text in the user message (made collision-proof in Story 4.3). */
export const DOKUMENT_START = '<dokument>';
export const DOKUMENT_SLUTT = '</dokument>';

export function lesMal(promptDir: string): Promise<string> {
  return readFile(path.join(promptDir, `system.${PROMPT_VERSION}.md`), 'utf8');
}

/**
 * Fills the category context into the template. Throws when the template does
 * not have exactly the one placeholder, so nothing is ever sent unfilled.
 */
export function fyllMal(mal: string, kategorier: readonly { kode: string; navn: string }[] = KATEGORIER): string {
  const plassholdere = mal.match(/\{\{[^}]*\}\}/g) ?? [];
  if (plassholdere.length !== 1 || plassholdere[0] !== KATEGORIPLASSHOLDER) {
    throw new Error(`Instruksjonsmalen må ha nøyaktig plassholderen ${KATEGORIPLASSHOLDER}.`);
  }
  const liste = kategorier.map(({ kode, navn }) => `- ${kode} – ${navn}`).join('\n');
  // A replacer function, so `$` in a name is never read as a replacement pattern.
  return mal.replace(KATEGORIPLASSHOLDER, () => liste);
}

/** The user message: only the cleaned document text, unchanged, between the markers. */
export function lagBrukermelding(tekst: string): string {
  return `${DOKUMENT_START}\n${tekst}\n${DOKUMENT_SLUTT}`;
}
