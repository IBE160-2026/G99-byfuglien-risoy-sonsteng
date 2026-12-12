import * as realFs from 'node:fs/promises';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import type { Server } from 'node:http';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  Aktivitet,
  AktiviteterSvar,
  CommitFeilDetaljer,
  CommitResponse,
  FeilSvar,
  type AktivitetInput,
} from '../../shared/api';
import { MAX_JSON_BYTES } from '../../shared/grenser';
import { createJsonPlanStore, type Filsystem } from '../../server/adapters/json-store';
import { StoreCorruptError, type PlanStore } from '../../server/core/plan-store';
import { createApp } from '../../server/http/app';
import { closeServer, postBytes, rawRequest, startTestServer } from './helpers';

const gyldig: AktivitetInput = {
  tittel: 'Skyteøvelse',
  ansvarsomrade: 'Troppssjef',
  startdato: '2026-03-24',
  sluttdato: '2026-03-26',
  kategori: 'Ø',
  merknader: '',
};

const SJU_FELT = ['ansvarsomrade', 'id', 'kategori', 'merknader', 'sluttdato', 'startdato', 'tittel'];
const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

const FEIL_FORM = 'Forespørselen hadde feil form. Ingen aktiviteter ble lagret i dette forsøket. Prøv igjen.';

function feltMaaRettes(n: number, m: number): string {
  return `Ingen aktiviteter ble lagret i dette forsøket. Aktiviteter med felt som må rettes: ${n} av ${m}. Rett feltene og prøv igjen.`;
}

const UKJENT = { status: 'ugyldig', arsak: 'ukjent felt som ikke kan lagres' } as const;
const MANGLER = { status: 'manglende', arsak: 'feltet mangler i forespørselen' } as const;
const IKKE_TEKST = { status: 'ugyldig', arsak: 'feltet må være tekst' } as const;

function medTittel(tittel: string): AktivitetInput {
  return { ...gyldig, tittel };
}

const ekteFs: Filsystem = {
  readFile: (f, e) => realFs.readFile(f, e),
  writeFile: (f, d, o) => realFs.writeFile(f, d, o),
  rename: (a, b) => realFs.rename(a, b),
  mkdir: (m, o) => realFs.mkdir(m, o),
  rm: (f, o) => realFs.rm(f, o),
};

interface Oppsett {
  fs?: Filsystem;
  /** Wraps the real store, so a test can count, delay or break calls. */
  omslutt?: (store: PlanStore) => PlanStore;
}

/** Counts the calls to the port. */
function tell(kall: { list: number; endre: number }): (store: PlanStore) => PlanStore {
  return (store) => ({
    list: () => {
      kall.list++;
      return store.list();
    },
    endre: (endre) => {
      kall.endre++;
      return store.endre(endre);
    },
  });
}

/** A promise that the test resolves itself, to hold back or to await a file system call. */
function signal(): { gitt: Promise<void>; gi: () => void } {
  let gi!: () => void;
  const gitt = new Promise<void>((resolve) => {
    gi = resolve;
  });
  return { gitt, gi };
}

function vent(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function filfeil(code: string): Error {
  return Object.assign(new Error(code), { code });
}

describe('POST /api/review/commit (FR-25, FR-26, NFR-1)', () => {
  let mappe: string;
  let fil: string;
  let server: Server | undefined;
  let port: number;

  async function start({ fs, omslutt = (store) => store }: Oppsett = {}): Promise<void> {
    if (server) await closeServer(server);
    const planStore = omslutt(createJsonPlanStore({ filsti: fil, fs, renameVentetiderMs: [1] }));
    ({ server, port } = await startTestServer(createApp({ demoMode: false, planStore })));
  }

  function send(body: unknown) {
    return rawRequest(port, { method: 'POST', path: '/api/review/commit', body: JSON.stringify(body) });
  }

  function fullfor(...aktiviteter: unknown[]) {
    return send({ aktiviteter });
  }

  function post(body: AktivitetInput) {
    return rawRequest(port, { method: 'POST', path: '/api/activities', body: JSON.stringify(body) });
  }

  async function hentPlan(): Promise<Aktivitet[]> {
    const res = await rawRequest(port, { path: '/api/activities' });
    expect(res.status).toBe(200);
    return AktiviteterSvar.parse(JSON.parse(res.body)).aktiviteter;
  }

  /** Stores activities one at a time, as the plan before the completion. */
  async function opprett(...titler: string[]): Promise<void> {
    for (const tittel of titler) expect((await post(medTittel(tittel))).status).toBe(201);
  }

  beforeEach(async () => {
    mappe = mkdtempSync(path.join(tmpdir(), 'sambandet-review-'));
    fil = path.join(mappe, 'data', 'plan.json');
    await start();
  });

  afterEach(async () => {
    if (server) await closeServer(server);
    server = undefined;
    rmSync(mappe, { recursive: true, force: true });
    vi.restoreAllMocks();
  });

  describe('gyldig fullføring', () => {
    it('legger alle til i én operasjon og én skriving, og de finnes etter omstart', async () => {
      await opprett('Fra før 1', 'Fra før 2');
      const foer = await hentPlan();

      const kall = { list: 0, endre: 0 };
      const writeFile = vi.fn(ekteFs.writeFile);
      const rename = vi.fn(ekteFs.rename);
      await start({ fs: { ...ekteFs, writeFile, rename }, omslutt: tell(kall) });

      const sendt = [medTittel('Ny 1'), { ...medTittel('Ny 2'), kategori: 'U' }, medTittel('Ny 3')];
      const res = await fullfor(...sendt);

      expect(res.status).toBe(200);
      const { aktiviteter: nye } = CommitResponse.parse(JSON.parse(res.body));
      const raa = (JSON.parse(res.body) as { aktiviteter: object[] }).aktiviteter;
      for (const a of raa) expect(Object.keys(a).sort()).toEqual(SJU_FELT);
      expect(nye.map(({ id: _id, ...felter }) => felter)).toEqual(sendt);
      for (const a of nye) expect(a.id).toMatch(UUID_V4);
      expect(new Set([...foer, ...nye].map((a) => a.id)).size).toBe(5);

      expect(kall).toEqual({ list: 0, endre: 1 });
      expect(writeFile).toHaveBeenCalledTimes(1);
      expect(rename).toHaveBeenCalledTimes(1);
      expect(JSON.parse(readFileSync(fil, 'utf8'))).toEqual({ schemaVersion: 1, aktiviteter: [...foer, ...nye] });

      await start(); // restart with the same DATA_FILE
      expect(await hentPlan()).toEqual([...foer, ...nye]);
    });

    it('lagrer merknader normalisert med rensTekst og uforkortet; tom merknad blir tom streng', async () => {
      const lang = `${'a'.repeat(4998)}\r\nb`; // 5 000 characters after rensTekst
      const res = await fullfor(
        { ...gyldig, merknader: 'Linje 1\r\n\r\nLinje 3\rLinje 4' },
        { ...gyldig, merknader: 'Bla\u030Atur' },
        { ...gyldig, merknader: lang },
        { ...gyldig, merknader: '' },
      );

      expect(res.status).toBe(200);
      const forventet = ['Linje 1\n\nLinje 3\nLinje 4', 'Blåtur', `${'a'.repeat(4998)}\nb`, ''];
      expect(CommitResponse.parse(JSON.parse(res.body)).aktiviteter.map((a) => a.merknader)).toEqual(forventet);
      expect((await hentPlan()).map((a) => a.merknader)).toEqual(forventet);
    });
  });

  it('flere fullføringer og enkeltopprettinger under en pågående skriving mister ingen aktiviteter (AC3)', async () => {
    await opprett('Fra før');
    const foer = await hentPlan();

    const ANTALL_KALL = 5;
    let kallTilEndre = 0;
    const alleFremme = signal();
    let alleFremmeUnderSkrivingen: boolean | undefined;
    // The first write is held back until every call has reached endre(). The time
    // limit only keeps the test from hanging if they never get there.
    const writeFile: Filsystem['writeFile'] = async (f, d, o) => {
      if (alleFremmeUnderSkrivingen === undefined) {
        alleFremmeUnderSkrivingen = false;
        await Promise.race([alleFremme.gitt, vent(2000)]);
        alleFremmeUnderSkrivingen = kallTilEndre === ANTALL_KALL;
      }
      return ekteFs.writeFile(f, d, o);
    };
    await start({
      fs: { ...ekteFs, writeFile },
      omslutt: (store) => ({
        list: () => store.list(),
        endre: (endre) => {
          const resultat = store.endre(endre);
          if (++kallTilEndre === ANTALL_KALL) alleFremme.gi();
          return resultat;
        },
      }),
    });

    const svar = await Promise.all([
      fullfor(medTittel('A1'), medTittel('A2')),
      post(medTittel('Enkel 1')),
      fullfor(medTittel('B1'), medTittel('B2')),
      post(medTittel('Enkel 2')),
      fullfor(medTittel('C1'), medTittel('C2')),
    ]);

    expect(svar.map((r) => r.status)).toEqual([200, 201, 200, 201, 200]);
    const etter = await hentPlan();
    expect(etter.map((a) => a.tittel).sort()).toEqual(
      ['Fra før', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'Enkel 1', 'Enkel 2'].sort(),
    );
    // The activities of one completion stand together, in the order they were sent.
    const titler = etter.map((a) => a.tittel);
    for (const forste of ['A', 'B', 'C']) {
      const i = titler.indexOf(`${forste}1`);
      expect(titler.slice(i, i + 2)).toEqual([`${forste}1`, `${forste}2`]);
    }
    expect(etter[0]).toEqual(foer[0]);
    expect(new Set(etter.map((a) => a.id)).size).toBe(9);
    expect(alleFremmeUnderSkrivingen).toBe(true);
  });

  describe('feil under fullføringen (AC4)', () => {
    const tre = [medTittel('Ny 1'), medTittel('Ny 2'), medTittel('Ny 3')];

    function stillLogg(): void {
      vi.spyOn(console, 'error').mockImplementation(() => undefined);
    }

    async function forventFeil(status: number, code: string, body = JSON.stringify({ aktiviteter: tre })) {
      const res = await rawRequest(port, { method: 'POST', path: '/api/review/commit', body });
      expect(res.status).toBe(status);
      const feil = FeilSvar.parse(JSON.parse(res.body));
      expect(feil.code).toBe(code);
      return feil;
    }

    describe('uleselig kropp', () => {
      let foer: Buffer;

      beforeEach(async () => {
        await opprett('Fra før');
        foer = readFileSync(fil);
      });

      // express.json() only accepts objects and arrays at the top level.
      it.each([
        ['ugyldig JSON', '{"aktiviteter":['],
        ['null', 'null'],
        ['en streng', '"tekst"'],
        ['et tall', '42'],
      ])('%s gir 400 og uendret planfil', async (_navn, body) => {
        const feil = await forventFeil(400, 'VALIDATION_FAILED', body);
        expect(feil.details).toBeUndefined();
        expect(readFileSync(fil)).toEqual(foer);
      });

      it('kropp over 1 MB gir 413 og uendret planfil', async () => {
        const body = JSON.stringify({ aktiviteter: [{ ...gyldig, merknader: 'a'.repeat(MAX_JSON_BYTES) }] });
        const feil = await forventFeil(413, 'VALIDATION_FAILED', body);
        expect(feil.details).toBeUndefined();
        expect(readFileSync(fil)).toEqual(foer);
      });
    });

    it.each<[string, Partial<Filsystem>]>([
      [
        'writeFile feiler etter halve innholdet',
        {
          writeFile: async (f, d, o) => {
            await ekteFs.writeFile(f, d.slice(0, Math.floor(d.length / 2)), o);
            throw filfeil('ENOSPC');
          },
        },
      ],
      ['rename feiler', { rename: () => Promise.reject(filfeil('EACCES')) }],
    ])('%s: STORE_WRITE_FAILED, byte for byte uendret og ingen midlertidig fil', async (_navn, feilende) => {
      await opprett('Fra før 1', 'Fra før 2');
      const foer = readFileSync(fil);
      await start({ fs: { ...ekteFs, ...feilende } });
      stillLogg();

      await forventFeil(500, 'STORE_WRITE_FAILED');
      expect(readFileSync(fil)).toEqual(foer);
      expect(readdirSync(path.dirname(fil))).toEqual(['plan.json']);
    });

    it.each([
      ['ikke parsbar', 'ikke json'],
      ['ukjent schemaVersion', JSON.stringify({ schemaVersion: 99, aktiviteter: [] })],
    ])('korrupt planfil (%s): STORE_CORRUPT og uendret fil', async (_navn, innhold) => {
      mkdirSync(path.dirname(fil), { recursive: true });
      writeFileSync(fil, innhold);
      stillLogg();

      await forventFeil(500, 'STORE_CORRUPT');
      expect(readFileSync(fil, 'utf8')).toBe(innhold);
      expect(readdirSync(path.dirname(fil))).toEqual(['plan.json']);
    });

    it('feil etter vellykket rename: INTERNAL_ERROR, og aktivitetene står i planen', async () => {
      await start({
        omslutt: (store) => ({
          list: () => store.list(),
          endre: async (endre) => {
            await store.endre(endre);
            throw new Error('feil etter lagring');
          },
        }),
      });
      stillLogg();

      await forventFeil(500, 'INTERNAL_ERROR');
      expect((await hentPlan()).map((a) => a.tittel)).toEqual(['Ny 1', 'Ny 2', 'Ny 3']);
    });

    it('leser ikke planen etter lagring, så en lesefeil der gir fortsatt suksess', async () => {
      let lagret = false;
      const list = vi.fn();
      await start({
        omslutt: (store) => ({
          list: () => {
            list();
            return lagret ? Promise.reject(new StoreCorruptError(fil)) : store.list();
          },
          endre: async (endre) => {
            const resultat = await store.endre(endre);
            lagret = true;
            return resultat;
          },
        }),
      });
      stillLogg();

      const res = await fullfor(...tre);
      expect(res.status).toBe(200);
      expect(CommitResponse.parse(JSON.parse(res.body)).aktiviteter.map((a) => a.tittel)).toEqual(['Ny 1', 'Ny 2', 'Ny 3']);
      expect(list).not.toHaveBeenCalled();
    });

    it.each([
      ['lykkes', true, 200, ['Fra før', 'Ny 1', 'Ny 2', 'Ny 3']],
      ['avvises', false, 500, ['Fra før']],
    ])('svarer ikke før en pågående skriving som %s er ferdig', async (_navn, lykkes, status, titler) => {
      await opprett('Fra før');
      const renameNaadd = signal();
      const slipp = signal();
      await start({
        fs: {
          ...ekteFs,
          rename: async (fra, til) => {
            renameNaadd.gi();
            await slipp.gitt;
            if (!lykkes) throw filfeil('EACCES');
            return ekteFs.rename(fra, til);
          },
        },
      });
      stillLogg();

      let besvart = false;
      const svar = fullfor(...tre).then((res) => {
        besvart = true;
        return res;
      });
      try {
        await renameNaadd.gitt;
        // A round trip on another connection and a short wait, so an early answer would have arrived.
        expect((await rawRequest(port, { path: '/api/status' })).status).toBe(200);
        await vent(50);
        expect(besvart).toBe(false);
      } finally {
        slipp.gi();
      }

      const res = await svar;
      expect(res.status).toBe(status);
      if (!lykkes) expect(FeilSvar.parse(JSON.parse(res.body)).code).toBe('STORE_WRITE_FAILED');
      expect((await hentPlan()).map((a) => a.tittel)).toEqual(titler);
    });
  });

  // AD-1, presisering 2026-12-02: originCheck on the api router covers this route.
  describe('Origin (AD-1)', () => {
    function fraOpphav(origin: string, contentType = 'application/json') {
      const body = new TextEncoder().encode(JSON.stringify({ aktiviteter: [gyldig] }));
      return postBytes(port, '/api/review/commit', body, { headers: { 'Content-Type': contentType, Origin: origin } });
    }

    it.each([
      ['fremmed Origin', 'https://evil.example', 'application/json'],
      ['fremmed Origin som text/plain (uten preflight)', 'https://evil.example', 'text/plain'],
      ['Origin: null (sandkasse eller file://)', 'null', 'application/json'],
    ])('avviser en forespørsel med %s uten å lagre noe', async (_navn, origin, contentType) => {
      const kall = { list: 0, endre: 0 };
      await start({ omslutt: tell(kall) });

      const res = await fraOpphav(origin, contentType);
      expect(res.status, res.body).toBe(403);
      expect(FeilSvar.parse(JSON.parse(res.body)).code).toBe('VALIDATION_FAILED');
      expect(kall).toEqual({ list: 0, endre: 0 });
      expect(existsSync(fil)).toBe(false);
    });

    it('lagrer en forespørsel fra appens egen Origin', async () => {
      const res = await fraOpphav(`http://127.0.0.1:${port}`);
      expect(res.status, res.body).toBe(200);
      expect((await hentPlan()).map((a) => a.tittel)).toEqual([gyldig.tittel]);
    });
  });

  describe('tom liste (AC5)', () => {
    it('svarer med tom liste og oppretter ikke planfilen', async () => {
      const res = await fullfor();
      expect(res.status).toBe(200);
      expect(CommitResponse.parse(JSON.parse(res.body))).toEqual({ aktiviteter: [] });
      expect(existsSync(fil)).toBe(false);
    });

    it('skriver ikke en planfil som finnes fra før', async () => {
      await opprett('Fra før');
      const foer = readFileSync(fil);
      const writeFile = vi.fn(ekteFs.writeFile);
      const rename = vi.fn(ekteFs.rename);
      await start({ fs: { ...ekteFs, writeFile, rename } });

      const res = await fullfor();
      expect(res.status).toBe(200);
      expect(JSON.parse(res.body)).toEqual({ aktiviteter: [] });
      expect(writeFile).not.toHaveBeenCalled();
      expect(rename).not.toHaveBeenCalled();
      expect(readFileSync(fil)).toEqual(foer);
    });
  });

  describe('avvist kall gir 400 VALIDATION_FAILED og uendret planfil', () => {
    let foer: Buffer;

    beforeEach(async () => {
      await opprett('Fra før');
      foer = readFileSync(fil);
    });

    async function forventAvvist(body: unknown) {
      const res = await send(body);
      expect(res.status).toBe(400);
      const feil = FeilSvar.parse(JSON.parse(res.body));
      expect(feil.code).toBe('VALIDATION_FAILED');
      expect(readFileSync(fil)).toEqual(foer);
      return { message: feil.message, details: CommitFeilDetaljer.parse(feil.details) };
    }

    describe('verdifeil (AC2)', () => {
      it('peker på alle ugyldige aktiviteter med indeks og felt, og lagrer ingen', async () => {
        const feil = await forventAvvist({
          aktiviteter: [
            gyldig,
            { ...gyldig, sluttdato: '2026-03-23' },
            gyldig,
            { ...gyldig, merknader: 'a'.repeat(5001) },
          ],
        });
        expect(feil.details).toEqual({
          aktiviteter: [
            { indeks: 1, felt: { sluttdato: { status: 'ugyldig', arsak: 'Sluttdato kan ikke være før startdato.' } } },
            { indeks: 3, felt: { merknader: { status: 'ugyldig', arsak: expect.stringMatching(/^Merknaden er 1 tegn for lang/) } } },
          ],
        });
        expect(feil.message).toBe(feltMaaRettes(2, 4));
      });

      it('tar med alle feltene som må rettes i hver aktivitet', async () => {
        const feil = await forventAvvist({
          aktiviteter: [{ ...gyldig, tittel: ' \t', startdato: '2026-02-30', kategori: 'Øvelser' }],
        });
        expect(feil.details.aktiviteter.map((a) => a.indeks)).toEqual([0]);
        expect(Object.entries(feil.details.aktiviteter[0]!.felt).map(([navn, f]) => [navn, f.status])).toEqual([
          ['tittel', 'manglende'],
          ['startdato', 'ugyldig'],
          ['kategori', 'manglende'],
        ]);
        expect(feil.message).toBe(feltMaaRettes(1, 1));
      });
    });

    describe('strukturfeil (AC1)', () => {
      it.each(['kildeutdrag', 'feltstatus', 'id'])('ukjent felt %s avviser hele kallet', async (felt) => {
        const feil = await forventAvvist({ aktiviteter: [gyldig, { ...gyldig, [felt]: 'x' }, gyldig] });
        expect(feil.details).toEqual({ aktiviteter: [{ indeks: 1, felt: { [felt]: UKJENT } }] });
        expect(feil.message).toBe(feltMaaRettes(1, 3));
      });

      it('manglende felt og feil type pekes ut med indeks og felt, stigende', async () => {
        const { merknader: _m, kategori: _k, ...uten } = gyldig;
        const feil = await forventAvvist({ aktiviteter: [uten, gyldig, { ...gyldig, tittel: 42, merknader: null }] });
        expect(feil.details).toEqual({
          aktiviteter: [
            { indeks: 0, felt: { kategori: MANGLER, merknader: MANGLER } },
            { indeks: 2, felt: { tittel: IKKE_TEKST, merknader: IKKE_TEKST } },
          ],
        });
        expect(feil.message).toBe(feltMaaRettes(2, 3));
      });

      it.each([
        ['null', null],
        ['tekst', 'tekst'],
        ['et tall', 42],
        ['en liste', []],
      ])('element som er %s pekes ut med indeks', async (_navn, element) => {
        const feil = await forventAvvist({ aktiviteter: [gyldig, element] });
        expect(feil.details).toEqual({ aktiviteter: [{ indeks: 1, felt: {} }] });
      });

      it('strukturfeil meldes før verdifeil', async () => {
        const feil = await forventAvvist({
          aktiviteter: [{ ...gyldig, sluttdato: '2026-03-23' }, { ...gyldig, id: 'x' }],
        });
        expect(feil.details).toEqual({ aktiviteter: [{ indeks: 1, felt: { id: UKJENT } }] });
      });
    });

    describe('feil konvolutt (AC1)', () => {
      it.each([
        ['kroppen er en liste', [gyldig]],
        ['aktiviteter mangler', {}],
        ['aktiviteter er et objekt', { aktiviteter: gyldig }],
        ['aktiviteter er tekst', { aktiviteter: 'nei' }],
        ['aktiviteter er null', { aktiviteter: null }],
        ['ukjent felt på toppnivå', { aktiviteter: [gyldig], kildeutdrag: [] }],
      ])('%s', async (_navn, body) => {
        const feil = await forventAvvist(body);
        expect(feil.details).toEqual({ aktiviteter: [] });
        expect(feil.message).toBe(FEIL_FORM);
      });

      it('kropp som ikke sendes som JSON', async () => {
        const res = await rawRequest(port, {
          method: 'POST',
          path: '/api/review/commit',
          body: JSON.stringify({ aktiviteter: [gyldig] }),
          contentType: 'text/plain',
        });
        expect(res.status).toBe(400);
        const feil = FeilSvar.parse(JSON.parse(res.body));
        expect(feil).toEqual({ code: 'VALIDATION_FAILED', message: FEIL_FORM, details: { aktiviteter: [] } });
        expect(readFileSync(fil)).toEqual(foer);
      });
    });
  });
});
