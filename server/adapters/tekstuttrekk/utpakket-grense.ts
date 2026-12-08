/**
 * Rejects a .docx that unpacks to more bytes or XML tags than the limits, before mammoth reads it.
 * The size in the ZIP directory can be forged, so the bytes are counted while
 * they are inflated, and nothing is kept. JSZip is the reader mammoth uses, so
 * both see the same entries. Tags are counted in every entry, because
 * the relationships can point mammoth to XML under any file name.
 */
import JSZip from 'jszip';

export async function kontrollerUtpakket(
  bytes: Uint8Array,
  maksUtpakket: number,
  maksTagger: number,
): Promise<void> {
  const zip = await JSZip.loadAsync(bytes);
  let totalt = 0;
  let tagger = 0;
  for (const fil of Object.values(zip.files)) {
    if (fil.dir) continue;
    await new Promise<void>((ferdig, feil) => {
      const strom = fil.nodeStream();
      strom.on('data', (bit: Buffer) => {
        totalt += bit.length;
        for (let i = bit.indexOf(0x3c); i !== -1; i = bit.indexOf(0x3c, i + 1)) tagger++;
        if (totalt > maksUtpakket || tagger > maksTagger) {
          strom.pause();
          feil(new Error('Utpakket .docx er over grensen.'));
        }
      });
      strom.on('error', feil);
      strom.on('end', ferdig);
    });
  }
}
