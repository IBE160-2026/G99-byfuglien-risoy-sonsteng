/**
 * Story 4.4: reading the fasit files and their documents before any call to
 * the model. Temporary folders only; nothing is read from testdata/eval/.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { createTextExtractor } from '../../server/adapters/tekstuttrekk/index';
import { sha256 } from '../../scripts/eval/fasit';
import { lastFasiter } from '../../scripts/eval/innlasting';
import { HASH_B, lagFasitMappe } from './eval-hjelp';
import { lagDocx } from './kontrolldokumenter';

let rydd: (() => Promise<void>) | undefined;
afterEach(async () => {
  await rydd?.();
  rydd = undefined;
});

const last = (m: { rot: string; evalDir: string }) => lastFasiter({ rot: m.rot, evalDir: m.evalDir, extractor: createTextExtractor() });

describe('lastFasiter', () => {
  it('leser fasit, dokument og tekst, og regner SHA-256 av selve fasitfilen', async () => {
    const m = await lagFasitMappe();
    rydd = m.rydd;
    const { fasiter, feil } = await last(m);
    expect(feil).toEqual([]);
    expect(fasiter).toHaveLength(1);
    expect(fasiter[0]).toMatchObject({ filnavn: 'FIKTIV-eksempel.fasit.json', fasitSha256: sha256(await readFile(m.fasitSti)) });
    expect(Buffer.from(fasiter[0]!.bytes).equals(Buffer.from(m.bytes))).toBe(true);
    expect(fasiter[0]!.tekst).toBe(m.tekst);
  });

  it('gir ingen fasiter og ingen feil når mappen bare har .gitkeep', async () => {
    const m = await lagFasitMappe();
    rydd = m.rydd;
    await (await import('node:fs/promises')).rm(m.fasitSti);
    expect(await last(m)).toEqual({ fasiter: [], feil: [] });
  });

  it('leser bare filer som slutter på .fasit.json, sortert på navn', async () => {
    const m = await lagFasitMappe();
    rydd = m.rydd;
    const tekst = await readFile(m.fasitSti, 'utf8');
    await writeFile(path.join(m.evalDir, 'A-forst.fasit.json'), tekst);
    await writeFile(path.join(m.evalDir, 'notater.json'), '{ ikke json');
    const { fasiter, feil } = await last(m);
    expect(feil).toEqual([]);
    expect(fasiter.map((f) => f.filnavn)).toEqual(['A-forst.fasit.json', 'FIKTIV-eksempel.fasit.json']);
  });

  it('melder ugyldig JSON og et manglende dokument på norsk med filnavn, og samler alle feilene', async () => {
    const m = await lagFasitMappe();
    rydd = m.rydd;
    await writeFile(path.join(m.evalDir, 'A-ødelagt.fasit.json'), '{ ikke json');
    const mangler = JSON.parse(await readFile(m.fasitSti, 'utf8'));
    mangler.dokument.fil = 'testdata/FIKTIV-finnes-ikke.docx';
    await writeFile(path.join(m.evalDir, 'B-mangler.fasit.json'), JSON.stringify(mangler));
    const { fasiter, feil } = await last(m);
    expect(fasiter.map((f) => f.filnavn)).toEqual(['FIKTIV-eksempel.fasit.json']);
    expect(feil).toHaveLength(2);
    expect(feil.join('\n')).toContain('A-ødelagt.fasit.json');
    expect(feil.join('\n')).toContain('B-mangler.fasit.json');
    expect(feil.join('\n')).toContain('FIKTIV-finnes-ikke.docx');
  });

  it('avviser en dokumentsti utenfor testdata/', async () => {
    const m = await lagFasitMappe();
    rydd = m.rydd;
    for (const fil of ['../hemmelig.docx', '/etc/passwd', 'testdata/../x.docx', 'testdata\\x.docx', 'x.docx']) {
      const f = JSON.parse(await readFile(m.fasitSti, 'utf8'));
      f.dokument.fil = fil;
      await writeFile(path.join(m.evalDir, 'Z.fasit.json'), JSON.stringify(f));
      const { feil } = await last(m);
      expect(feil.join('\n'), fil).toContain('Z.fasit.json');
    }
  });

  it('avviser en fasit der hashen ikke stemmer, med meldingen fra kontrollen', async () => {
    const m = await lagFasitMappe();
    rydd = m.rydd;
    await writeFile(path.join(m.rot, 'testdata', 'FIKTIV-eksempel.docx'), new Uint8Array([0x50, 0x4b, 1, 2, 3]));
    const { fasiter, feil } = await last(m);
    expect(fasiter).toEqual([]);
    expect(feil.join('\n')).toMatch(/filen er endret|kunne ikke leses/i);
  });

  it('feiler ikke når mappen ikke finnes, men melder det', async () => {
    const m = await lagFasitMappe();
    rydd = m.rydd;
    await mkdir(path.join(m.rot, 'tom'), { recursive: true });
    const r = await lastFasiter({ rot: m.rot, evalDir: path.join(m.rot, 'finnes-ikke'), extractor: createTextExtractor() });
    expect(r.fasiter).toEqual([]);
    expect(r.feil.join('\n')).toContain('finnes-ikke');
  });
});

describe('lastFasiter: hashkontrollen av et lesbart dokument', () => {
  it('avviser et dokument som er byttet ut med en annen lesbar fil, med meldingen om filhashen', async () => {
    const m = await lagFasitMappe();
    rydd = m.rydd;
    await writeFile(path.join(m.rot, 'testdata', 'FIKTIV-eksempel.docx'), lagDocx(['FIKTIV endret dokument']));
    const { fasiter, feil } = await last(m);
    expect(fasiter).toEqual([]);
    // The anchors may be reported too; the changed file must be named.
    expect(feil).toContainEqual(expect.stringMatching(/FIKTIV-eksempel\.fasit\.json: filen er endret.*filhash/));
  });

  it('skiller et endret tekstuttrekk fra en endret fil', async () => {
    const m = await lagFasitMappe({ fasit: (f) => (f.dokument.teksthash = HASH_B) });
    rydd = m.rydd;
    const { fasiter, feil } = await last(m);
    expect(fasiter).toEqual([]);
    expect(feil).toEqual([expect.stringMatching(/tekstuttrekket er endret.*teksthash/)]);
  });
});
