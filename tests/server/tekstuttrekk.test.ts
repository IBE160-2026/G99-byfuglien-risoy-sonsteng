import { describe, expect, it } from 'vitest';
import { createTextExtractor } from '../../server/adapters/tekstuttrekk/index';
import { DocumentUnreadableError } from '../../server/core/ports';
import { sammenligningsnokkel } from '../../shared/tekst';
import { KONTROLLTEKST, lagDocx, lagSkadetFil, lagSkannetPdf, lagTekstPdf } from './kontrolldokumenter';

const uttrekk = createTextExtractor();
const forventet = sammenligningsnokkel(KONTROLLTEKST.join('\n'));

describe('TextExtractor-adapter (mammoth og unpdf, i minnet)', () => {
  it('trekker ut teksten fra en .docx', async () => {
    const tekst = await uttrekk.trekkUt(lagDocx(), 'docx');
    expect(sammenligningsnokkel(tekst)).toBe(forventet);
  });

  it('beholder avsnittene i en .docx som linjeskift', async () => {
    const tekst = await uttrekk.trekkUt(lagDocx(['Første avsnitt.', 'Andre avsnitt.']), 'docx');
    expect(tekst).toMatch(/Første avsnitt\.\n+Andre avsnitt\./);
  });

  it('trekker ut teksten fra en tekstbasert PDF', async () => {
    const tekst = await uttrekk.trekkUt(lagTekstPdf(), 'pdf');
    expect(sammenligningsnokkel(tekst)).toBe(forventet);
  });

  it('gir lik sammenligningsnøkkel for samme tekst i .docx og PDF', async () => {
    const docx = await uttrekk.trekkUt(lagDocx(), 'docx');
    const pdf = await uttrekk.trekkUt(lagTekstPdf(), 'pdf');
    expect(sammenligningsnokkel(docx)).toBe(sammenligningsnokkel(pdf));
  });

  it('gir tom tekst (eller bare hvitt rom) for en PDF uten tekstlag, ikke en feil', async () => {
    const tekst = await uttrekk.trekkUt(lagSkannetPdf(), 'pdf');
    expect(tekst.trim()).toBe('');
  });

  it('gir DocumentUnreadableError for et skadet dokument', async () => {
    const tilfeller: [Uint8Array, 'docx' | 'pdf'][] = [
      [lagSkadetFil('PK\u0003\u0004'), 'docx'],
      [lagSkadetFil('%PDF-1.4\n'), 'pdf'],
      [lagSkadetFil(''), 'docx'],
      [lagSkadetFil(''), 'pdf'],
      [new Uint8Array(0), 'pdf'],
      [lagTekstPdf(), 'docx'],
      [lagDocx(), 'pdf'],
    ];
    for (const [bytes, format] of tilfeller) {
      await expect(uttrekk.trekkUt(bytes, format)).rejects.toBeInstanceOf(DocumentUnreadableError);
    }
  });

  it('endrer ikke bytene den får', async () => {
    const pdf = lagTekstPdf();
    const kopi = pdf.slice();
    await uttrekk.trekkUt(pdf, 'pdf');
    expect(pdf.byteLength).toBe(kopi.byteLength);
    expect(Buffer.from(pdf).equals(Buffer.from(kopi))).toBe(true);
  });
});
