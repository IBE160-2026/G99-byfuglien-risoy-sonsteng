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
 * Number of Unicode code points after CRLF/CR has become \n. A line break counts
 * as one character; one emoji such as «👍» counts as one, while some composed
 * emoji count as several. Used by both the counter in the form and validation.
 */
export function tellTegn(tekst: string): number {
  let antall = 0;
  for (const _ of normaliserLinjeskift(tekst)) antall++;
  return antall;
}
