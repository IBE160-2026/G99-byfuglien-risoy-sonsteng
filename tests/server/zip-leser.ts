/**
 * Minimal ZIP reader for the tests, enough to look inside a .docx without a
 * new dependency. Reads the central directory; stored and deflated entries.
 */
import { inflateRawSync } from 'node:zlib';

export function lesZip(bytes: Uint8Array): Map<string, string> {
  const data = Buffer.from(bytes);
  const slutt = data.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  if (slutt < 0) throw new Error('Filen er ikke et ZIP-arkiv.');
  const antall = data.readUInt16LE(slutt + 10);
  let pos = data.readUInt32LE(slutt + 16);
  const filer = new Map<string, string>();
  for (let i = 0; i < antall; i++) {
    const metode = data.readUInt16LE(pos + 10);
    const pakket = data.readUInt32LE(pos + 20);
    const navnLengde = data.readUInt16LE(pos + 28);
    const hopp = navnLengde + data.readUInt16LE(pos + 30) + data.readUInt16LE(pos + 32);
    const lokal = data.readUInt32LE(pos + 42);
    const navn = data.toString('utf8', pos + 46, pos + 46 + navnLengde);
    const start = lokal + 30 + data.readUInt16LE(lokal + 26) + data.readUInt16LE(lokal + 28);
    const innhold = data.subarray(start, start + pakket);
    filer.set(navn, (metode === 8 ? inflateRawSync(innhold) : innhold).toString('utf8'));
    pos += 46 + hopp;
  }
  return filer;
}
