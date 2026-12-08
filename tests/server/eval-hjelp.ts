/**
 * Constructed data for the eval tests (Story 4.4). Nothing here is a test
 * document or a real fasit; the values are fictional and made up per test.
 */
import type { Aktivitetsforslag, Forslagsfelt } from '../../shared/api';
import type { Fasit, FasitAktivitet, FasitDato, FasitFelt } from '../../scripts/eval/fasit';

export const felt = (verdi: string, status: Forslagsfelt['status'] = 'ok'): Forslagsfelt => ({ verdi, status });

export const fasitFelt = (verdi: string, status: FasitFelt['status'] = 'ok', akseptert: string[] = []): FasitFelt => ({
  verdi,
  status,
  akseptert,
});

export const fasitDato = (
  verdi: string,
  status: FasitDato['status'] = 'ok',
  datotype: FasitDato['datotype'] = 'fullstendig',
  akseptert: string[] = [],
): FasitDato => ({ verdi, status, datotype, akseptert });

/** A fasit activity; `over` replaces whole fields. */
export function fasitAktivitet(over: Partial<FasitAktivitet> = {}): FasitAktivitet {
  return {
    id: 'A1',
    tittel: fasitFelt('Skyteøvelse'),
    ansvarsomrade: fasitFelt('2. tropp'),
    startdato: fasitDato('2026-04-14'),
    sluttdato: fasitDato('2026-04-16'),
    kategori: fasitFelt('Ø'),
    frist: false,
    kildeankre: ['Skyteøvelse på Rena 14.04.2026'],
    ...over,
  };
}

export const HASH_A = 'a'.repeat(64);
export const HASH_B = 'b'.repeat(64);

export function lagFasit(aktiviteter: FasitAktivitet[] = [fasitAktivitet()], over: Partial<Fasit> = {}): Fasit {
  return {
    formatversjon: 1,
    dokument: { fil: 'testdata/FIKTIV-eksempel.docx', filhash: HASH_A, teksthash: HASH_B, beskrivelse: 'Eksempel' },
    laget_av: 'Fiktiv Tester',
    dato: '2026-12-06',
    aktiviteter,
    ...over,
  };
}

/** A processed suggestion that matches the default fasit activity in every field. */
export function forslag(over: Partial<Aktivitetsforslag> & { id: number }): Aktivitetsforslag {
  return {
    tittel: felt('Skyteøvelse'),
    ansvarsomrade: felt('2. tropp'),
    startdato: felt('2026-04-14'),
    sluttdato: felt('2026-04-16'),
    kategori: felt('Ø'),
    merknader: felt(''),
    kildeutdrag: [{ tekst: 'Skyteøvelse på Rena 14.04.2026', status: 'verifisert' }],
    ...over,
  };
}

/** A temporary project root with one document and a matching, valid fasit. */
export async function lagFasitMappe(over: { fasit?: (f: Fasit) => void } = {}) {
  const { mkdir, mkdtemp, rm, writeFile } = await import('node:fs/promises');
  const os = await import('node:os');
  const path = await import('node:path');
  const { createTextExtractor } = await import('../../server/adapters/tekstuttrekk/index');
  const { lagDocx } = await import('./kontrolldokumenter');
  const { rensTekst } = await import('../../shared/tekst');
  const { sha256, teksthash } = await import('../../scripts/eval/fasit');

  const rot = await mkdtemp(path.join(os.tmpdir(), 'eval-rot-'));
  const evalDir = path.join(rot, 'testdata', 'eval');
  const rapportDir = path.join(rot, 'eval-rapporter');
  await mkdir(evalDir, { recursive: true });
  await mkdir(rapportDir, { recursive: true });

  const bytes = lagDocx();
  await writeFile(path.join(rot, 'testdata', 'FIKTIV-eksempel.docx'), bytes);
  const tekst = rensTekst(await createTextExtractor().trekkUt(bytes, 'docx'));
  const fasit = lagFasit([fasitAktivitet({ kildeankre: ['Skyteøvelse på Rena 14.04.2026–16.04.2026'] })]);
  fasit.dokument.filhash = sha256(bytes);
  fasit.dokument.teksthash = teksthash(tekst);
  over.fasit?.(fasit);
  const fasitSti = path.join(evalDir, 'FIKTIV-eksempel.fasit.json');
  await writeFile(fasitSti, JSON.stringify(fasit, null, 2));
  await writeFile(path.join(evalDir, '.gitkeep'), '');

  return { rot, evalDir, rapportDir, fasitSti, bytes, tekst, rydd: () => rm(rot, { recursive: true, force: true }) };
}
