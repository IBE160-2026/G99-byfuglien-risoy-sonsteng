/**
 * Story 4.4: the report (Markdown and machine-readable JSON). Constructed
 * results only; nothing is written outside a temporary folder.
 */
import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { byggFeilet, byggVellykket } from '../../scripts/eval/kjoring';
import { lagRapport, rapportFilnavn, skrivRapport, TALLRADER, type RapportMeta } from '../../scripts/eval/rapport';
import { tallForKvalitet } from '../../scripts/eval/statistikk';
import type { DokumentResultat, VellykketKjoring } from '../../scripts/eval/typer';
import { fasitAktivitet, fasitFelt, felt, forslag, lagFasit } from './eval-hjelp';

const aktiviteter = [
  fasitAktivitet({ id: 'A1' }),
  fasitAktivitet({ id: 'A2', tittel: fasitFelt('Innlevering av rapport'), kildeankre: ['Innlevering av rapport innen 20.04.2026'] }),
];
const bruk = (inn: number, ut: number, stopp: string | null = 'end_turn') => [{ innTokens: inn, utTokens: ut, stoppArsak: stopp }];

function dokument(): DokumentResultat {
  return {
    filnavn: 'FIKTIV-eksempel.fasit.json',
    fasit: lagFasit(aktiviteter),
    fasitSha256: 'c'.repeat(64),
    kjoringer: [
      // A1 funnet med falsk sikkerhet i sluttdato; A2 ikke funnet.
      byggVellykket(1, [forslag({ id: 1, sluttdato: felt('2026-04-18') })], aktiviteter, 30_000, bruk(10_000, 8_000)),
      byggVellykket(2, [forslag({ id: 1 }), forslag({ id: 2, tittel: felt('Skyteøvelse på Rena') })], aktiviteter, 90_000, bruk(10_000, 9_000)),
      byggFeilet(3, 'ANALYSIS_TIMEOUT', 120_000, bruk(10_000, 0, null)),
      byggVellykket(4, [], aktiviteter, 10_000, bruk(10_000, 100)),
    ],
  };
}

const META: RapportMeta = {
  modell: 'fiktiv-modell',
  effort: 'medium',
  maxTokens: 16_000,
  instruksjonsversjon: 'v1',
  tidspunkt: '2026-12-06T14:30:12.345Z',
  runs: 4,
  fristMs: 120_000,
  commit: '0123456789abcdef0123456789abcdef01234567',
};

describe('lagRapport', () => {
  const { markdown, json } = lagRapport(META, [dokument()]);

  it('har commit og tersklene for matching, så kjøringen kan etterprøves', () => {
    expect(markdown).toContain(META.commit);
    expect(json.meta.commit).toBe(META.commit);
    expect(json.meta.terskler).toEqual({ minUtdragTegn: 10, minOrdTegn: 4 });
  });

  it('har modell, effort, max_tokens, instruksjonsversjon, dato, antall kjøringer og dokumentliste', () => {
    for (const del of ['fiktiv-modell', 'medium', '16 000', 'v1', '2026-12-06', 'FIKTIV-eksempel.fasit.json', 'testdata/FIKTIV-eksempel.docx']) {
      expect(markdown, del).toContain(del);
    }
    expect(markdown).toMatch(/4 kjøringer per dokument/);
  });

  it('oppgir hvilken fasitversjon rapporten er skåret mot, med SHA-256 og fasitens dato', () => {
    expect(markdown).toContain('c'.repeat(64));
    expect(markdown).toContain('2026-12-06');
  });

  it('viser falsk sikkerhet først, før resultatene per dokument', () => {
    const fs = markdown.indexOf('## Falsk sikkerhet');
    const dok = markdown.indexOf('## Dokument');
    expect(fs).toBeGreaterThan(-1);
    expect(dok).toBeGreaterThan(fs);
  });

  it('viser en feilet kjøring med feilkode og tid, og fjerner den ikke', () => {
    expect(markdown).toMatch(/kjøring 3[^\n]*feilet[^\n]*ANALYSIS_TIMEOUT[^\n]*120,0 s/i);
    expect(json.dokumenter[0]!.kjoringer.map((k) => k.utfall)).toEqual(['vellykket', 'vellykket', 'feilet', 'vellykket']);
  });

  it('oppgir kvalitetstall som «n av N» vellykkede kjøringer', () => {
    expect(markdown).toMatch(/3 av 4 kjøringer vellykket/);
  });

  it('viser laveste og høyeste verdi mellom kjøringene', () => {
    // Funnet: 1, 1 og 0 over de tre vellykkede kjøringene.
    expect(markdown).toMatch(/Funnet[^\n]*\b0–1\b/);
  });

  it('viser tid per analyse, tregeste og andel av fristen på 120 s', () => {
    expect(markdown).toContain('30,0 s');
    expect(markdown).toMatch(/Tregeste[^\n]*120,0 s[^\n]*100 %/);
  });

  it('viser tokens per analyse og samlet, og bare en merknad om kostnad uten priser', () => {
    expect(markdown).toContain('10 000');
    expect(markdown).toMatch(/Samlet[^\n]*40 000[^\n]*17 100/);
    expect(markdown).toMatch(/Kostnad er ikke beregnet/);
    expect(markdown).not.toMatch(/Kostnad per analyse/);
  });

  it('beregner kostnad per analyse og samlet når prisene er oppgitt', () => {
    const med = lagRapport({ ...META, priser: { inn: 2, ut: 10 } }, [dokument()]);
    expect(med.markdown).toMatch(/Kostnad per analyse/);
    expect(med.markdown).not.toMatch(/Kostnad er ikke beregnet/);
    // 40 000 inn og 17 100 ut: 0,08 + 0,171.
    expect(med.markdown).toContain('0,2510');
    expect(med.json.meta.priser).toEqual({ inn: 2, ut: 10 });
  });

  it('viser forslag og fasit side om side, med feltkoder og tekstavvik', () => {
    expect(markdown).toContain('Skyteøvelse på Rena');
    expect(markdown).toMatch(/Tekstavvik/);
    expect(markdown).toMatch(/\bFS\b/);
  });

  it('teller antall kall som ikke endte normalt, så en kuttet `max_tokens` synes', () => {
    const kuttet = { ...dokument(), kjoringer: [byggVellykket(1, [], aktiviteter, 1000, bruk(1, 16_000, 'max_tokens'))] };
    expect(lagRapport(META, [kuttet]).markdown).toMatch(/ikke endte normalt[^\n]*1/);
  });

  it('lagrer de behandlede forslagene per kjøring i JSON, så de kan skåres på nytt', () => {
    const andre = json.dokumenter[0]!.kjoringer[1]!;
    expect(andre.utfall).toBe('vellykket');
    if (andre.utfall === 'vellykket') {
      expect(andre.forslag.map((f) => f.id)).toEqual([1, 2]);
      expect(andre.matching.funnet[0]).toMatchObject({ aktivitetId: 'A1', hovedtreff: 1, duplikater: [2] });
    }
    expect(json.dokumenter[0]!.fasitSha256).toBe('c'.repeat(64));
    expect(json.versjon).toBe(1);
  });

  it('inneholder aldri en nøkkel: rapporten tar ingen nøkkel inn, og ingen felt heter noe med key', () => {
    const tekst = JSON.stringify(json) + markdown;
    expect(tekst).not.toMatch(/api[_-]?key/i);
    expect(tekst).not.toContain('sk-');
  });
});

describe('side om side og det rapporten må forklare (Story 4.4)', () => {
  const { markdown } = lagRapport(META, [dokument()]);

  it('viser hver funnet aktivitet med alle fem feltene, også når alt er riktig', () => {
    expect(markdown).toContain(
      '| A1 Skyteøvelse | hovedtreff (forslag 1) | Skyteøvelse (R) | 2. tropp (R) | 2026-04-14 (R) | 2026-04-16 (R) | Ø (R) |',
    );
  });

  it('viser fasit og forslag ved siden av hverandre der de er ulike', () => {
    expect(markdown).toContain('| 2026-04-14 (R) | fasit 2026-04-16, forslag 2026-04-18 (FS) |');
    expect(markdown).toContain('fasit Skyteøvelse, forslag Skyteøvelse på Rena (Tekstavvik, ok)');
  });

  it('viser datoene til et feilaktig forslag, så det kan vurderes manuelt', () => {
    const feilaktig = forslag({ id: 9, tittel: felt('Spøkelsesmarsj'), startdato: felt('2026-01-01'), sluttdato: felt('2026-01-02'), kildeutdrag: [] });
    const med = lagRapport(META, [{ ...dokument(), kjoringer: [byggVellykket(1, [feilaktig], aktiviteter, 1000, [])] }]);
    expect(med.markdown).toContain('9 «Spøkelsesmarsj» (2026-01-01 til 2026-01-02)');
  });

  it('forklarer hvordan forslag matches mot fasit', () => {
    const del = markdown.slice(markdown.indexOf('## Slik er forslagene matchet'));
    expect(markdown).toContain('## Slik er forslagene matchet');
    for (const ord of ['kildeutdrag', 'anker', 'startdato', 'hovedtreff', 'tvetydig', '10 tegn']) expect(del, ord).toContain(ord);
  });

  it('viser feltkodene for hver kjøring, ikke bare spennet', () => {
    expect(markdown).toMatch(/\| FS \|[^\n]*\| 1, 0, 0 \| 0–1 \|/);
  });

  it('viser andelen forslag med manglende ansvarsområde i prosent for hver kjøring', () => {
    const uten = forslag({ id: 2, tittel: felt('Annet'), ansvarsomrade: felt('', 'manglende') });
    const med = lagRapport(META, [
      { ...dokument(), kjoringer: [byggVellykket(1, [forslag({ id: 1 }), uten], aktiviteter, 1000, []), byggVellykket(2, [], aktiviteter, 1000, [])] },
    ]);
    expect(med.markdown).toContain('| Andel forslag med manglende ansvarsområde | 1 av 2 (50 %), 0 av 0 |');
  });
});

describe('rapportFilnavn', () => {
  it('bygger navnet av tidspunkt og modell, uten tegn som er ugyldige i filnavn', () => {
    expect(rapportFilnavn('claude-sonnet-5-5', '2026-12-06T14:30:12.345Z')).toBe('2026-12-06T14-30-12Z_claude-sonnet-5-5');
    expect(rapportFilnavn('Min Modell/v1:ny', '2026-12-06T14:30:12.345Z')).toBe('2026-12-06T14-30-12Z_Min-Modell-v1-ny');
  });
});

describe('skrivRapport', () => {
  let mappe: string | undefined;
  afterEach(async () => {
    if (mappe) await rm(mappe, { recursive: true, force: true });
    mappe = undefined;
  });

  it('skriver Markdown og JSON ved siden av hverandre', async () => {
    mappe = await mkdtemp(path.join(os.tmpdir(), 'eval-rapport-'));
    const { markdown, json } = lagRapport(META, [dokument()]);
    const sti = await skrivRapport(mappe, 'rapport', markdown, json);
    expect(path.basename(sti.markdown)).toBe('rapport.md');
    expect(path.basename(sti.json)).toBe('rapport.json');
    expect(await readFile(sti.markdown, 'utf8')).toBe(markdown);
    expect(JSON.parse(await readFile(sti.json, 'utf8'))).toEqual(JSON.parse(JSON.stringify(json)));
  });

  it('overskriver aldri en tidligere rapport, selv med samme navn', async () => {
    mappe = await mkdtemp(path.join(os.tmpdir(), 'eval-rapport-'));
    await writeFile(path.join(mappe, 'rapport.md'), 'GAMMEL');
    await writeFile(path.join(mappe, 'rapport.json'), '{}');
    const { markdown, json } = lagRapport(META, [dokument()]);
    const sti = await skrivRapport(mappe, 'rapport', markdown, json);
    expect(path.basename(sti.markdown)).toBe('rapport-2.md');
    expect(await readFile(path.join(mappe, 'rapport.md'), 'utf8')).toBe('GAMMEL');
    expect((await readdir(mappe)).sort()).toEqual(['rapport-2.json', 'rapport-2.md', 'rapport.json', 'rapport.md']);
  });
});

describe('rettelser etter code review (Story 4.4)', () => {
  const rapport = (liste: Parameters<typeof byggVellykket>[1], over = aktiviteter) =>
    lagRapport(META, [{ ...dokument(), fasit: lagFasit(over), kjoringer: [byggVellykket(1, liste, over, 1000, [])] }]).markdown;

  it('har bare tallrader som finnes i kvaliteten', () => {
    const q = byggVellykket(1, [forslag({ id: 1 })], aktiviteter, 1000, []);
    const navn = Object.keys(tallForKvalitet((q as VellykketKjoring).kvalitet));
    for (const [, nokkel] of TALLRADER) expect(navn, nokkel).toContain(nokkel);
  });

  it('viser verdiene i kvalitetstabellen per kjøring, med kjøringsnumrene', () => {
    const { markdown } = lagRapport(META, [dokument()]);
    expect(markdown).toContain('| Tall | Kjøring 1, 2, 4 | Laveste–høyeste |');
    expect(markdown).toContain('| Startdato riktig, alle funnet | 1, 1, 0 | 0–1 |');
    expect(markdown).toContain('| Sluttdato riktig, alle funnet | 0, 1, 0 | 0–1 |');
    expect(markdown).toContain('| Kildeutdrag verifisert | 1, 2, 0 | 0–2 |');
    expect(markdown).toContain('| Frister i fasit | 0, 0, 0 | 0 |');
    expect(markdown).toContain('| Kode | Forklaring | Hovedtreff, kjøring 1, 2, 4 |');
  });

  it('viser falsk sikkerhet per kjøring og i riktige kolonner', () => {
    const feil = forslag({ id: 3, tittel: felt('Spøkelsesmarsj'), startdato: felt('2026-01-01'), kildeutdrag: [] });
    const md = rapport([
      forslag({ id: 1, sluttdato: felt('2026-04-18') }),
      forslag({ id: 2, tittel: felt('Skyteøvelse på Rena'), sluttdato: felt('2026-04-19'), startdato: felt('2026-04-15') }),
      feil,
    ]);
    expect(md).toContain('| FIKTIV-eksempel.fasit.json | 1 av 1 | 1 | 2 | 5 |');
    expect(md).toContain('| Falsk sikkerhet i hovedtreff | 1 | 1 |');
    expect(md).toContain('| Falsk sikkerhet i duplikater | 2 | 2 |');
    expect(md).toContain('| Felt presentert som ok i feilaktige forslag | 5 | 5 |');
  });

  it('viser presentert status der koden ikke sier den, og mulig feil i fasit eller kilde', () => {
    const md = rapport([forslag({ id: 1, tittel: felt('Skyteøvelse på Rena', 'usikker'), sluttdato: felt('2026-04-16', 'ugyldig') })]);
    expect(md).toContain('forslag Skyteøvelse på Rena (Tekstavvik, usikker)');
    expect(md).toContain('2026-04-16 (FG, mulig feil i fasit eller kilde)');
  });

  it('viser nødvendige feltendringer per funnet forslag, og hvor mange som har høyst én', () => {
    const md = rapport([forslag({ id: 1, sluttdato: felt('2026-04-18') })]);
    expect(md).toContain('| Ø (R) | 1 |');
    expect(md).toContain('| Funnet forslag med høyst én nødvendig feltendring | 1 av 1 |');
  });

  it('viser tvetydige og feilaktige forslag med alle feltene, status, utdrag og kandidatene', () => {
    const bredt = forslag({
      id: 1,
      kildeutdrag: [{ tekst: 'Skyteøvelse på Rena 14.04.2026 og Innlevering av rapport innen 20.04.2026', status: 'verifisert' }],
    });
    const feil = forslag({ id: 2, tittel: felt('Spøkelsesmarsj'), startdato: felt('2026-01-01'), kategori: felt('A', 'usikker'), kildeutdrag: [] });
    const md = rapport([bredt, feil]);
    expect(md).toContain('| forslag 2 (feilaktig) | Spøkelsesmarsj (ok) | 2. tropp (ok) | 2026-01-01 (ok) | 2026-04-16 (ok) | A (usikker) | ingen |');
    expect(md).toContain('| forslag 1 (tvetydig) |');
    expect(md).toContain('«Skyteøvelse på Rena 14.04.2026 og Innlevering av rapport innen 20.04.2026»');
    expect(md).toContain('| kandidat A2 (fasit) | Innlevering av rapport (ok) |');
  });

  it('viser ukjent tokenbruk og kostnad som ukjent, ikke som 0', () => {
    const med = lagRapport({ ...META, priser: { inn: 2, ut: 10 } }, [
      { ...dokument(), kjoringer: [byggFeilet(1, 'ANALYSIS_TIMEOUT', 120_000, []), byggVellykket(2, [], aktiviteter, 1000, bruk(10_000, 100))] },
    ]).markdown;
    expect(med).toMatch(/Kjøring 1: feilet[^\n]*tokenbruk ukjent/);
    expect(med).toContain('- Tokens per analyse (inn / ut): ukjent, 10 000 / 100');
    expect(med).toContain('- Kostnad per analyse: ukjent, 0,0210');
    expect(med).toMatch(/Samlet:[^\n]*ukjent bruk i 1 analyse/);
  });

  it('viser spennet for andelen med manglende ansvarsområde', () => {
    const uten = forslag({ id: 2, tittel: felt('Annet'), ansvarsomrade: felt('', 'manglende') });
    const md = lagRapport(META, [
      { ...dokument(), kjoringer: [byggVellykket(1, [forslag({ id: 1 }), uten], aktiviteter, 1000, []), byggVellykket(2, [forslag({ id: 1 })], aktiviteter, 1000, [])] },
    ]).markdown;
    expect(md).toContain('| 1 av 2 (50 %), 0 av 1 (0 %) | 0–50 % |');
  });

  it('holder modelltekst med | og linjeskift på én linje, i tabeller og lister', () => {
    const md = rapport([
      forslag({ id: 1, tittel: felt('Skyte|øvelse\nto') }),
      forslag({ id: 2, tittel: felt('Spøkelse\r\nmarsj'), startdato: felt('2026-01-01'), kildeutdrag: [] }),
    ]);
    expect(md).toContain('forslag Skyte\\|øvelse to (Tekstavvik, ok)');
    expect(md).toMatch(/Feilaktige forslag[^\n]*«Spøkelse marsj»/);
  });
});

describe('skrivRapport når bare JSON-filen finnes fra før', () => {
  it('rører den ikke og etterlater ingen halv rapport', async () => {
    const mappe = await mkdtemp(path.join(os.tmpdir(), 'eval-rapport-'));
    try {
      await writeFile(path.join(mappe, 'rapport.json'), 'GAMMEL');
      const { markdown, json } = lagRapport(META, [dokument()]);
      await skrivRapport(mappe, 'rapport', markdown, json);
      expect(await readFile(path.join(mappe, 'rapport.json'), 'utf8')).toBe('GAMMEL');
      expect((await readdir(mappe)).sort()).toEqual(['rapport-2.json', 'rapport-2.md', 'rapport.json']);
    } finally {
      await rm(mappe, { recursive: true, force: true });
    }
  });
});

describe('tid, tokens og kostnad mellom kjøringene (review 2026-12-07)', () => {
  const priser = { inn: 2, ut: 10 };

  it('viser laveste og høyeste tid, tokens og kostnad per analyse', () => {
    const { markdown } = lagRapport({ ...META, priser }, [dokument()]);
    expect(markdown).toContain(
      '- Laveste–høyeste per analyse: tid 10,0 s–120,0 s, tokens inn 10 000, tokens ut 0–9 000, kostnad 0,0200–0,1100',
    );
  });

  it('viser «ukjent» samlet, ikke 0, når ingen analyse har kjent tokenbruk', () => {
    const uten = { ...dokument(), kjoringer: [byggFeilet(1, 'ANALYSIS_FAILED', 1_000, []), byggFeilet(2, 'ANALYSIS_FAILED', 2_000, [])] };
    const { markdown } = lagRapport({ ...META, runs: 2, priser }, [uten]);
    expect(markdown).toContain('- Samlet: ukjent (ukjent bruk i 2 analyser, som ikke er med)');
    expect(markdown).toContain('- Kostnad samlet: ukjent');
    expect(markdown).not.toContain('0 inn, 0 ut');
    expect(markdown).not.toContain('0,0000');
    expect(markdown).toContain('- Laveste–høyeste per analyse: tid 1,0 s–2,0 s, tokens inn ukjent, tokens ut ukjent, kostnad ukjent');
  });
});

describe('listene over det som ikke ble matchet', () => {
  const rapportFor = (liste: ReturnType<typeof forslag>[]) =>
    lagRapport(META, [{ ...dokument(), kjoringer: [byggVellykket(1, liste, aktiviteter, 1_000, bruk(1, 1))] }]).markdown;

  it('navngir aktivitetene som ikke ble funnet', () => {
    expect(rapportFor([])).toContain('Ikke funnet: A1 (Skyteøvelse); A2 (Innlevering av rapport).');
  });

  it('navngir uavklarte aktiviteter og tvetydige forslag, uten å kalle dem «ikke funnet»', () => {
    const bredt = forslag({
      id: 1,
      tittel: felt('Skyteøvelse og innlevering'),
      kildeutdrag: [{ tekst: 'Skyteøvelse på Rena 14.04.2026 og Innlevering av rapport innen 20.04.2026', status: 'verifisert' }],
    });
    const markdown = rapportFor([bredt]);
    expect(markdown).toContain('Uavklart: A1 (Skyteøvelse) med forslag 1; A2 (Innlevering av rapport) med forslag 1.');
    expect(markdown).toMatch(/Tvetydige forslag: forslag 1 .* kan være A1 \(Skyteøvelse\) eller A2 \(Innlevering av rapport\)\./);
    expect(markdown).not.toContain('Ikke funnet: A');
  });
});
