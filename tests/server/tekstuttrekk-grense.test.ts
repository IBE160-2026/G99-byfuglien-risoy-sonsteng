import { deflateRawSync } from 'node:zlib';
import mammoth from 'mammoth';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createTextExtractor } from '../../server/adapters/tekstuttrekk/index';
import { DocumentUnreadableError } from '../../server/core/ports';
import { MAX_DOCX_MARKUP, MAX_DOCX_TAGS, MAX_DOCX_UNPACKED_BYTES } from '../../shared/grenser';
import { lagDocx } from './kontrolldokumenter';

/** Rewrites a stored control .docx with one extra deflated entry, optionally lying about its size. */
async function medEkstraFil(storrelse: number, oppgitt = storrelse): Promise<Uint8Array> {
  const { default: JSZip } = await import('jszip');
  const zip = await JSZip.loadAsync(lagDocx());
  zip.file('word/media/fyll.bin', Buffer.alloc(storrelse));
  const bytes = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
  if (oppgitt !== storrelse) {
    const pakket = deflateRawSync(Buffer.alloc(storrelse)).length;
    let treff = 0;
    for (let i = 0; i + 8 <= bytes.length; i++) {
      // Uncompressed size follows the compressed size in both the local and the central header.
      if (bytes.readUInt32LE(i + 4) === storrelse && Math.abs(bytes.readUInt32LE(i) - pakket) < 64) {
        bytes.writeUInt32LE(oppgitt, i + 4);
        treff++;
      }
    }
    expect(treff).toBe(2);
  }
  return bytes;
}

const LAV = 64 * 1024;

/** The rejection comes from the limit check, not from another read error. */
const OVER_GRENSEN = { cause: { message: expect.stringContaining('over grensen') } };

async function medFiler(filer: Record<string, Buffer>): Promise<Uint8Array> {
  const { default: JSZip } = await import('jszip');
  const zip = await JSZip.loadAsync(lagDocx());
  for (const [navn, data] of Object.entries(filer)) zip.file(navn, data);
  return zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
}

describe('grense for utpakket størrelse på .docx (punkt 14)', () => {
  afterEach(() => vi.restoreAllMocks());

  it('er 50 MiB som standard', () => {
    expect(MAX_DOCX_UNPACKED_BYTES).toBe(50 * 1024 * 1024);
  });

  it('avviser en .docx over grensen før mammoth leser den', async () => {
    const mammothKall = vi.spyOn(mammoth, 'convertToHtml');
    const uttrekk = createTextExtractor({ maksUtpakket: LAV });
    await expect(uttrekk.trekkUt(await medEkstraFil(4 * LAV), 'docx')).rejects.toBeInstanceOf(
      DocumentUnreadableError,
    );
    expect(mammothKall).not.toHaveBeenCalled();
  });

  it('lar seg ikke omgå med en for liten størrelse i zip-katalogen', async () => {
    const mammothKall = vi.spyOn(mammoth, 'convertToHtml');
    const uttrekk = createTextExtractor({ maksUtpakket: LAV });
    await expect(uttrekk.trekkUt(await medEkstraFil(4 * LAV, 10), 'docx')).rejects.toMatchObject(OVER_GRENSEN);
    expect(mammothKall).not.toHaveBeenCalled();
  });

  it('godtar en .docx under grensen, og tar imot neste etter en avvisning', async () => {
    const uttrekk = createTextExtractor({ maksUtpakket: LAV });
    await expect(uttrekk.trekkUt(await medEkstraFil(4 * LAV), 'docx')).rejects.toThrow();
    await expect(uttrekk.trekkUt(await medEkstraFil(LAV / 4), 'docx')).resolves.toContain('Skyteøvelse');
  });

  it('har 300 000 som standard for antall tagger, og standardgrensen håndheves', async () => {
    expect(MAX_DOCX_TAGS).toBe(300_000);
    const mange = await medFiler({ 'word/ekstra.xml': Buffer.from('<a/>'.repeat(MAX_DOCX_TAGS + 1)) });
    await expect(createTextExtractor().trekkUt(mange, 'docx')).rejects.toMatchObject(OVER_GRENSEN);
  });

  it('teller tagger uansett filnavn', async () => {
    const mange = await medFiler({ 'word/media/bilde.png': Buffer.from('<a/>'.repeat(2_000)) });
    await expect(createTextExtractor({ maksTagger: 1_000 }).trekkUt(mange, 'docx')).rejects.toMatchObject(
      OVER_GRENSEN,
    );
  });

  it.each([
    ['attributter', '<a ' + 'b="" '.repeat(1_000) + '/>'],
    ['attributter uten verdi', '<a ' + 'b '.repeat(2_000) + '/>'],
    ['attributter uten mellomrom', '<a ' + 'b=""'.repeat(2_000) + '/>'],
    ['entitetsreferanser', '<a>' + '&lt;'.repeat(2_000) + '</a>'],
  ])('avviser mange %s selv med få tagger', async (_navn, xml) => {
    const dokument = await medFiler({ 'word/ekstra.xml': Buffer.from(xml) });
    await expect(createTextExtractor({ maksMarkup: 1_500 }).trekkUt(dokument, 'docx')).rejects.toMatchObject(
      OVER_GRENSEN,
    );
  });

  it('har 1 000 000 som standard for øvrige markup-tegn, og standardgrensen håndheves', async () => {
    expect(MAX_DOCX_MARKUP).toBe(1_000_000);
    const mange = await medFiler({ 'word/ekstra.xml': Buffer.from('&'.repeat(MAX_DOCX_MARKUP + 1)) });
    await expect(createTextExtractor().trekkUt(mange, 'docx')).rejects.toMatchObject(OVER_GRENSEN);
  });

  it('summerer filene og godtar nøyaktig grensen', async () => {
    const dokument = await medFiler({ 'a.bin': Buffer.alloc(LAV), 'b.bin': Buffer.alloc(LAV) });
    const { default: JSZip } = await import('jszip');
    let sum = 0;
    for (const fil of Object.values((await JSZip.loadAsync(dokument)).files)) {
      if (!fil.dir) sum += (await fil.async('nodebuffer')).length;
    }
    await expect(createTextExtractor({ maksUtpakket: sum }).trekkUt(dokument, 'docx')).resolves.toContain(
      'Skyteøvelse',
    );
    await expect(createTextExtractor({ maksUtpakket: sum - 1 }).trekkUt(dokument, 'docx')).rejects.toMatchObject(
      OVER_GRENSEN,
    );
  });
});
