import * as realFs from 'node:fs/promises';
import { mkdtempSync, readFileSync, rmSync, writeFileSync, mkdirSync } from 'node:fs';
import type { Server } from 'node:http';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Aktivitet, AktiviteterSvar, FeilSvar, FeltfeilDetaljer, type AktivitetInput } from '../../shared/api';
import { MAX_JSON_BYTES } from '../../shared/grenser';
import { createJsonPlanStore, type Filsystem } from '../../server/adapters/json-store';
import { createApp } from '../../server/http/app';
import { closeServer, rawRequest, startTestServer } from './helpers';

const gyldig: AktivitetInput = {
  tittel: 'Skyteøvelse',
  ansvarsomrade: 'Troppssjef',
  startdato: '2026-03-24',
  sluttdato: '2026-03-26',
  kategori: 'Ø',
  merknader: '',
};

describe('GET og POST /api/activities (FR-1, FR-7)', () => {
  let mappe: string;
  let fil: string;
  let server: Server | undefined;
  let port: number;

  async function start(fs?: Filsystem): Promise<void> {
    if (server) await closeServer(server);
    const planStore = createJsonPlanStore({ filsti: fil, fs, renameVentetiderMs: [1] });
    ({ server, port } = await startTestServer(createApp({ demoMode: false, planStore })));
  }

  function hent() {
    return rawRequest(port, { path: '/api/activities' });
  }

  function post(body: unknown) {
    return rawRequest(port, { method: 'POST', path: '/api/activities', body: JSON.stringify(body) });
  }

  beforeEach(async () => {
    mappe = mkdtempSync(path.join(tmpdir(), 'sambandet-api-'));
    fil = path.join(mappe, 'data', 'plan.json');
    await start();
  });

  afterEach(async () => {
    if (server) await closeServer(server);
    server = undefined;
    rmSync(mappe, { recursive: true, force: true });
    vi.restoreAllMocks();
  });

  it('GET gir tom liste når planfilen mangler', async () => {
    const res = await hent();
    expect(res.status).toBe(200);
    expect(AktiviteterSvar.parse(JSON.parse(res.body))).toEqual({ aktiviteter: [] });
  });

  it('POST lagrer og svarer 201 med aktiviteten, som finnes etter omstart', async () => {
    const res = await post({ ...gyldig, merknader: 'Linje 1\r\n\r\nLinje 3' });
    expect(res.status).toBe(201);
    const lagret = Aktivitet.parse(JSON.parse(res.body));
    expect(Object.keys(lagret).sort()).toEqual(
      ['ansvarsomrade', 'id', 'kategori', 'merknader', 'sluttdato', 'startdato', 'tittel'].sort(),
    );
    expect(lagret.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    expect(lagret.merknader).toBe('Linje 1\n\nLinje 3');

    const fil1 = JSON.parse(readFileSync(fil, 'utf8'));
    expect(fil1).toEqual({ schemaVersion: 1, aktiviteter: [lagret] });

    await start(); // restart with the same DATA_FILE
    expect(JSON.parse((await hent()).body)).toEqual({ aktiviteter: [lagret] });
  });

  it('lagrer merknader på nøyaktig 5 000 tegn uten forkorting, og tom merknad som tom streng', async () => {
    const lang = `${'a'.repeat(4998)}\r\nb`;
    const res = await post({ ...gyldig, merknader: lang });
    expect(res.status).toBe(201);
    expect(Aktivitet.parse(JSON.parse(res.body)).merknader).toBe(`${'a'.repeat(4998)}\nb`);
    const tom = Aktivitet.parse(JSON.parse((await post(gyldig)).body));
    expect(tom.merknader).toBe('');
  });

  it('lagrer en merknad i NFD som NFC', async () => {
    const res = await post({ ...gyldig, merknader: 'Bla\u030Atur' });
    expect(res.status).toBe(201);
    expect(Aktivitet.parse(JSON.parse(res.body)).merknader).toBe('Blåtur');
    expect(JSON.parse(readFileSync(fil, 'utf8')).aktiviteter[0].merknader).toBe('Blåtur');
  });

  it('godtar éndagsaktivitet og aktivitet over årsskiftet', async () => {
    expect((await post({ ...gyldig, sluttdato: gyldig.startdato })).status).toBe(201);
    expect((await post({ ...gyldig, startdato: '2026-12-30', sluttdato: '2027-01-02' })).status).toBe(201);
  });

  describe('ugyldig input gir 400 VALIDATION_FAILED og uendret planfil', () => {
    let foer: string;

    beforeEach(async () => {
      expect((await post(gyldig)).status).toBe(201);
      foer = readFileSync(fil, 'utf8');
    });

    async function forventAvvist(body: unknown, felt: Record<string, 'manglende' | 'ugyldig'>) {
      const res = await rawRequest(port, {
        method: 'POST',
        path: '/api/activities',
        body: typeof body === 'string' ? body : JSON.stringify(body),
      });
      expect(res.status).toBe(400);
      const feil = FeilSvar.parse(JSON.parse(res.body));
      expect(feil.code).toBe('VALIDATION_FAILED');
      expect(feil.message).toMatch(/ikke lagret/);
      const details = FeltfeilDetaljer.parse(feil.details);
      expect(Object.fromEntries(Object.entries(details.felt).map(([k, v]) => [k, v.status]))).toEqual(felt);
      for (const f of Object.values(details.felt)) expect(f.arsak).not.toBe('');
      expect(readFileSync(fil, 'utf8')).toBe(foer);
      return feil;
    }

    it('manglende og ugyldige felt fra valider()', async () => {
      const feil = await forventAvvist(
        { ...gyldig, tittel: ' \t\n', startdato: '2026-02-30', kategori: 'Øvelser' },
        { tittel: 'manglende', startdato: 'ugyldig', kategori: 'manglende' },
      );
      expect(feil.message).toContain('tittel, startdato og kategori');
    });

    it('sluttdato før startdato', async () => {
      const feil = await forventAvvist({ ...gyldig, sluttdato: '2026-03-23' }, { sluttdato: 'ugyldig' });
      expect(FeltfeilDetaljer.parse(feil.details).felt.sluttdato?.arsak).toBe('Sluttdato kan ikke være før startdato.');
    });

    it('merknad på 5 001 tegn', async () => {
      await forventAvvist({ ...gyldig, merknader: 'a'.repeat(5001) }, { merknader: 'ugyldig' });
    });

    it.each(['id', 'kildeutdrag'])('ukjent felt %s', async (felt) => {
      const feil = await forventAvvist({ ...gyldig, [felt]: 'x' }, { [felt]: 'ugyldig' });
      expect(FeltfeilDetaljer.parse(feil.details).felt[felt]?.arsak).toBe('ukjent felt som ikke kan lagres');
    });

    it('ukjent felt som heter __proto__ pekes ut med navn', async () => {
      // Written as text: in an object literal __proto__ sets the prototype instead of adding a field.
      const res = await rawRequest(port, {
        method: 'POST',
        path: '/api/activities',
        body: JSON.stringify(gyldig).replace('{', '{"__proto__":"x",'),
      });
      expect(res.status).toBe(400);
      const feil = JSON.parse(res.body) as { message: string; details: { felt: object } };
      expect(Object.keys(feil.details.felt)).toEqual(['__proto__']);
      expect(feil.message).toContain('«__proto__»');
      expect(readFileSync(fil, 'utf8')).toBe(foer);
    });

    it('felt med feil type', async () => {
      const feil = await forventAvvist(
        { ...gyldig, tittel: 42, merknader: null },
        { tittel: 'ugyldig', merknader: 'ugyldig' },
      );
      for (const f of Object.values(FeltfeilDetaljer.parse(feil.details).felt)) {
        expect(f.arsak).toBe('feltet må være tekst');
      }
    });

    it('manglende felt', async () => {
      const { merknader: _m, kategori: _k, ...uten } = gyldig;
      const feil = await forventAvvist(uten, { merknader: 'manglende', kategori: 'manglende' });
      for (const f of Object.values(FeltfeilDetaljer.parse(feil.details).felt)) {
        expect(f.arsak).toBe('feltet mangler i forespørselen');
      }
    });

    it('kropp som er en liste', async () => {
      await forventAvvist([], {});
    });

    // express.json() only accepts objects and arrays at the top level.
    it.each([['null', 'null'], ['en streng', '"tekst"'], ['et tall', '42']])('kropp som er %s', async (_navn, body) => {
      const res = await rawRequest(port, { method: 'POST', path: '/api/activities', body });
      expect(res.status).toBe(400);
      expect(FeilSvar.parse(JSON.parse(res.body)).code).toBe('VALIDATION_FAILED');
      expect(readFileSync(fil, 'utf8')).toBe(foer);
    });

    it('ugyldig JSON', async () => {
      const res = await rawRequest(port, { method: 'POST', path: '/api/activities', body: '{"tittel":' });
      expect(res.status).toBe(400);
      expect(FeilSvar.parse(JSON.parse(res.body)).code).toBe('VALIDATION_FAILED');
      expect(readFileSync(fil, 'utf8')).toBe(foer);
    });

    it('kropp over 1 MB gir 413 med norsk melding uten stack trace', async () => {
      const res = await rawRequest(port, {
        method: 'POST',
        path: '/api/activities',
        body: JSON.stringify({ ...gyldig, merknader: 'a'.repeat(MAX_JSON_BYTES) }),
      });
      expect(res.status).toBe(413);
      const feil = FeilSvar.parse(JSON.parse(res.body));
      expect(feil.message).toMatch(/større enn 1 MB/);
      expect(res.body).not.toMatch(/\bat \S+:\d+|Error:/);
      expect(readFileSync(fil, 'utf8')).toBe(foer);
    });
  });

  describe.each([
    ['ikke parsbar', 'ikke json'],
    ['ukjent schemaVersion', JSON.stringify({ schemaVersion: 99, aktiviteter: [] })],
    ['feil struktur', JSON.stringify({ schemaVersion: 1, aktiviteter: 'nei' })],
  ])('korrupt planfil (%s)', (_navn, innhold) => {
    beforeEach(() => {
      mkdirSync(path.dirname(fil), { recursive: true });
      writeFileSync(fil, innhold);
    });

    it.each(['GET', 'POST'])('%s gir STORE_CORRUPT med filsti, og filen er uendret', async (metode) => {
      const res = metode === 'GET' ? await hent() : await post(gyldig);
      expect(res.status).toBe(500);
      const feil = FeilSvar.parse(JSON.parse(res.body));
      expect(feil.code).toBe('STORE_CORRUPT');
      expect(feil.message).toContain(fil);
      expect(feil.message).toMatch(/kunne ikke leses/);
      // The client shows this message alone, so it must say what to do (NFR-4).
      expect(feil.message).toMatch(/flytt den eller gi den nytt navn/);
      expect(feil.message).toMatch(/siden på nytt/);
      expect(readFileSync(fil, 'utf8')).toBe(innhold);
    });
  });

  describe('simulert skrivefeil (NFR-1)', () => {
    it('gir STORE_WRITE_FAILED, aldri 201, og samme liste som før', async () => {
      expect((await post(gyldig)).status).toBe(201);
      const foerBytes = readFileSync(fil);
      const foerListe = (await hent()).body;

      const feilendeFs: Filsystem = {
        readFile: (f, e) => realFs.readFile(f, e),
        writeFile: (f, d, o) => realFs.writeFile(f, d, o),
        rename: () => Promise.reject(Object.assign(new Error('EACCES'), { code: 'EACCES' })),
        mkdir: (m, o) => realFs.mkdir(m, o),
        rm: (f, o) => realFs.rm(f, o),
      };
      await start(feilendeFs);
      vi.spyOn(console, 'error').mockImplementation(() => undefined);

      const res = await post({ ...gyldig, tittel: 'HEMMELIG-TITTEL', merknader: 'HEMMELIG-MERKNAD' });
      expect(res.status).toBe(500);
      const feil = FeilSvar.parse(JSON.parse(res.body));
      expect(feil.code).toBe('STORE_WRITE_FAILED');
      expect(feil.message).toMatch(/Lagringen mislyktes/);
      expect(readFileSync(fil)).toEqual(foerBytes);
      expect((await hent()).body).toBe(foerListe);
    });
  });

  it('logger ved lagringsfeil verken merknader, andre feltverdier eller API-nøkkel', async () => {
    const nokkel = 'sk-ant-TEST-NOKKEL-123';
    vi.stubEnv('ANTHROPIC_API_KEY', nokkel);
    const logg: string[] = [];
    for (const metode of ['error', 'log', 'warn', 'info'] as const) {
      vi.spyOn(console, metode).mockImplementation((...args: unknown[]) => {
        logg.push(args.map(String).join(' '));
      });
    }
    await start({
      readFile: (f, e) => realFs.readFile(f, e),
      writeFile: () => Promise.reject(Object.assign(new Error('disk full HEMMELIG-MERKNAD'), { code: 'ENOSPC' })),
      rename: (a, b) => realFs.rename(a, b),
      mkdir: (m, o) => realFs.mkdir(m, o),
      rm: (f, o) => realFs.rm(f, o),
    });

    const res = await post({ ...gyldig, tittel: 'HEMMELIG-TITTEL', ansvarsomrade: 'HEMMELIG-ANSVAR', merknader: 'HEMMELIG-MERKNAD' });
    expect(res.status).toBe(500);
    expect(logg.length).toBeGreaterThan(0);
    const alt = logg.join('\n');
    expect(alt).not.toMatch(/HEMMELIG/);
    expect(alt).not.toContain(nokkel);
    expect(alt).toContain('StoreWriteError');
    vi.unstubAllEnvs();
  });

  it('20 samtidige POST gir 20 aktiviteter med unik id', async () => {
    const svar = await Promise.all(Array.from({ length: 20 }, (_, i) => post({ ...gyldig, tittel: `Aktivitet ${i}` })));
    expect(svar.map((r) => r.status)).toEqual(Array(20).fill(201));
    const { aktiviteter } = AktiviteterSvar.parse(JSON.parse((await hent()).body));
    expect(aktiviteter).toHaveLength(20);
    expect(new Set(aktiviteter.map((a) => a.id)).size).toBe(20);
    expect(new Set(aktiviteter.map((a) => a.tittel)).size).toBe(20);
    expect(JSON.parse(readFileSync(fil, 'utf8')).aktiviteter).toHaveLength(20);
  });
});

describe('DELETE /api/activities/:id (FR-5)', () => {
  const UKJENT_ID = '00000000-0000-4000-8000-000000000999';
  let mappe: string;
  let fil: string;
  let server: Server | undefined;
  let port: number;

  async function start(fs?: Filsystem): Promise<void> {
    if (server) await closeServer(server);
    const planStore = createJsonPlanStore({ filsti: fil, fs, renameVentetiderMs: [1] });
    ({ server, port } = await startTestServer(createApp({ demoMode: false, planStore })));
  }

  const hent = async () => AktiviteterSvar.parse(JSON.parse((await rawRequest(port, { path: '/api/activities' })).body)).aktiviteter;

  async function opprett(tittel: string): Promise<Aktivitet> {
    const res = await rawRequest(port, { method: 'POST', path: '/api/activities', body: JSON.stringify({ ...gyldig, tittel }) });
    expect(res.status).toBe(201);
    return Aktivitet.parse(JSON.parse(res.body));
  }

  const slett = (id: string) => rawRequest(port, { method: 'DELETE', path: `/api/activities/${id}` });

  beforeEach(async () => {
    mappe = mkdtempSync(path.join(tmpdir(), 'sambandet-api-'));
    fil = path.join(mappe, 'data', 'plan.json');
    await start();
  });

  afterEach(async () => {
    if (server) await closeServer(server);
    server = undefined;
    rmSync(mappe, { recursive: true, force: true });
    vi.restoreAllMocks();
  });

  it('svarer 204 uten kropp og fjerner bare den aktiviteten, også etter omstart', async () => {
    const forst = await opprett('Først');
    const midt = await opprett('Midt');
    const sist = await opprett('Sist');

    const res = await slett(midt.id);
    expect(res.status).toBe(204);
    expect(res.body).toBe('');
    expect(JSON.parse(readFileSync(fil, 'utf8'))).toEqual({ schemaVersion: 1, aktiviteter: [forst, sist] });

    await start(); // restart with the same DATA_FILE
    expect(await hent()).toEqual([forst, sist]);
  });

  it('ukjent id gir 404 NOT_FOUND, og planfilen er uendret', async () => {
    const { id } = await opprett('Alfa');
    await opprett('Bravo');
    expect((await slett(id)).status).toBe(204);
    const foer = readFileSync(fil);
    for (const ukjent of [UKJENT_ID, id]) {
      const res = await slett(ukjent);
      expect(res.status).toBe(404);
      const feil = FeilSvar.parse(JSON.parse(res.body));
      expect(feil.code).toBe('NOT_FOUND');
      expect(feil.message).toMatch(/finnes ikke lenger i planen/);
      // It is not about saving a form, and it makes no claim about earlier calls.
      expect(feil.message).not.toMatch(/lagring|skjema|ikke slettet/i);
    }
    expect(readFileSync(fil)).toEqual(foer);
  });

  it('ukjent id uten planfil gir 404', async () => {
    expect((await slett(UKJENT_ID)).status).toBe(404);
    expect(await hent()).toEqual([]);
  });

  it.each([
    ['ikke parsbar', 'ikke json'],
    ['ukjent schemaVersion', JSON.stringify({ schemaVersion: 99, aktiviteter: [] })],
  ])('korrupt planfil (%s) gir 500 STORE_CORRUPT, og filen er uendret', async (_navn, innhold) => {
    mkdirSync(path.dirname(fil), { recursive: true });
    writeFileSync(fil, innhold);
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const res = await slett(UKJENT_ID);
    expect(res.status).toBe(500);
    expect(FeilSvar.parse(JSON.parse(res.body)).code).toBe('STORE_CORRUPT');
    expect(readFileSync(fil, 'utf8')).toBe(innhold);
  });

  it('simulert skrivefeil gir 500 STORE_WRITE_FAILED og uendret fil (NFR-1)', async () => {
    const { id } = await opprett('Alfa');
    const foer = readFileSync(fil);
    await start({
      readFile: (f, e) => realFs.readFile(f, e),
      writeFile: (f, d, o) => realFs.writeFile(f, d, o),
      rename: () => Promise.reject(Object.assign(new Error('EACCES'), { code: 'EACCES' })),
      mkdir: (m, o) => realFs.mkdir(m, o),
      rm: (f, o) => realFs.rm(f, o),
    });
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const res = await slett(id);
    expect(res.status).toBe(500);
    expect(FeilSvar.parse(JSON.parse(res.body)).code).toBe('STORE_WRITE_FAILED');
    expect(readFileSync(fil)).toEqual(foer);
  });

  it('samtidige slettinger går gjennom køen: hver fjerner sin, og ingen kommer tilbake', async () => {
    const lagrede: Aktivitet[] = [];
    for (let i = 0; i < 8; i++) lagrede.push(await opprett(`Aktivitet ${i}`));
    const svar = await Promise.all(lagrede.slice(0, 6).map((a) => slett(a.id)));
    expect(svar.map((r) => r.status)).toEqual(Array(6).fill(204));
    expect(await hent()).toEqual(lagrede.slice(6));
  });

  // AD-1, presisering 2026-12-02: originCheck on the api router covers DELETE too (PR #10 is in main).
  describe('Origin (AD-1)', () => {
    it.each([
      ['fremmed Origin', 'https://evil.example'],
      ['Origin: null (sandkasse eller file://)', 'null'],
    ])('DELETE fra %s avvises uten å endre planen', async (_navn, origin) => {
      const { id } = await opprett('Alfa');
      const planfilFor = readFileSync(fil, 'utf8');
      const res = await rawRequest(port, { method: 'DELETE', path: `/api/activities/${id}`, origin });
      expect(res.status, res.body).toBe(403);
      expect(FeilSvar.parse(JSON.parse(res.body)).code).toBe('VALIDATION_FAILED');
      expect(readFileSync(fil, 'utf8')).toBe(planfilFor);
    });

    it('DELETE fra appens egen Origin sletter', async () => {
      const { id } = await opprett('Alfa');
      const res = await rawRequest(port, { method: 'DELETE', path: `/api/activities/${id}`, origin: `http://127.0.0.1:${port}` });
      expect(res.status, res.body).toBe(204);
      expect(await hent()).toEqual([]);
    });
  });
});
