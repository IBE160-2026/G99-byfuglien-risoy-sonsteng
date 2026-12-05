/**
 * Builds small control documents in memory for the text-extraction tests.
 * They are temporary test fixtures, not test documents for testdata/ (those
 * are made by the test plan owner, C-1). Nothing is written to disk.
 */
import { crc32 } from 'node:zlib';

/** Text in the control documents. Marked as fictional, like every test document (C-1). */
export const KONTROLLTEKST = [
  'FIKTIVT DOKUMENT – kun til testing',
  'Skyteøvelse på Rena 14.04.2026–16.04.2026.',
  'Ansvar: 2. tropp. Møte for befal kl. 18.',
] as const;

interface ZipEntry {
  name: string;
  data: Buffer;
}

/** Minimal ZIP writer (stored, no compression), enough for a .docx. */
function zip(entries: ZipEntry[]): Buffer {
  const local: Buffer[] = [];
  const central: Buffer[] = [];
  let offset = 0;
  for (const { name, data } of entries) {
    const nameBytes = Buffer.from(name, 'utf8');
    const crc = crc32(data);
    const header = Buffer.alloc(30);
    header.writeUInt32LE(0x04034b50, 0);
    header.writeUInt16LE(20, 4); // version needed
    header.writeUInt16LE(0x0800, 6); // UTF-8 names
    header.writeUInt16LE(0, 8); // stored
    header.writeUInt32LE(0, 10); // time/date
    header.writeUInt32LE(crc, 14);
    header.writeUInt32LE(data.length, 18);
    header.writeUInt32LE(data.length, 22);
    header.writeUInt16LE(nameBytes.length, 26);
    header.writeUInt16LE(0, 28);
    local.push(header, nameBytes, data);

    const dir = Buffer.alloc(46);
    dir.writeUInt32LE(0x02014b50, 0);
    dir.writeUInt16LE(20, 4);
    dir.writeUInt16LE(20, 6);
    dir.writeUInt16LE(0x0800, 8);
    dir.writeUInt16LE(0, 10);
    dir.writeUInt32LE(0, 12);
    dir.writeUInt32LE(crc, 16);
    dir.writeUInt32LE(data.length, 20);
    dir.writeUInt32LE(data.length, 24);
    dir.writeUInt16LE(nameBytes.length, 28);
    dir.writeUInt32LE(offset, 42);
    central.push(dir, nameBytes);

    offset += header.length + nameBytes.length + data.length;
  }
  const centralBytes = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(centralBytes.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...local, centralBytes, end]);
}

function escapeXml(tekst: string): string {
  return tekst.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/** A minimal .docx with one paragraph per line. */
export function lagDocx(avsnitt: readonly string[] = KONTROLLTEKST): Uint8Array {
  return lagDocxMedKropp(
    avsnitt.map((a) => `<w:p><w:r><w:t xml:space="preserve">${escapeXml(a)}</w:t></w:r></w:p>`).join(''),
  );
}

/** A minimal .docx with the given WordprocessingML as the body, for breaks, tabs and tables. */
export function lagDocxMedKropp(body: string, topptekster: readonly string[] = [KONTROLLTEKST[0]]): Uint8Array {
  const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
  const R = 'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
  const referanser = topptekster.map((_, i) => `<w:headerReference w:type="default" r:id="rIdH${i + 1}"/>`).join('');
  return zip([
    ...topptekster.map((tekst, i) => ({
      name: `word/header${i + 1}.xml`,
      data: Buffer.from(`<w:hdr ${W}><w:p><w:r><w:t>${escapeXml(tekst)}</w:t></w:r></w:p></w:hdr>`),
    })),
    {
      name: 'word/_rels/document.xml.rels',
      data: Buffer.from(
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
          topptekster
            .map(
              (_, i) =>
                `<Relationship Id="rIdH${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header${i + 1}.xml"/>`,
            )
            .join('') +
          '</Relationships>',
      ),
    },
    {
      name: '[Content_Types].xml',
      data: Buffer.from(
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
          '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
          '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
          '<Default Extension="xml" ContentType="application/xml"/>' +
          '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>' +
          '</Types>',
      ),
    },
    {
      name: '_rels/.rels',
      data: Buffer.from(
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
          '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
          '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>' +
          '</Relationships>',
      ),
    },
    {
      name: 'word/document.xml',
      data: Buffer.from(
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
          `<w:document ${W} ${R}>` +
          `<w:body>${body}<w:sectPr>${referanser}</w:sectPr></w:body></w:document>`,
      ),
    },
  ]);
}

/** WinAnsi bytes as a PDF literal string with octal escapes for non-ASCII. */
function pdfString(tekst: string): string {
  let out = '(';
  for (const tegn of tekst) {
    const kode = tegn === '–' ? 0x96 : tegn.codePointAt(0)!;
    if (kode > 0xff) throw new Error(`Tegnet «${tegn}» støttes ikke i kontroll-PDF-en.`);
    if (tegn === '(' || tegn === ')' || tegn === '\\') out += `\\${tegn}`;
    else if (kode < 0x20 || kode > 0x7e) out += `\\${kode.toString(8).padStart(3, '0')}`;
    else out += tegn;
  }
  return `${out})`;
}

/** Assembles a one-page PDF with a correct xref table. */
function lagPdf(innhold: string, medFont: boolean): Uint8Array {
  const ressurser = medFont ? '/Resources << /Font << /F1 5 0 R >> >>' : '/Resources << >>';
  const objekter = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] ${ressurser} /Contents 4 0 R >>`,
    `<< /Length ${Buffer.byteLength(innhold, 'latin1')} >>\nstream\n${innhold}\nendstream`,
  ];
  if (medFont) objekter.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [];
  objekter.forEach((objekt, i) => {
    offsets.push(Buffer.byteLength(pdf, 'latin1'));
    pdf += `${i + 1} 0 obj\n${objekt}\nendobj\n`;
  });
  const xref = Buffer.byteLength(pdf, 'latin1');
  pdf += `xref\n0 ${objekter.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets) pdf += `${String(offset).padStart(10, '0')} 00000 n \n`;
  pdf += `trailer\n<< /Size ${objekter.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return new Uint8Array(Buffer.from(pdf, 'latin1'));
}

/** A PDF with a text layer, one line per entry. */
export function lagTekstPdf(linjer: readonly string[] = KONTROLLTEKST): Uint8Array {
  const tekst = linjer.map((linje, i) => `BT /F1 12 Tf 72 ${770 - i * 20} Td ${pdfString(linje)} Tj ET`).join('\n');
  return lagPdf(tekst, true);
}

/** A PDF without a text layer, like a scanned page: only drawn shapes. */
export function lagSkannetPdf(): Uint8Array {
  return lagPdf('0.5 g\n72 600 300 150 re f\n0 g\n72 400 200 100 re f', false);
}

/** Random bytes that start with the given signature, like a damaged file. */
export function lagSkadetFil(signatur: string, lengde = 512): Uint8Array {
  const bytes = new Uint8Array(lengde);
  let x = 12345;
  for (let i = 0; i < lengde; i++) {
    x = (x * 1103515245 + 12345) & 0x7fffffff;
    bytes[i] = x & 0xff;
  }
  bytes.set(Buffer.from(signatur, 'latin1'), 0);
  return bytes;
}
