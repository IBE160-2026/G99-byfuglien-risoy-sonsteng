/**
 * Reads the fasit files in testdata/eval/ and the documents they name, and
 * checks them before any call to the model (Story 4.4). Reads only; nothing
 * is ever written to testdata/.
 */
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { formatFraInnhold } from '../../server/core/analyse';
import type { TextExtractor } from '../../server/core/ports';
import { rensTekst, sammenligningsnokkel } from '../../shared/tekst';
import { kontrollerFasit, lesFasit, sha256, teksthash } from './fasit';
import type { LastetFasit } from './typer';

const ENDELSE = '.fasit.json';

export interface Dokumenthash {
  /** As `dokument.fil` in a fasit: a path from the project root. */
  fil: string;
  filhash: string;
  /** Missing when the document has no text that can be read. */
  teksthash?: string;
}

/** The two hashes of every document directly in testdata/, for whoever writes a fasit. */
export async function dokumenthasher(rot: string, extractor: TextExtractor): Promise<Dokumenthash[]> {
  const mappe = path.join(rot, 'testdata');
  const navn = (await readdir(mappe)).filter((n) => /\.(docx|pdf)$/i.test(n)).sort();
  const ut: Dokumenthash[] = [];
  for (const n of navn) {
    const bytes = await readFile(path.join(mappe, n));
    const hash: Dokumenthash = { fil: `testdata/${n}`, filhash: sha256(bytes) };
    const format = formatFraInnhold(bytes);
    try {
      const tekst = format === undefined ? '' : rensTekst(await extractor.trekkUt(bytes, format));
      if (sammenligningsnokkel(tekst) !== '') hash.teksthash = teksthash(tekst);
    } catch {
      // Unreadable: listed without a text hash.
    }
    ut.push(hash);
  }
  return ut;
}

/** A path from the project root that stays under testdata/ and uses forward slashes. */
function dokumentSti(rot: string, fil: string): string | undefined {
  if (!fil.startsWith('testdata/') || fil.includes('\\') || fil.includes('\0')) return undefined;
  if (fil.split('/').some((del) => del === '..' || del === '.' || del === '')) return undefined;
  const full = path.resolve(rot, fil);
  const grunn = path.resolve(rot, 'testdata') + path.sep;
  return full.startsWith(grunn) ? full : undefined;
}

export async function lastFasiter(valg: {
  rot: string;
  evalDir: string;
  extractor: TextExtractor;
}): Promise<{ fasiter: LastetFasit[]; feil: string[] }> {
  const { rot, evalDir, extractor } = valg;
  let navn: string[];
  try {
    navn = (await readdir(evalDir)).filter((n) => n.endsWith(ENDELSE)).sort();
  } catch {
    return { fasiter: [], feil: [`Mappen ${path.relative(rot, evalDir) || evalDir} finnes ikke eller kan ikke leses.`] };
  }

  const fasiter: LastetFasit[] = [];
  const feil: string[] = [];
  for (const filnavn of navn) {
    let fasitBytes: Uint8Array;
    try {
      fasitBytes = await readFile(path.join(evalDir, filnavn));
    } catch {
      feil.push(`${filnavn}: filen kunne ikke leses.`);
      continue;
    }
    let rå: unknown;
    try {
      rå = JSON.parse(new TextDecoder().decode(fasitBytes));
    } catch {
      feil.push(`${filnavn}: filen er ikke gyldig JSON.`);
      continue;
    }
    const lest = lesFasit(rå, filnavn);
    if ('feil' in lest) {
      feil.push(...lest.feil);
      continue;
    }
    const { fasit } = lest;

    const sti = dokumentSti(rot, fasit.dokument.fil);
    if (sti === undefined) {
      feil.push(`${filnavn}: dokument.fil «${fasit.dokument.fil}» må være en sti under testdata/ med skråstrek, for eksempel testdata/FIKTIV-navn.docx.`);
      continue;
    }
    let bytes: Uint8Array;
    try {
      bytes = await readFile(sti);
    } catch {
      feil.push(`${filnavn}: dokumentet ${fasit.dokument.fil} finnes ikke eller kan ikke leses.`);
      continue;
    }
    const format = formatFraInnhold(bytes);
    let tekst: string;
    try {
      if (format === undefined) throw new Error('format');
      tekst = rensTekst(await extractor.trekkUt(bytes, format));
    } catch {
      feil.push(`${filnavn}: dokumentet ${fasit.dokument.fil} kunne ikke leses som docx eller PDF med tekst. Er filen endret?`);
      continue;
    }

    const kontroll = kontrollerFasit(fasit, { filnavn, filbytes: bytes, tekst });
    if (kontroll.length > 0) {
      feil.push(...kontroll);
      continue;
    }
    fasiter.push({ filnavn, fasit, fasitSha256: sha256(fasitBytes), bytes, tekst });
  }
  return { fasiter, feil };
}
