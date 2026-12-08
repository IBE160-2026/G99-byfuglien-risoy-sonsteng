/** PUT /api/activities/:id (Story 2.5, FR-4). */
import * as realFs from 'node:fs/promises';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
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
  tittel: 'Førstehjelpskurs',
  ansvarsomrade: 'Fiktivt lag',
  startdato: '2026-03-18',
  sluttdato: '2026-03-18',
  kategori: 'U',
  merknader: 'Gammel merknad',
};

const endret: AktivitetInput = { ...gyldig, startdato: '2026-03-25', sluttdato: '2026-03-25', merknader: 'Linje 1\r\n\r\nLinje 3' };

const UKJENT_ID = '00000000-0000-4000-8000-000000000999';

describe('PUT /api/activities/:id (FR-4)', () => {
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

  async function opprett(input: AktivitetInput = gyldig): Promise<Aktivitet> {
    const res = await rawRequest(port, { method: 'POST', path: '/api/activities', body: JSON.stringify(input) });
    expect(res.status).toBe(201);
    return Aktivitet.parse(JSON.parse(res.body));
  }

  function put(id: string, body: unknown) {
    return rawRequest(port, { method: 'PUT', path: `/api/activities/${id}`, body: typeof body === 'string' ? body : JSON.stringify(body) });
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

  it('svarer 200 med samme id og de nye verdiene, bare for den aktiviteten, også etter omstart', async () => {
    const forst = await opprett({ ...gyldig, tittel: 'Først' });
    const midt = await opprett();
    const sist = await opprett({ ...gyldig, tittel: 'Sist' });

    const res = await put(midt.id, endret);
    expect(res.status).toBe(200);
    const lagret = Aktivitet.parse(JSON.parse(res.body));
    expect(lagret).toEqual({ ...endret, id: midt.id, merknader: 'Linje 1\n\nLinje 3' });
    expect(JSON.parse(readFileSync(fil, 'utf8'))).toEqual({ schemaVersion: 1, aktiviteter: [forst, lagret, sist] });

    await start(); // restart with the same DATA_FILE
    expect(await hent()).toEqual([forst, lagret, sist]);
  });

  it('kan tømme merknaden og lagre nøyaktig 5 000 tegn med CRLF telt som ett', async () => {
    const { id } = await opprett();
    expect(Aktivitet.parse(JSON.parse((await put(id, { ...gyldig, merknader: '' })).body)).merknader).toBe('');
    const res = await put(id, { ...gyldig, merknader: `${'a'.repeat(4998)}\r\nb` });
    expect(res.status).toBe(200);
    expect((await hent())[0]?.merknader).toBe(`${'a'.repeat(4998)}\nb`);
  });

  describe('ugyldig kropp gir 400 VALIDATION_FAILED og byte for byte uendret planfil', () => {
    let id: string;
    let foer: Buffer;

    beforeEach(async () => {
      ({ id } = await opprett());
      foer = readFileSync(fil);
    });

    const { merknader: _m, kategori: _k, ...mangler } = gyldig;

    it.each<[string, unknown, Record<string, 'manglende' | 'ugyldig'>]>([
      ['manglende felt', mangler, { merknader: 'manglende', kategori: 'manglende' }],
      ['ukjent kategori', { ...gyldig, kategori: 'Øvelser' }, { kategori: 'manglende' }],
      ['2026-02-30', { ...gyldig, startdato: '2026-02-30' }, { startdato: 'ugyldig' }],
      ['sluttdato før startdato', { ...gyldig, sluttdato: '2026-03-17' }, { sluttdato: 'ugyldig' }],
      ['merknad på 5 001 tegn', { ...gyldig, merknader: 'a'.repeat(5001) }, { merknader: 'ugyldig' }],
      ['ukjent felt', { ...gyldig, kildeutdrag: 'x' }, { kildeutdrag: 'ugyldig' }],
      ['id i kroppen', { ...gyldig, id: UKJENT_ID }, { id: 'ugyldig' }],
      ['feil type', { ...gyldig, tittel: 42 }, { tittel: 'ugyldig' }],
      ['kropp som er en liste', [], {}],
    ])('%s', async (_navn, body, felt) => {
      const res = await put(id, body);
      expect(res.status).toBe(400);
      const feil = FeilSvar.parse(JSON.parse(res.body));
      expect(feil.code).toBe('VALIDATION_FAILED');
      expect(feil.message).toMatch(/ikke lagret/);
      const details = FeltfeilDetaljer.parse(feil.details);
      expect(Object.fromEntries(Object.entries(details.felt).map(([k, v]) => [k, v.status]))).toEqual(felt);
      expect(readFileSync(fil)).toEqual(foer);
    });

    it('kroppen valideres før oppslaget: ugyldig kropp til ukjent id gir 400', async () => {
      const res = await put(UKJENT_ID, { ...gyldig, tittel: ' ' });
      expect(res.status).toBe(400);
      expect(readFileSync(fil)).toEqual(foer);
    });

    it('kropp over 1 MB gir 413', async () => {
      const res = await put(id, { ...gyldig, merknader: 'a'.repeat(MAX_JSON_BYTES) });
      expect(res.status).toBe(413);
      expect(readFileSync(fil)).toEqual(foer);
    });
  });

  it('ukjent id gir 404 NOT_FOUND med råd til brukeren, og planfilen er uendret', async () => {
    await opprett();
    const foer = readFileSync(fil);
    const res = await put(UKJENT_ID, endret);
    expect(res.status).toBe(404);
    const feil = FeilSvar.parse(JSON.parse(res.body));
    expect(feil.code).toBe('NOT_FOUND');
    expect(feil.message).toMatch(/finnes ikke lenger i planen/);
    expect(feil.message).toMatch(/siden på nytt/);
    // Advice for a lost edit, not the wording for DELETE (error-handler.ts).
    expect(feil.message).toMatch(/denne lagringen ble ikke utført/);
    expect(feil.message).toMatch(/Kopier det du vil beholde fra skjemaet/);
    // An earlier call with unknown outcome may have been saved.
    expect(feil.message).not.toMatch(/ingenting er lagret/i);
    expect(readFileSync(fil)).toEqual(foer);
  });

  it('ukjent id uten planfil gir 404 og oppretter ingen aktivitet', async () => {
    expect((await put(UKJENT_ID, endret)).status).toBe(404);
    expect(await hent()).toEqual([]);
  });

  it.each([
    ['ikke parsbar', 'ikke json'],
    ['ukjent schemaVersion', JSON.stringify({ schemaVersion: 99, aktiviteter: [] })],
  ])('korrupt planfil (%s) gir 500 STORE_CORRUPT, og filen er uendret', async (_navn, innhold) => {
    mkdirSync(path.dirname(fil), { recursive: true });
    writeFileSync(fil, innhold);
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const res = await put(UKJENT_ID, endret);
    expect(res.status).toBe(500);
    expect(FeilSvar.parse(JSON.parse(res.body)).code).toBe('STORE_CORRUPT');
    expect(readFileSync(fil, 'utf8')).toBe(innhold);
  });

  it('simulert skrivefeil gir 500 STORE_WRITE_FAILED og uendret fil (NFR-1)', async () => {
    const { id } = await opprett();
    const foer = readFileSync(fil);
    await start({
      readFile: (f, e) => realFs.readFile(f, e),
      writeFile: (f, d, o) => realFs.writeFile(f, d, o),
      rename: () => Promise.reject(Object.assign(new Error('EACCES'), { code: 'EACCES' })),
      mkdir: (m, o) => realFs.mkdir(m, o),
      rm: (f, o) => realFs.rm(f, o),
    });
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const res = await put(id, endret);
    expect(res.status).toBe(500);
    expect(FeilSvar.parse(JSON.parse(res.body)).code).toBe('STORE_WRITE_FAILED');
    expect(readFileSync(fil)).toEqual(foer);
  });

  // Accepted for v1 (spine «Samtidige faner», AD-3): no locking and no version check.
  it('to redigeringer av samme aktivitet fra samme utgangspunkt: siste lagring vinner, uten varsel', async () => {
    const lagret = await opprett();
    const forste = await put(lagret.id, { ...gyldig, tittel: 'Endret i fane A' });
    // Fane B loaded the activity before A saved, and changes another field.
    const andre = await put(lagret.id, { ...gyldig, ansvarsomrade: 'Endret i fane B' });
    expect([forste.status, andre.status]).toEqual([200, 200]);
    expect(await hent()).toEqual([{ ...gyldig, id: lagret.id, ansvarsomrade: 'Endret i fane B' }]);
  });

  it('samtidige skrivinger går gjennom køen: ingen går tapt', async () => {
    const lagrede: Aktivitet[] = [];
    for (let i = 0; i < 10; i++) lagrede.push(await opprett({ ...gyldig, tittel: `Aktivitet ${i}` }));
    const svar = await Promise.all([
      ...lagrede.map((a, i) => put(a.id, { ...gyldig, tittel: `Endret ${i}` })),
      ...Array.from({ length: 5 }, (_, i) =>
        rawRequest(port, { method: 'POST', path: '/api/activities', body: JSON.stringify({ ...gyldig, tittel: `Ny ${i}` }) }),
      ),
    ]);
    expect(svar.map((r) => r.status)).toEqual([...Array(10).fill(200), ...Array(5).fill(201)]);
    const plan = await hent();
    expect(plan).toHaveLength(15);
    expect(plan.slice(0, 10).map((a) => [a.id, a.tittel])).toEqual(lagrede.map((a, i) => [a.id, `Endret ${i}`]));
  });

  // AD-1, presisering 2026-12-02: originCheck on the api router covers PUT too (PR #10 is in main).
  describe('Origin (AD-1)', () => {
    it.each([
      ['fremmed Origin', 'https://evil.example', 'application/json'],
      ['fremmed Origin som text/plain (uten preflight)', 'https://evil.example', 'text/plain'],
      ['Origin: null (sandkasse eller file://)', 'null', 'application/json'],
    ])('PUT fra %s avvises uten å endre planen', async (_navn, origin, contentType) => {
      const lagret = await opprett();
      const planfilFor = readFileSync(fil, 'utf8');
      const res = await rawRequest(port, {
        method: 'PUT',
        path: `/api/activities/${lagret.id}`,
        body: JSON.stringify({ ...gyldig, tittel: 'Endret' }),
        contentType,
        origin,
      });
      expect(res.status, res.body).toBe(403);
      expect(FeilSvar.parse(JSON.parse(res.body)).code).toBe('VALIDATION_FAILED');
      expect(readFileSync(fil, 'utf8')).toBe(planfilFor);
    });

    it('PUT fra appens egen Origin lagrer endringen', async () => {
      const lagret = await opprett();
      const res = await rawRequest(port, {
        method: 'PUT',
        path: `/api/activities/${lagret.id}`,
        body: JSON.stringify({ ...gyldig, tittel: 'Endret' }),
        origin: `http://127.0.0.1:${port}`,
      });
      expect(res.status, res.body).toBe(200);
      expect((await hent()).map((a) => a.tittel)).toEqual(['Endret']);
    });
  });
});
