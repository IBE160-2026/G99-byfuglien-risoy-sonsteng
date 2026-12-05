/**
 * The control of the fiction marking (C-1), kept apart from the app's text
 * extraction: mammoth does not read page headers, and the marking in the .docx
 * documents stands there (presisering av AC i Story 3.1, godkjent av Elias
 * Wahlquist Sønsteng 2026-12-03). A document passes only when every page header
 * a .docx refers to, or every page of a PDF, carries the marking.
 */
import path from 'node:path';
import { extractText } from 'unpdf';
import type { Dokumentformat } from '../../server/core/ports';
import { lesZip } from './zip-leser';

const MERKE = /FIKTIV/;

/** The text of a WordprocessingML part: only what stands in w:t. */
function tekstIXml(xml: string): string {
  return [...xml.matchAll(/<w:t(?:\s[^>]*)?>([^<]*)<\/w:t>/g)].map((treff) => treff[1]).join('');
}

function docxFeil(bytes: Uint8Array, dokument: string): string[] {
  const filer = lesZip(bytes);
  const kropp = filer.get('word/document.xml') ?? '';
  const relasjoner = filer.get('word/_rels/document.xml.rels') ?? '';
  const mal = new Map<string, string>();
  for (const [element] of relasjoner.matchAll(/<Relationship\s[^>]*>/g)) {
    const id = /\sId="([^"]+)"/.exec(element)?.[1];
    const target = /\sTarget="([^"]+)"/.exec(element)?.[1];
    if (id !== undefined && target !== undefined) mal.set(id, path.posix.join('word', target));
  }
  const referanser = [...kropp.matchAll(/<w:headerReference\s[^>]*r:id="([^"]+)"/g)].map((treff) => treff[1]!);
  if (referanser.length === 0) return [`«${dokument}» har ingen topptekst med fiktiv-merking (C-1)`];
  return [...new Set(referanser)]
    .map((id) => mal.get(id) ?? id)
    .filter((del) => !MERKE.test(tekstIXml(filer.get(del) ?? '')))
    .map((del) => `Toppteksten «${del}» i «${dokument}» mangler fiktiv-merkingen (C-1)`);
}

async function pdfFeil(bytes: Uint8Array, dokument: string): Promise<string[]> {
  const { text } = await extractText(new Uint8Array(bytes), { mergePages: false });
  return text.flatMap((side, i) => (MERKE.test(side) ? [] : [`Side ${i + 1} i «${dokument}» mangler fiktiv-merkingen (C-1)`]));
}

export async function merkefeil(bytes: Uint8Array, format: Dokumentformat, dokument: string): Promise<string[]> {
  return format === 'docx' ? docxFeil(bytes, dokument) : pdfFeil(bytes, dokument);
}
