/**
 * The demo edge cases of Story 3.1 against the real demo answers, one test per
 * case, and the demo adapter against the real test documents. The coverage
 * matrix in testdata/README.md uses the same numbering. Reads only testdata/
 * documents and testdata/demo/, never testdata/eval/.
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { createDemoAnalysisProvider, DemoManifest } from '../../server/adapters/demo/index';
import { createTextExtractor } from '../../server/adapters/tekstuttrekk/index';
import { MAX_NOTE_CHARS } from '../../shared/grenser';
import { RaattSvar, type RaattForslag } from '../../shared/raaskjema';
import { rensTekst, sammenligningsnokkel, tellTegn } from '../../shared/tekst';
import { formatFraInnhold } from './manifest-kontroll';

const testdataDir = path.resolve(import.meta.dirname, '../../testdata');
const demoDir = path.join(testdataDir, 'demo');
const manifest = DemoManifest.parse(JSON.parse(readFileSync(path.join(demoDir, 'manifest.json'), 'utf8')));

interface Dokument {
  navn: string;
  tekst: string;
  forslag: RaattForslag[];
}

const dokumenter: Dokument[] = [];

beforeAll(async () => {
  const leverandor = createDemoAnalysisProvider({ demoDir });
  for (const { dokument } of manifest.dokumenter) {
    const bytes = new Uint8Array(readFileSync(path.join(testdataDir, dokument)));
    const tekst = rensTekst(await createTextExtractor().trekkUt(bytes, formatFraInnhold(bytes)!));
    const forslag = RaattSvar.parse(await leverandor.analyser(tekst, new AbortController().signal));
    dokumenter.push({ navn: dokument, tekst, forslag });
  }
});

/** The suggestion with this title in the document whose name starts with `prefiks`. */
function finn(prefiks: string, tittel: string): { forslag: RaattForslag; dokument: Dokument } {
  const dokument = dokumenter.find((d) => d.navn.startsWith(prefiks))!;
  const forslag = dokument.forslag.find((f) => f.tittel.verdi === tittel);
  expect(forslag, `${prefiks}: «${tittel}»`).toBeDefined();
  return { forslag: forslag!, dokument };
}

const felt = ['tittel', 'ansvarsomrade', 'startdato', 'sluttdato', 'kategori'] as const;

describe('demo-svarene mot testdokumentene (Story 3.1)', () => {
  it('har demo-svar for både .docx og tekstbasert PDF, og alle fire SM-3-dokumentene har forslag', () => {
    const medForslag = dokumenter.filter((d) => d.forslag.length > 0).map((d) => d.navn);
    expect(medForslag.filter((n) => n.startsWith('TEST-'))).toHaveLength(4);
    expect(medForslag.some((n) => n.endsWith('.docx'))).toBe(true);
    expect(medForslag.some((n) => n.endsWith('.pdf'))).toBe(true);
  });

  it('gir en tom liste for dokumentet uten aktiviteter (FR-19)', () => {
    expect(dokumenter.find((d) => d.navn.startsWith('TEKNISK-02'))!.forslag).toEqual([]);
  });

  it('gir ingen tekst fra den skannede PDF-en', async () => {
    const bytes = new Uint8Array(readFileSync(path.join(testdataDir, 'TEKNISK-01_Skannet_oppslag_FIKTIV.pdf')));
    expect(rensTekst(await createTextExtractor().trekkUt(bytes, 'pdf')).trim()).toBe('');
  });

  it('1: komplett forslag', () => {
    const { forslag } = finn('TEST-01', 'Adm.bef kontrollerer kursmateriell');
    for (const f of felt) {
      expect(forslag[f].status, f).toBe('ok');
      expect(forslag[f].verdi, f).not.toBe('');
    }
    expect(forslag.kildeutdrag.length).toBeGreaterThan(0);
  });

  it('2: éndagsaktivitet', () => {
    const { forslag } = finn('TEST-03', 'Instruktør- og koordineringsmøte');
    expect([forslag.startdato.verdi, forslag.sluttdato.verdi]).toEqual(['2027-12-06', '2027-12-06']);
    expect(forslag.kategori.verdi).not.toBe('F');
  });

  it('3: frist med én dato', () => {
    const { forslag } = finn('TEST-02', 'Send erfaringer til NK KP');
    expect([forslag.startdato.verdi, forslag.sluttdato.verdi, forslag.kategori.verdi]).toEqual(['2026-12-18', '2026-12-18', 'F']);
  });

  it('4: flerdagsaktivitet over årsskiftet, med datoene TEST-02 faktisk har (avvik fra AC)', () => {
    const { forslag } = finn('TEST-02', 'Samlet erfaringsarbeid');
    expect([forslag.startdato.verdi, forslag.sluttdato.verdi]).toEqual(['2026-12-28', '2027-01-08']);
  });

  it('5: manglende ansvarsområde', () => {
    const { forslag } = finn('TEST-02', 'Administrativ gjennomgang av materiellregnskap');
    expect(forslag.ansvarsomrade).toEqual({ verdi: '', status: 'manglende' });
  });

  it('6: usikker kategori', () => {
    expect(finn('TEST-01', 'Faglig erfaringsutveksling').forslag.kategori.status).toBe('usikker');
  });

  it('7: manglende sluttdato', () => {
    const { forslag } = finn('TEST-01', 'Individuell oppfølging av rekrutter med behov for tilrettelegging');
    expect(forslag.startdato.verdi).toBe('2027-02-16');
    expect(forslag.sluttdato).toEqual({ verdi: '', status: 'manglende' });
  });

  it('8: usikker sluttdato', () => {
    const { forslag } = finn('TEST-01', 'Oppfølgende gjennomgang av kursmateriell');
    expect(forslag.sluttdato).toEqual({ verdi: '2027-03-03', status: 'usikker' });
  });

  it('9: ukeangivelse uten dag gitt som manglende dato', () => {
    const { forslag } = finn('TEST-01', 'O-møte for øvelse FROSTLYS');
    expect([forslag.startdato.status, forslag.sluttdato.status]).toEqual(['manglende', 'manglende']);
    expect(forslag.kildeutdrag.join(' ')).toMatch(/uke 5/);
  });

  it('10: sluttdato før startdato, slik dokumentet angir den', () => {
    const { forslag } = finn('TEST-04', 'Rydd og vask av arbeidsrom');
    expect([forslag.startdato.verdi, forslag.sluttdato.verdi]).toEqual(['2027-06-02', '2027-06-01']);
    expect(forslag.kildeutdrag.join(' ')).toContain('02.–01.06.2027');
  });

  it('11: merknad over flere avsnitt', () => {
    expect(finn('TEST-03', 'Troppenes oppdrag ved vinterutdanningen').forslag.merknader).toContain('\n\n');
  });

  it('12: merknad over MAX_NOTE_CHARS', () => {
    const { forslag } = finn('TEST-03', 'Planlegge gjenstående MÅ-utdanning');
    expect(tellTegn(forslag.merknader!)).toBeGreaterThan(MAX_NOTE_CHARS);
  });

  it('13: forslag uten kildeutdrag', () => {
    expect(finn('TEST-03', 'Personlig klargjøring').forslag.kildeutdrag).toEqual([]);
  });

  it('14: forslag med flere kildeutdrag', () => {
    expect(finn('TEST-04', 'Hovedtelling TR1').forslag.kildeutdrag.length).toBeGreaterThan(1);
  });

  it('15: kildeutdrag som bare avviker fra teksten i mellomrom eller linjeskift', () => {
    const { forslag, dokument } = finn('TEST-02', 'Samlet erfaringsarbeid');
    const utdrag = forslag.kildeutdrag[0]!;
    expect(dokument.tekst).not.toContain(utdrag);
    expect(sammenligningsnokkel(dokument.tekst)).toContain(sammenligningsnokkel(utdrag));
  });
});
