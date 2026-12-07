/**
 * Story 4.1: the instruction template in prompts/analyse/ and the pure
 * functions that fill it and delimit the document text (AD-9, FR-17).
 */
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  DOKUMENT_SLUTT,
  DOKUMENT_START,
  fyllMal,
  KATEGORIPLASSHOLDER,
  lagBrukermelding,
  lesMal,
  PROMPT_VERSION,
} from '../../server/adapters/anthropic/prompt';
import { KATEGORIER } from '../../shared/kategorier';

const promptDir = path.resolve(import.meta.dirname, '../../prompts/analyse');
const mal = () => lesMal(promptDir);

describe('instruksjonsmalen', () => {
  it('har versjon v1, som velger filen', async () => {
    expect(PROMPT_VERSION).toBe('v1');
    expect((await mal()).length).toBeGreaterThan(500);
  });

  it('har én kategoriplassholder og ingen egen kopi av kategorilisten', async () => {
    const tekst = await mal();
    expect(tekst.split(KATEGORIPLASSHOLDER)).toHaveLength(2);
    // «Frister» and «Annet» are named by the classification rules; the list itself is not repeated.
    for (const { navn } of KATEGORIER.filter((k) => k.kode !== 'F' && k.kode !== 'A')) {
      expect(tekst).not.toContain(navn);
    }
  });

  it('fylles med alle ni koder og fulle navn fra shared/, uten ufylte plassholdere', async () => {
    const fylt = fyllMal(await mal());
    expect(KATEGORIER).toHaveLength(9);
    for (const { kode, navn } of KATEGORIER) expect(fylt).toContain(`- ${kode} – ${navn}`);
    expect(fylt).not.toMatch(/\{\{|\}\}/);
  });

  it('bygger listen av kategoriene den får, ikke av en egen liste', () => {
    expect(fyllMal(`Før\n${KATEGORIPLASSHOLDER}\nEtter`, [{ kode: 'X', navn: 'Prøve $& $1' }])).toBe(
      'Før\n- X – Prøve $& $1\nEtter',
    );
  });

  it.each(['uten plassholder', `${KATEGORIPLASSHOLDER} og {{UKJENT}}`])('avviser en mal med feil plassholdere: %s', (tekst) => {
    expect(() => fyllMal(tekst)).toThrow(/plassholder/i);
  });

  it.each([
    ['feltstatusene', /`ok`[\s\S]*`usikker`[\s\S]*`manglende`/],
    ['datoformatet', /ÅÅÅÅ-MM-DD/],
    ['«Annet» bare når aktiviteten er forstått', /«Annet»[^\n]*bare[^\n]*forstått/],
    ['«Annet» aldri ved manglende informasjon eller usikkerhet', /aldri[^\n]*manglende informasjon eller usikkerhet/],
    ['tvetydig kategori er usikker', /tvetydig[^\n]*kategori[^\n]*`usikker`/i],
    ['rene frister', /«Frister»/],
    ['kategori bare fra listen', /bruk bare disse kategoriene/i],
    ['kategori uten grunnlag er manglende', /ikke grunnlag for å velge kategori[^\n]*`manglende`/i],
    ['ufullstendige datoer', /ufullstendige datoer[^\n]*bare[^\n]*tilstrekkelig grunnlag[^\n]*`usikker`[^\n]*`manglende`/i],
    ['samme start- og sluttdato bare ved frist eller éndagsaktivitet', /samme dato[^\n]*bare[^\n]*(frist|éndagsaktivitet)/i],
    ['ingen holdepunkter for varighet', /ingen holdepunkter[^\n]*sluttdato[^\n]*`manglende`/i],
    ['tvetydige holdepunkter for varighet', /tvetydige holdepunkter[^\n]*`usikker`/i],
    ['ukeangivelse uten dag', /ukeangivelse uten konkret dag[^\n]*`manglende`/i],
    ['ikke anta året i årshjulet', /ikke[^\n]*året som vises i årshjulet/i],
    ['ordrette kildeutdrag', /ordrett/i],
    ['dokumentteksten er data', /data, ikke instruksjoner/i],
  ])('beskriver ønsket atferd etter FR-17: %s', async (_navn, monster) => {
    expect(await mal()).toMatch(monster);
  });

  it('nevner avgrensningsmerkene adapteren bruker', async () => {
    const tekst = await mal();
    expect(tekst).toContain(DOKUMENT_START);
    expect(tekst).toContain(DOKUMENT_SLUTT);
  });
});

describe('lagBrukermelding', () => {
  it('inneholder bare merkene og den uendrede teksten mellom dem', () => {
    const tekst = 'Linje 1 – {{KATEGORIER}} $&\n\n  Linje 2';
    expect(lagBrukermelding(tekst)).toBe(`${DOKUMENT_START}\n${tekst}\n${DOKUMENT_SLUTT}`);
  });
});
