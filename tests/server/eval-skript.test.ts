/**
 * Story 4.4: the whole script flow with an injected analysis in a temporary
 * project root, and the real script started without a key. No model, no key
 * and no network.
 */
import { spawnSync } from 'node:child_process';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PROMPT_VERSION } from '../../server/adapters/anthropic/prompt';
import { AnalyseAvvistError } from '../../server/core/analyse';
import { LeverandorFeil } from '../../server/core/ports';
import { sha256, teksthash } from '../../scripts/eval/fasit';
import { kjorSkript, type SkriptValg } from '../../scripts/eval/skript';
import type { Bruk } from '../../scripts/eval/typer';
import { forslag, HASH_A, lagFasitMappe } from './eval-hjelp';

const repoRot = path.resolve(import.meta.dirname, '../..');
const ENV = { ANTHROPIC_API_KEY: 'fiktiv-nokkel-HEMMELIG', ANTHROPIC_MODEL: 'fiktiv-modell' };
const BRUK: Bruk = { innTokens: 1000, utTokens: 200, stoppArsak: 'end_turn' };

let rydd: (() => Promise<void>) | undefined;
afterEach(async () => {
  await rydd?.();
  rydd = undefined;
});

function oppsett(over: Partial<SkriptValg> = {}) {
  const ut: string[] = [];
  const feil: string[] = [];
  const lagAnalyse = vi.fn((cfg: { onBruk: (b: Bruk) => void }) => ({
    opptatt: false,
    analyser: async () => {
      cfg.onBruk(BRUK);
      return [forslag({ id: 1, kildeutdrag: [{ tekst: 'Skyteøvelse på Rena 14.04.2026–16.04.2026', status: 'verifisert' }] })];
    },
  }));
  return {
    ut,
    feil,
    lagAnalyse,
    valg: (rot: string): SkriptValg => ({
      argv: ['--runs', '2'],
      env: ENV,
      rot,
      lagAnalyse,
      logg: (l) => ut.push(l),
      loggFeil: (l) => feil.push(l),
      tidspunkt: () => '2026-12-06T14:30:12.345Z',
      ...over,
    }),
  };
}

describe('kjorSkript', () => {
  it('stopper uten kall når nøkkel eller modell mangler', async () => {
    const m = await lagFasitMappe();
    rydd = m.rydd;
    const o = oppsett({ env: {} });
    expect(await kjorSkript(o.valg(m.rot))).toBe(1);
    expect(o.feil.join('\n')).toContain('ANTHROPIC_API_KEY');
    expect(o.feil.join('\n')).toContain('ANTHROPIC_MODEL');
    expect(o.lagAnalyse).not.toHaveBeenCalled();
    expect(await readdir(m.rapportDir)).toEqual([]);
  });

  it('stopper på ugyldige argumenter', async () => {
    const m = await lagFasitMappe();
    rydd = m.rydd;
    const o = oppsett({ argv: ['--runs', '0'] });
    expect(await kjorSkript(o.valg(m.rot))).toBe(1);
    expect(o.feil.join('\n')).toMatch(/--runs/);
    expect(o.lagAnalyse).not.toHaveBeenCalled();
  });

  it('stopper med fil og aktivitet når en fasit er ugyldig, før noe kall', async () => {
    const m = await lagFasitMappe({ fasit: (f) => (f.aktiviteter[0]!.kategori.verdi = 'X') });
    rydd = m.rydd;
    const o = oppsett();
    expect(await kjorSkript(o.valg(m.rot))).toBe(1);
    expect(o.feil.join('\n')).toContain('FIKTIV-eksempel.fasit.json');
    expect(o.feil.join('\n')).toContain('A1');
    expect(o.lagAnalyse).not.toHaveBeenCalled();
  });

  it('stopper når ingen dokumenter har fasit', async () => {
    const m = await lagFasitMappe();
    rydd = m.rydd;
    await (await import('node:fs/promises')).rm(m.fasitSti);
    const o = oppsett();
    expect(await kjorSkript(o.valg(m.rot))).toBe(1);
    expect(o.feil.join('\n')).toMatch(/ingen dokumenter har fasit/i);
    expect(o.lagAnalyse).not.toHaveBeenCalled();
  });

  it('melder antall analyser før kjøringene, kjører dem og skriver rapport med kode 0', async () => {
    const m = await lagFasitMappe();
    rydd = m.rydd;
    const o = oppsett();
    expect(await kjorSkript(o.valg(m.rot))).toBe(0);
    const linjer = o.ut.join('\n');
    expect(linjer).toMatch(/2 analyser skal kjøres/);
    expect(linjer.indexOf('2 analyser skal kjøres')).toBeLessThan(linjer.indexOf('FIKTIV-eksempel.fasit.json', linjer.indexOf('2 analyser') + 1));
    const filer = (await readdir(m.rapportDir)).sort();
    expect(filer).toEqual(['2026-12-06T14-30-12Z_fiktiv-modell.json', '2026-12-06T14-30-12Z_fiktiv-modell.md']);
    const md = await readFile(path.join(m.rapportDir, filer[1]!), 'utf8');
    expect(md).toContain('fiktiv-modell');
    expect(md).toContain(PROMPT_VERSION);
    expect(md).toMatch(/2 kjøringer per dokument/);
    const json = JSON.parse(await readFile(path.join(m.rapportDir, filer[0]!), 'utf8'));
    expect(json.dokumenter[0].kjoringer).toHaveLength(2);
    expect(json.dokumenter[0].kjoringer[0].bruk).toEqual([BRUK]);
  });

  it('gir modell og nøkkel videre til analysen, men nøkkelen havner aldri i utskrift eller rapport', async () => {
    const m = await lagFasitMappe();
    rydd = m.rydd;
    const o = oppsett();
    await kjorSkript(o.valg(m.rot));
    expect(o.lagAnalyse).toHaveBeenCalledWith(expect.objectContaining({ apiKey: ENV.ANTHROPIC_API_KEY, model: 'fiktiv-modell' }));
    const alt = [o.ut.join('\n'), o.feil.join('\n')];
    for (const fil of await readdir(m.rapportDir)) alt.push(await readFile(path.join(m.rapportDir, fil), 'utf8'));
    expect(alt.join('\n')).not.toContain('HEMMELIG');
  });

  it('skriver rapporten med kode 0 også når alle kjøringene feiler', async () => {
    const m = await lagFasitMappe();
    rydd = m.rydd;
    const o = oppsett({
      lagAnalyse: () => ({
        opptatt: false,
        analyser: async () => {
          throw new Error('intern detalj');
        },
      }),
    });
    expect(await kjorSkript(o.valg(m.rot))).toBe(0);
    const md = (await readdir(m.rapportDir)).find((f) => f.endsWith('.md'))!;
    const tekst = await readFile(path.join(m.rapportDir, md), 'utf8');
    expect(tekst).toMatch(/0 av 2 kjøringer vellykket/);
    expect(tekst).not.toContain('intern detalj');
  });

  it('overskriver aldri en tidligere rapport fra samme sekund og modell', async () => {
    const m = await lagFasitMappe();
    rydd = m.rydd;
    const o = oppsett();
    await kjorSkript(o.valg(m.rot));
    await kjorSkript(o.valg(m.rot));
    expect((await readdir(m.rapportDir)).sort()).toEqual([
      '2026-12-06T14-30-12Z_fiktiv-modell-2.json',
      '2026-12-06T14-30-12Z_fiktiv-modell-2.md',
      '2026-12-06T14-30-12Z_fiktiv-modell.json',
      '2026-12-06T14-30-12Z_fiktiv-modell.md',
    ]);
  });

  it('skriver aldri i testdata/eval/', async () => {
    const m = await lagFasitMappe();
    rydd = m.rydd;
    const før = (await readdir(m.evalDir)).sort();
    await kjorSkript(oppsett().valg(m.rot));
    expect((await readdir(m.evalDir)).sort()).toEqual(før);
  });
});

describe('scripts/eval.ts som prosess', () => {
  it('avslutter med kode 1 og norsk melding uten nøkkel og modell, uten å nå nettet', () => {
    const env: NodeJS.ProcessEnv = { PATH: process.env.PATH, HOME: process.env.HOME };
    const r = spawnSync(process.execPath, ['--import', 'tsx', 'scripts/eval.ts'], { cwd: repoRot, env, encoding: 'utf8', timeout: 60_000 });
    expect(r.status).toBe(1);
    expect(r.stderr).toContain('ANTHROPIC_API_KEY');
    expect(r.stderr).toContain('ANTHROPIC_MODEL');
    expect(r.stdout).not.toMatch(/analyser skal kjøres/);
    // The child process has its own 60 s limit; the default 5 s is too short on Windows.
  }, 60_000);
});

describe('eval er ikke en del av npm test eller CI', () => {
  const lesJson = async (f: string) => JSON.parse(await readFile(path.join(repoRot, f), 'utf8'));

  it('har et eval-skript som leser .env og ikke bruker demo', async () => {
    const { scripts } = await lesJson('package.json');
    expect(scripts.eval).toBe('node --env-file-if-exists=.env --import tsx scripts/eval.ts');
    expect(scripts.eval).not.toMatch(/--demo/);
  });

  it('kjører ikke eval fra test, build eller typecheck, og CI nevner ikke eval', async () => {
    const { scripts } = await lesJson('package.json');
    for (const navn of ['test', 'build', 'typecheck']) expect(scripts[navn]).not.toMatch(/eval/);
    expect(await readFile(path.join(repoRot, '.github/workflows/ci.yml'), 'utf8')).not.toMatch(/npm run eval|scripts\/eval/);
  });

  it('har ingen standardmodell i .env.example', async () => {
    expect(await readFile(path.join(repoRot, '.env.example'), 'utf8')).toMatch(/^ANTHROPIC_MODEL=$/m);
  });
});

describe('rettelser etter code review (Story 4.4)', () => {
  const rapportJson = async (mappe: string) => {
    const navn = (await readdir(mappe)).find((f) => f.endsWith('.json'))!;
    return JSON.parse(await readFile(path.join(mappe, navn), 'utf8'));
  };
  const somFeiler = (...feil: unknown[]): SkriptValg['lagAnalyse'] => {
    let nr = 0;
    return () => ({
      opptatt: false,
      analyser: async () => {
        throw feil[nr++ % feil.length];
      },
    });
  };

  it('gir analysen mappen med KI-instruksjonen', async () => {
    const m = await lagFasitMappe();
    rydd = m.rydd;
    const o = oppsett();
    await kjorSkript(o.valg(m.rot));
    expect(o.lagAnalyse).toHaveBeenCalledWith(expect.objectContaining({ promptDir: path.join(m.rot, 'prompts', 'analyse') }));
  });

  it('fører API-ets feilkode i rapporten og forklarer feilen i utskriften', async () => {
    const m = await lagFasitMappe();
    rydd = m.rydd;
    const o = oppsett({ lagAnalyse: somFeiler(new AnalyseAvvistError('ANALYSIS_TIMEOUT'), new LeverandorFeil('auth', 401)) });
    await kjorSkript(o.valg(m.rot));
    const json = await rapportJson(m.rapportDir);
    expect(json.dokumenter[0].kjoringer.map((k: { kode: string }) => k.kode)).toEqual(['ANALYSIS_TIMEOUT', 'ANALYSIS_FAILED']);
    expect(o.ut.join('\n')).toMatch(/ANALYSIS_FAILED: auth, HTTP 401 – kontroller ANTHROPIC_API_KEY/);
  });

  it('peker på ANTHROPIC_MODEL når modellen ikke finnes, og skriver aldri feilteksten', async () => {
    const m = await lagFasitMappe();
    rydd = m.rydd;
    const o = oppsett({ lagAnalyse: somFeiler(new LeverandorFeil('klient', 404), new Error('intern detalj')) });
    await kjorSkript(o.valg(m.rot));
    expect(o.ut.join('\n')).toMatch(/klient, HTTP 404 – kontroller ANTHROPIC_MODEL/);
    expect(o.ut.join('\n')).not.toContain('intern detalj');
  });

  it('tar prisene fra argumentene til rapporten', async () => {
    const m = await lagFasitMappe();
    rydd = m.rydd;
    const o = oppsett({ argv: ['--runs', '1', '--pris-inn', '2', '--pris-ut', '10'] });
    await kjorSkript(o.valg(m.rot));
    expect((await rapportJson(m.rapportDir)).meta.priser).toEqual({ inn: 2, ut: 10 });
  });

  it.each(['npm_config_runs', 'npm_config_pris_inn', 'npm_config_pris_ut', 'npm_config_sjekk_fasit'])(
    'stopper uten kall når npm har tatt flagget selv (%s), fordi «--» mangler',
    async (navn) => {
      const m = await lagFasitMappe();
      rydd = m.rydd;
      const o = oppsett({ argv: [], env: { ...ENV, [navn]: '1' } });
      expect(await kjorSkript(o.valg(m.rot))).toBe(1);
      expect(o.feil.join('\n')).toContain('npm run eval --');
      expect(o.lagAnalyse).not.toHaveBeenCalled();
    },
  );
});

describe('--sjekk-fasit', () => {
  it('kontrollerer fasitene og skriver ut hashene, uten nøkkel, kall eller rapport', async () => {
    const m = await lagFasitMappe();
    rydd = m.rydd;
    const o = oppsett({ argv: ['--sjekk-fasit'], env: {} });
    expect(await kjorSkript(o.valg(m.rot))).toBe(0);
    const ut = o.ut.join('\n');
    expect(ut).toContain('testdata/FIKTIV-eksempel.docx');
    expect(ut).toContain(`filhash:  ${sha256(m.bytes)}`);
    expect(ut).toContain(`teksthash: ${teksthash(m.tekst)}`);
    expect(ut).toMatch(/1 fasitfil er i orden/);
    expect(o.lagAnalyse).not.toHaveBeenCalled();
    expect(await readdir(m.rapportDir)).toEqual([]);
  });

  it('skriver ut hashene også når fasiten er feil eller mangler', async () => {
    const m = await lagFasitMappe({ fasit: (f) => (f.dokument.filhash = HASH_A) });
    rydd = m.rydd;
    const o = oppsett({ argv: ['--sjekk-fasit'], env: {} });
    expect(await kjorSkript(o.valg(m.rot))).toBe(1);
    expect(o.ut.join('\n')).toContain(sha256(m.bytes));
    expect(o.feil.join('\n')).toMatch(/filhash/);

    await (await import('node:fs/promises')).rm(m.fasitSti);
    const uten = oppsett({ argv: ['--sjekk-fasit'], env: {} });
    expect(await kjorSkript(uten.valg(m.rot))).toBe(0);
    expect(uten.ut.join('\n')).toContain(sha256(m.bytes));
    expect(uten.ut.join('\n')).toMatch(/Ingen fasitfiler/);
  });
});
