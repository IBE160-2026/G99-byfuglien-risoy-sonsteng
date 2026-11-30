import { randomUUID } from 'node:crypto';
import * as realFs from 'node:fs/promises';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { Aktivitet } from '../../shared/api';
import { createJsonPlanStore, SCHEMA_VERSION, type Filsystem } from '../../server/adapters/json-store';
import { StoreCorruptError, StoreWriteError } from '../../server/core/plan-store';

function aktivitet(tittel = 'Skyteøvelse'): Aktivitet {
  return {
    id: randomUUID(),
    tittel,
    ansvarsomrade: 'Troppssjef',
    startdato: '2026-03-24',
    sluttdato: '2026-03-24',
    kategori: 'Ø',
    merknader: '',
  };
}

function leggTil(a: Aktivitet) {
  return (liste: readonly Aktivitet[]) => ({ aktiviteter: [...liste, a], resultat: a });
}

function fsMedFeil(feil: Partial<Filsystem>): Filsystem {
  return {
    readFile: (f, e) => realFs.readFile(f, e),
    writeFile: (f, d, o) => realFs.writeFile(f, d, o),
    rename: (a, b) => realFs.rename(a, b),
    mkdir: (m, o) => realFs.mkdir(m, o),
    rm: (f, o) => realFs.rm(f, o),
    ...feil,
  };
}

function errnoFeil(code: string): NodeJS.ErrnoException {
  return Object.assign(new Error(code), { code });
}

describe('PlanStore som JSON-fil (AD-3)', () => {
  let mappe: string;
  let fil: string;

  beforeEach(() => {
    mappe = mkdtempSync(path.join(tmpdir(), 'sambandet-store-'));
    fil = path.join(mappe, 'data', 'plan.json');
  });

  afterEach(() => {
    rmSync(mappe, { recursive: true, force: true });
  });

  it('gir tom plan når filen mangler, og oppretter mappen ved første lagring', async () => {
    const store = createJsonPlanStore({ filsti: fil });
    expect(await store.list()).toEqual([]);
    expect(existsSync(path.dirname(fil))).toBe(false);

    const a = aktivitet();
    await store.endre(leggTil(a));
    expect(JSON.parse(readFileSync(fil, 'utf8'))).toEqual({ schemaVersion: SCHEMA_VERSION, aktiviteter: [a] });
  });

  it('gir tom plan når filen er tom', async () => {
    await realFs.mkdir(path.dirname(fil), { recursive: true });
    writeFileSync(fil, '');
    expect(await createJsonPlanStore({ filsti: fil }).list()).toEqual([]);
  });

  it('lagrer varig: en ny store på samme fil ser aktiviteten', async () => {
    const a = aktivitet('Førstehjelpskurs');
    await createJsonPlanStore({ filsti: fil }).endre(leggTil(a));
    expect(await createJsonPlanStore({ filsti: fil }).list()).toEqual([a]);
  });

  it('lagrer bare tegnene i UTF-8, uten escaping av æøå', async () => {
    await createJsonPlanStore({ filsti: fil }).endre(leggTil(aktivitet('Øvelse på Ørland')));
    const innhold = readFileSync(fil, 'utf8');
    expect(innhold).toContain('"kategori": "Ø"');
    expect(innhold).toContain('Øvelse på Ørland');
  });

  describe.each([
    ['ikke parsbar JSON', '{ "schemaVersion": 1, '],
    ['ukjent schemaVersion', JSON.stringify({ schemaVersion: 2, aktiviteter: [] })],
    ['manglende schemaVersion', JSON.stringify({ aktiviteter: [] })],
    ['feil struktur (liste)', JSON.stringify([])],
    ['aktivitet med feil type', JSON.stringify({ schemaVersion: 1, aktiviteter: [{ id: 1 }] })],
    ['aktivitet med ukjent felt', JSON.stringify({ schemaVersion: 1, aktiviteter: [{ ...aktivitet(), kildeutdrag: [] }] })],
  ])('korrupt fil: %s', (_navn, innhold) => {
    beforeEach(async () => {
      await realFs.mkdir(path.dirname(fil), { recursive: true });
      writeFileSync(fil, innhold);
    });

    it('list() gir StoreCorruptError med filstien', async () => {
      const err = await createJsonPlanStore({ filsti: fil }).list().catch((e: unknown) => e);
      expect(err).toBeInstanceOf(StoreCorruptError);
      expect((err as StoreCorruptError).filsti).toBe(fil);
    });

    it('endre() gir StoreCorruptError og lar filen være uendret', async () => {
      const store = createJsonPlanStore({ filsti: fil });
      await expect(store.endre(leggTil(aktivitet()))).rejects.toBeInstanceOf(StoreCorruptError);
      expect(readFileSync(fil, 'utf8')).toBe(innhold);
      expect(readdirSync(path.dirname(fil))).toEqual(['plan.json']);
    });
  });

  it('gir StoreCorruptError når filen ikke kan leses (for eksempel EACCES)', async () => {
    const store = createJsonPlanStore({
      filsti: fil,
      fs: fsMedFeil({ readFile: () => Promise.reject(errnoFeil('EACCES')) }),
    });
    await expect(store.list()).rejects.toBeInstanceOf(StoreCorruptError);
  });

  describe('simulert skrivefeil (NFR-1)', () => {
    let a: Aktivitet;
    let foer: Buffer;

    beforeEach(async () => {
      a = aktivitet('Eksisterende');
      await createJsonPlanStore({ filsti: fil }).endre(leggTil(a));
      foer = readFileSync(fil);
    });

    it.each([
      ['writeFile feiler', { writeFile: () => Promise.reject(errnoFeil('ENOSPC')) }],
      ['rename feiler', { rename: () => Promise.reject(errnoFeil('EACCES')) }],
      ['rename gir EPERM hver gang', { rename: () => Promise.reject(errnoFeil('EPERM')) }],
      ['mkdir feiler', { mkdir: () => Promise.reject(errnoFeil('EACCES')) }],
    ] satisfies [string, Partial<Filsystem>][])('%s: StoreWriteError og byte for byte uendret fil', async (_navn, feil) => {
      const store = createJsonPlanStore({ filsti: fil, fs: fsMedFeil(feil), renameVentetiderMs: [1, 1] });
      await expect(store.endre(leggTil(aktivitet('Ny')))).rejects.toBeInstanceOf(StoreWriteError);
      expect(readFileSync(fil)).toEqual(foer);
      expect(await store.list()).toEqual([a]);
      // The temporary file is removed.
      expect(readdirSync(path.dirname(fil))).toEqual(['plan.json']);
    });

    it('lykkes når rename gir EPERM eller EBUSY noen få ganger først', async () => {
      const feil = ['EPERM', 'EBUSY', 'EPERM'];
      let forsok = 0;
      const store = createJsonPlanStore({
        filsti: fil,
        renameVentetiderMs: [1, 1, 1, 1],
        fs: fsMedFeil({
          rename: (fra, til) => {
            forsok++;
            const code = feil.shift();
            return code ? Promise.reject(errnoFeil(code)) : realFs.rename(fra, til);
          },
        }),
      });
      const ny = aktivitet('Ny');
      await store.endre(leggTil(ny));
      expect(forsok).toBe(4);
      expect(await createJsonPlanStore({ filsti: fil }).list()).toEqual([a, ny]);
    });

    it('fortsetter å virke etter en feilet skriving', async () => {
      let feilNeste = true;
      const store = createJsonPlanStore({
        filsti: fil,
        fs: fsMedFeil({
          writeFile: (f, d, o) => {
            if (feilNeste) {
              feilNeste = false;
              return Promise.reject(errnoFeil('EIO'));
            }
            return realFs.writeFile(f, d, o);
          },
        }),
      });
      await expect(store.endre(leggTil(aktivitet('Feiler')))).rejects.toBeInstanceOf(StoreWriteError);
      const ny = aktivitet('Lykkes');
      await store.endre(leggTil(ny));
      expect(await store.list()).toEqual([a, ny]);
    });
  });

  it('20 samtidige endringer gir 20 aktiviteter, ingen tapt', async () => {
    const store = createJsonPlanStore({ filsti: fil });
    const nye = Array.from({ length: 20 }, (_, i) => aktivitet(`Aktivitet ${i}`));
    await Promise.all(nye.map((a) => store.endre(leggTil(a))));
    const lagret = await createJsonPlanStore({ filsti: fil }).list();
    expect(lagret).toHaveLength(20);
    expect(new Set(lagret.map((a) => a.id)).size).toBe(20);
  });
});
