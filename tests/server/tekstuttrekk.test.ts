import { readFile, readdir } from 'node:fs/promises';
import mammoth from 'mammoth';
import { describe, expect, it } from 'vitest';
import { createTextExtractor } from '../../server/adapters/tekstuttrekk/index';
import { DocumentUnreadableError } from '../../server/core/ports';
import { sammenligningsnokkel } from '../../shared/tekst';
import {
  KONTROLLTEKST,
  lagDocx,
  lagDocxMedKropp,
  lagSkadetFil,
  lagSkannetPdf,
  lagTekstPdf,
} from './kontrolldokumenter';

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

const t = (tekst: string) => `<w:t xml:space="preserve">${tekst}</w:t>`;
const avsnitt = (innhold: string) => `<w:p><w:r>${innhold}</w:r></w:p>`;

describe('manuelle linjeskift i .docx (testdata/README.md avsnitt 2, besluttet av Lars 2026-12-03)', () => {
  it.each([
    ['linjeskift (Shift+Enter)', '<w:br/>'],
    ['tekstbryting', '<w:br w:type="textWrapping"/>'],
    ['sideskift', '<w:br w:type="page"/>'],
    ['spalteskift', '<w:br w:type="column"/>'],
  ])('gir linjeskift for %s, så ordene ikke limes sammen', async (_navn, skift) => {
    const tekst = await uttrekk.trekkUt(lagDocxMedKropp(avsnitt(`${t('EXREG')}${skift}${t('FROSTLYS')}`)), 'docx');
    expect(tekst).toBe('EXREG\nFROSTLYS\n\n');
  });

  it('beholder tabulator, tabellceller i leserekkefølge og tomme celler', async () => {
    const celle = (innhold: string) => `<w:tc>${innhold}</w:tc>`;
    const kropp =
      avsnitt(`${t('Før')}<w:tab/>${t('tabell')}`) +
      `<w:tbl><w:tr>${celle(avsnitt(t('Mandag')))}${celle('<w:p/>')}${celle(avsnitt(`${t('Skyting')}<w:br/>${t('Rena')}`))}</w:tr></w:tbl>`;
    const tekst = await uttrekk.trekkUt(lagDocxMedKropp(kropp), 'docx');
    expect(tekst).toBe('Før\ttabell\n\nMandag\n\n\n\nSkyting\nRena\n\n');
  });

  it('endrer ingenting annet enn linjeskiftene i testdokumentene', async () => {
    const mappe = new URL('../../testdata/', import.meta.url);
    const docx = (await readdir(mappe)).filter((navn) => navn.endsWith('.docx') && !navn.startsWith('~$'));
    expect(docx.length).toBeGreaterThanOrEqual(3);
    for (const navn of docx) {
      const bytes = await readFile(new URL(navn, mappe));
      const ny = await uttrekk.trekkUt(new Uint8Array(bytes), 'docx');
      const { value: gammel } = await mammoth.extractRawText({ buffer: bytes });
      // Same characters in the same order: only line breaks have been added.
      let i = 0;
      let lagtTil = 0;
      for (const tegn of ny) {
        if (tegn === gammel[i]) i++;
        else {
          expect(tegn, `${navn} ved tegn ${i}`).toBe('\n');
          lagtTil++;
        }
      }
      expect(i, navn).toBe(gammel.length);
      expect(lagtTil, navn).toBe(ny.length - gammel.length);
    }
  }, 20_000); // Reads every .docx twice; passes 5 s only when several test runs load the machine.

  it('skiller ordene som ble limt sammen i TEST-01', async () => {
    const bytes = await readFile(new URL('../../testdata/TEST-01_EXREG_FROSTLYS_FIKTIV.docx', import.meta.url));
    const tekst = await uttrekk.trekkUt(new Uint8Array(bytes), 'docx');
    expect(tekst).not.toContain('EXREGFROSTLYS');
    expect(tekst).not.toContain('Rekrutt 270128.01.2027');
    expect(tekst).not.toContain('INO: TEST-INO-001Koststed');
    expect(sammenligningsnokkel(tekst)).toContain('EXREG FROSTLYS');
  });
});
