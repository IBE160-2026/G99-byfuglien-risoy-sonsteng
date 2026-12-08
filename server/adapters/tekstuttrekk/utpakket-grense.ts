/**
 * Rejects a .docx that unpacks to more bytes, XML tags or other markup than the limits, before mammoth reads it.
 * The size in the ZIP directory can be forged, so the bytes are counted while
 * they are inflated, and nothing is kept. JSZip is the reader mammoth uses, so
 * both see the same entries. Tags are counted in every entry, because
 * the relationships can point mammoth to XML under any file name.
 */
import JSZip from 'jszip';

/** '=', '&', space, tab, LF and CR: what attributes and entity references are made of. */
const MARKUP = new Set([0x3d, 0x26, 0x20, 0x09, 0x0a, 0x0d]);

export async function kontrollerUtpakket(
  bytes: Uint8Array,
  maksUtpakket: number,
  maksTagger: number,
  maksMarkup: number,
): Promise<void> {
  const zip = await JSZip.loadAsync(bytes);
  let totalt = 0;
  let tagger = 0;
  let markup = 0;
  for (const fil of Object.values(zip.files)) {
    if (fil.dir) continue;
    await new Promise<void>((ferdig, feil) => {
      const strom = fil.nodeStream();
      strom.on('data', (bit: Buffer) => {
        totalt += bit.length;
        for (const tegn of bit) {
          if (tegn === 0x3c) tagger++;
          else if (MARKUP.has(tegn)) markup++;
        }
        if (totalt > maksUtpakket || tagger > maksTagger || markup > maksMarkup) {
          strom.pause();
          feil(new Error('Utpakket .docx er over grensen.'));
        }
      });
      strom.on('error', feil);
      strom.on('end', ferdig);
    });
  }
}
