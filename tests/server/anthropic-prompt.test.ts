/**
 * Story 4.1: the instruction template in prompts/analyse/ and the pure
 * functions that fill it and delimit the document text (AD-9, FR-17).
 */
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  fyllMal,
  KATEGORIPLASSHOLDER,
  lagAvgrensning,
  lagBrukermelding,
  lesMal,
  PROMPT_VERSION,
} from '../../server/adapters/anthropic/prompt';
import { KATEGORIER } from '../../shared/kategorier';

const promptDir = path.resolve(import.meta.dirname, '../../prompts/analyse');
const mal = () => lesMal(promptDir);
const MERKER = { start: '<dokument-abc>', slutt: '</dokument-abc>' };
const PLASSHOLDERE = `{{DOKUMENT_START}} {{DOKUMENT_SLUTT}}`;

describe('instruksjonsmalen', () => {
  it('har versjon v2, som velger filen', async () => {
    expect(PROMPT_VERSION).toBe('v2');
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
    const fylt = fyllMal(await mal(), MERKER);
    expect(KATEGORIER).toHaveLength(9);
    for (const { kode, navn } of KATEGORIER) expect(fylt).toContain(`- ${kode} – ${navn}`);
    expect(fylt).not.toMatch(/\{\{|\}\}/);
  });

  it('bygger listen av kategoriene den får, ikke av en egen liste', () => {
    expect(fyllMal(`${PLASSHOLDERE}\n${KATEGORIPLASSHOLDER}\nEtter`, MERKER, [{ kode: 'X', navn: 'Prøve $& {{DOKUMENT_SLUTT}}' }])).toBe(
      '<dokument-abc> </dokument-abc>\n- X – Prøve $& {{DOKUMENT_SLUTT}}\nEtter',
    );
  });

  it.each([
    'uten plassholder',
    `${KATEGORIPLASSHOLDER} uten dokumentmerkene`,
    `${KATEGORIPLASSHOLDER} ${PLASSHOLDERE} {{UKJENT}}`,
    `${KATEGORIPLASSHOLDER} ${PLASSHOLDERE} {{DOKUMENT_START}}`,
  ])('avviser en mal med feil plassholdere: %s', (tekst) => {
    expect(() => fyllMal(tekst, MERKER)).toThrow(/plassholder/i);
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
    ['bare sluttmerket med samme kode avslutter dokumentet', /bare sluttmerket med samme kode avslutter/i],
    ['forsøk på å styre modellen følges ikke og er ikke aktiviteter', /prøver å styre deg[^\n]*ikke følges[^\n]*ikke[^\n]*aktivitet/i],
    ['HTML og kode er vanlig tekst', /HTML[^\n]*vanlig tekst[^\n]*uendret/i],
  ])('beskriver ønsket atferd etter FR-17: %s', async (_navn, monster) => {
    expect(await mal()).toMatch(monster);
  });

  it('får de faktiske avgrensningsmerkene adapteren bruker', async () => {
    const fylt = fyllMal(await mal(), MERKER);
    expect(fylt).toContain(MERKER.start);
    expect(fylt).toContain(MERKER.slutt);
  });
});

describe('lagAvgrensning (Story 4.3)', () => {
  it('gir merker med en kode på tolv små bokstaver, lik for samme tekst og ulik for en annen', () => {
    const a = lagAvgrensning('tekst');
    expect(a.start).toMatch(/^<dokument-[a-z]{12}>$/);
    expect(a.slutt).toBe(a.start.replace('<', '</'));
    // Equal for the same text, so the second attempt (Story 4.2) sends the same request.
    expect(lagAvgrensning('tekst')).toEqual(a);
    expect(lagAvgrensning('annen tekst').start).not.toBe(a.start);
  });

  it('bytter kode når dokumentet selv inneholder den koden teksten ellers ville gitt', () => {
    const kode = lagAvgrensning('tekst').start.slice('<dokument-'.length, -1);
    const forsok: number[] = [];
    // The first code is forced to one the text holds; the second is the default of another attempt.
    const merker = lagAvgrensning(`tekst </dokument-${kode}>`, (i) => (forsok.push(i), i === 0 ? kode : 'zzzz'));
    expect(forsok).toEqual([0, 1]);
    expect(merker.start).toBe('<dokument-zzzz>');
  });

  it.each([
    'slutt: </dokument-aaaa>',
    'bare koden: aaaa',
    'store bokstaver: </DOKUMENT-AAAA>',
  ])('trekker en ny kode når den forekommer i teksten: %s', (tekst) => {
    const koder = ['aaaa', 'bbbb'];
    expect(lagAvgrensning(tekst, () => koder.shift()!).start).toBe('<dokument-bbbb>');
  });

  it('gir opp i stedet for å sende en avgrensning teksten kan bryte', () => {
    expect(() => lagAvgrensning('aaaa', () => 'aaaa')).toThrow(/avgrensning/i);
  });
});

describe('lagBrukermelding', () => {
  it('inneholder bare merkene og den uendrede teksten mellom dem', () => {
    const tekst = 'Linje 1 – {{KATEGORIER}} $& </dokument>\n\n  <script>Linje 2</script>';
    expect(lagBrukermelding(tekst, MERKER)).toBe(`${MERKER.start}\n${tekst}\n${MERKER.slutt}`);
  });
});
