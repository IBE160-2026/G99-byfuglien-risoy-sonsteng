/**
 * TextExtractor adapter: mammoth for .docx and unpdf for PDF (AD-8). Works on
 * buffers only, so no temporary files are written and the document stays in
 * memory. Every failure becomes DocumentUnreadableError; the cause is kept for
 * debugging but never logged with document content.
 */
import mammoth from 'mammoth';
import { extractText } from 'unpdf';
import { type Dokumentformat, DocumentUnreadableError, type TextExtractor } from '../../core/ports';

/** The parts of mammoth's document tree that the text walk reads. */
interface DocxElement {
  type: string;
  value?: string;
  children?: DocxElement[];
}

/**
 * The same rules as mammoth.extractRawText, plus one: a manual break (line,
 * page or column) becomes a line break. extractRawText drops it, so the words
 * on each side were glued together (testdata/README.md avsnitt 2).
 */
function tekstFra(element: DocxElement): string {
  if (element.type === 'text') return element.value ?? '';
  if (element.type === 'tab') return '\t';
  if (element.type === 'break') return '\n';
  const innhold = (element.children ?? []).map(tekstFra).join('');
  return element.type === 'paragraph' ? `${innhold}\n\n` : innhold;
}

async function trekkUtDocx(bytes: Uint8Array): Promise<string> {
  let tekst = '';
  // extractRawText takes no transform, so the tree is read in transformDocument
  // on the way to HTML. The empty tree handed back means no HTML is built.
  // Buffer.from copies, so the caller's bytes are never shared with mammoth.
  await mammoth.convertToHtml(
    { buffer: Buffer.from(bytes) },
    {
      transformDocument: (dokument: DocxElement) => {
        tekst = tekstFra(dokument);
        return { ...dokument, children: [] };
      },
    },
  );
  return tekst;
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
