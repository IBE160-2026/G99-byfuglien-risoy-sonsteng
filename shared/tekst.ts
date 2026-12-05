/** Text normalisation and counting (AD-12, Consistency Conventions › Tekstnormalisering). */

/** CRLF and lone CR become \n. */
function normaliserLinjeskift(tekst: string): string {
  return tekst.replace(/\r\n?/g, '\n');
}

/**
 * Unicode NFC and CRLF/CR to \n. Never removes paragraphs, never trims and
 * never shortens the text.
 */
export function rensTekst(tekst: string): string {
  return normaliserLinjeskift(tekst).normalize('NFC');
}

/**
 * Number of Unicode code points in rensTekst(tekst), i.e. after Unicode NFC and
 * CRLF/CR to \n (AD-12, Story 1.2). A line break counts as one character, «e» +
 * combining acute accent (U+0301) counts as one, and one emoji such as «👍» counts
 * as one, while some composed emoji count as several. Used by the counter in the
 * form, valider() and storage, so all three apply the same rule.
 */
export function tellTegn(tekst: string): number {
  let antall = 0;
  for (const _ of rensTekst(tekst)) antall++;
  return antall;
}

/**
 * Comparison key for FR-28 verification and the AD-11 demo hash: rensTekst(tekst)
 * with all whitespace (spaces, tabs, line breaks, U+00A0 and other Unicode
 * whitespace) collapsed to one space and trimmed. Case and punctuation are kept.
 * Never used on text that is shown or stored.
 */
export function sammenligningsnokkel(tekst: string): string {
  return rensTekst(tekst).replace(/\s+/g, ' ').trim();
}
