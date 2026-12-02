/**
 * Checks testdata/demo/manifest.json against the test documents (AD-11, Story 3.1).
 * One test per manifest entry, plus coverage tests that hold even while the
 * manifest is empty: every fictional document in testdata/ is in the manifest
 * or in UNNTAK, and every demo answer has a manifest entry. The checks are
 * also run against a control document in a temporary folder, so they are
 * never empty. Reads only testdata/ documents and testdata/demo/, never
 * testdata/eval/.
 */
import { readFileSync } from 'node:fs';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { DemoManifest, demoHash } from '../../server/adapters/demo/index';
import { createTextExtractor } from '../../server/adapters/tekstuttrekk/index';
import { rensTekst } from '../../shared/tekst';
import { KONTROLLTEKST, lagDocx } from './kontrolldokumenter';
import {
  dokumenterUtenOppforing,
  erEvalSti,
  finnFiktiveDokumenter,
  kontrollerOppforing,
  svarUtenOppforing,
} from './manifest-kontroll';

const testdataDir = path.resolve(import.meta.dirname, '../../testdata');
const demoDir = path.join(testdataDir, 'demo');
const manifestFil = path.join(demoDir, 'manifest.json');

// Read at collection time so every entry gets its own test.
const manifest = DemoManifest.parse(JSON.parse(readFileSync(manifestFil, 'utf8')));

/**
 * Fictional documents in testdata/ that on purpose have no demo answer,
 * with the reason. The scanned PDF belongs here: the pipeline stops it with
 * NO_TEXT before the provider (Story 3.3a), so it never reaches the demo adapter.
 */
const UNNTAK: Readonly<Record<string, string>> = {};

describe('testdata/demo/manifest.json', () => {
  it('har gyldig form og peker aldri inn i testdata/eval/', () => {
    for (const { dokument, svar } of manifest.dokumenter) {
      expect(erEvalSti(dokument), dokument).toBe(false);
      expect(path.resolve(demoDir, svar).startsWith(demoDir + path.sep), svar).toBe(true);
    }
  });

  it('har hver hash bare én gang', () => {
    const hasher = manifest.dokumenter.map((d) => d.sha256);
    expect(new Set(hasher).size).toBe(hasher.length);
  });

  it('dekker hvert fiktive dokument i testdata/ (utenom eval/), eller dokumentet står i UNNTAK med begrunnelse', async () => {
    const mangler = dokumenterUtenOppforing(await finnFiktiveDokumenter(testdataDir), manifest, UNNTAK);
    expect(mangler, `Disse dokumentene mangler i manifestet og i UNNTAK: ${mangler.join(', ')}`).toEqual([]);
  });

  it('har ingen demo-svar uten oppføring i manifestet', async () => {
    const foreldrelose = await svarUtenOppforing(demoDir, manifest);
    expect(foreldrelose, `Demo-svar uten oppføring: ${foreldrelose.join(', ')}`).toEqual([]);
  });

  for (const oppforing of manifest.dokumenter) {
    it(`«${oppforing.dokument}» er fiktivt, har riktig hash og et demo-svar der alle kildeutdrag finnes i teksten`, async () => {
      expect(await kontrollerOppforing(testdataDir, demoDir, oppforing)).toEqual([]);
    });
  }
});

describe('kontrollene i manifesttesten virker (kontrolldokument i midlertidig mappe)', () => {
  let tmp: string;
  let tmpDemo: string;
  let riktigHash: string;
  const dokument = 'kontroll_FIKTIV.docx';

  beforeAll(async () => {
    tmp = await mkdtemp(path.join(tmpdir(), 'manifest-kontroll-'));
    tmpDemo = path.join(tmp, 'demo');
    await mkdir(tmpDemo);
    const bytes = lagDocx();
    await writeFile(path.join(tmp, dokument), bytes);
    riktigHash = demoHash(rensTekst(await createTextExtractor().trekkUt(bytes, 'docx')));
    const forslag = {
      tittel: { verdi: 'Skyteøvelse', status: 'ok' },
      startdato: { verdi: '2026-04-14', status: 'ok' },
      sluttdato: { verdi: '2026-04-16', status: 'ok' },
      kategori: { verdi: 'Ø', status: 'ok' },
      ansvarsomrade: { verdi: '2. tropp', status: 'ok' },
      merknader: '',
    };
    await writeFile(path.join(tmpDemo, 'kontroll.json'), JSON.stringify([{ ...forslag, kildeutdrag: [KONTROLLTEKST[1]] }]));
    await writeFile(
      path.join(tmpDemo, 'ukjent-utdrag.json'),
      JSON.stringify([{ ...forslag, kildeutdrag: ['Finnes ikke i dokumentet'] }]),
    );
  });

  afterAll(async () => {
    await rm(tmp, { recursive: true, force: true });
  });

  it('godtar en riktig oppføring', async () => {
    expect(await kontrollerOppforing(tmp, tmpDemo, { dokument, sha256: riktigHash, svar: 'kontroll.json' })).toEqual([]);
  });

  it('melder feil hash med dokumentnavnet', async () => {
    const feil = await kontrollerOppforing(tmp, tmpDemo, { dokument, sha256: '0'.repeat(64), svar: 'kontroll.json' });
    expect(feil.join('\n')).toMatch(/Hashen for «kontroll_FIKTIV\.docx»/);
  });

  it('melder et kildeutdrag som ikke finnes i dokumentet', async () => {
    const feil = await kontrollerOppforing(tmp, tmpDemo, { dokument, sha256: riktigHash, svar: 'ukjent-utdrag.json' });
    expect(feil.join('\n')).toMatch(/Kildeutdraget «Finnes ikke i dokumentet»/);
  });

  it('finner et fiktivt dokument som mangler i manifestet, og respekterer UNNTAK', async () => {
    const dokumenter = await finnFiktiveDokumenter(tmp);
    expect(dokumenter).toEqual([dokument]);
    expect(dokumenterUtenOppforing(dokumenter, { dokumenter: [] }, {})).toEqual([dokument]);
    expect(dokumenterUtenOppforing(dokumenter, { dokumenter: [] }, { [dokument]: 'test' })).toEqual([]);
  });

  it('finner demo-svar uten oppføring', async () => {
    const manifestMedEn = { dokumenter: [{ dokument, sha256: riktigHash, svar: 'kontroll.json' }] };
    expect(await svarUtenOppforing(tmpDemo, manifestMedEn)).toEqual(['ukjent-utdrag.json']);
  });

  it('ser bort fra eval/ uansett store og små bokstaver (AD-11)', async () => {
    for (const mappe of ['eval', 'Eval', 'EVAL']) {
      await mkdir(path.join(tmp, mappe), { recursive: true });
      await writeFile(path.join(tmp, mappe, 'fasit_FIKTIV.docx'), lagDocx());
    }
    expect(await finnFiktiveDokumenter(tmp)).toEqual([dokument]);
    expect(erEvalSti('Eval/x_FIKTIV.docx')).toBe(true);
    expect(erEvalSti('EVAL/x_FIKTIV.docx')).toBe(true);
    expect(erEvalSti('evaluering_FIKTIV.docx')).toBe(false);
  });
});
