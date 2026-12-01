/**
 * TextExtractor adapter: mammoth for .docx and unpdf for PDF (AD-8). Works on
 * buffers only, so no temporary files are written and the document stays in
 * memory. Every failure becomes DocumentUnreadableError; the cause is kept for
 * debugging but never logged with document content.
 */
import mammoth from 'mammoth';
import { extractText } from 'unpdf';
import { type Dokumentformat, DocumentUnreadableError, type TextExtractor } from '../../core/ports';

async function trekkUtDocx(bytes: Uint8Array): Promise<string> {
  // Buffer.from copies, so the caller's bytes are never shared with mammoth.
  const resultat = await mammoth.extractRawText({ buffer: Buffer.from(bytes) });
  return resultat.value;
}

async function trekkUtPdf(bytes: Uint8Array): Promise<string> {
  // PDF.js may detach the buffer it gets, so it gets a copy.
  const { text } = await extractText(new Uint8Array(bytes), { mergePages: true });
  return text;
}

export function createTextExtractor(): TextExtractor {
  return {
    async trekkUt(bytes: Uint8Array, format: Dokumentformat): Promise<string> {
      try {
        return format === 'docx' ? await trekkUtDocx(bytes) : await trekkUtPdf(bytes);
      } catch (err) {
        throw new DocumentUnreadableError({ cause: err });
      }
    },
  };
}
