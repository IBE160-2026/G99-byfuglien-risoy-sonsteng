/**
 * Story 3.2: the whole chain in the core (provider → structure check → FR-17
 * → FR-28), with a fake provider and with the demo adapter (AD-8, AD-11).
 */
import { readFileSync } from 'node:fs';
import { readFile, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { createDemoAnalysisProvider, DemoManifest, demoHash } from '../../server/adapters/demo/index';
import { createTextExtractor } from '../../server/adapters/tekstuttrekk/index';
import { AnalysisFailedError, lagAktivitetsforslag } from '../../server/core/forslag';
import { type AnalysisProvider, DemoUnknownDocumentError, type Dokumentformat } from '../../server/core/ports';
import { Aktivitetsforslag } from '../../shared/api';
import { RaattSvar } from '../../shared/raaskjema';
import { rensTekst } from '../../shared/tekst';
import { KONTROLLTEKST } from './kontrolldokumenter';
import { formatFraInnhold } from './manifest-kontroll';

const FELT = ['tittel', 'ansvarsomrade', 'startdato', 'sluttdato', 'kategori', 'merknader'] as const;
const Status = z.enum(['ok', 'usikker', 'manglende', 'ugyldig']);

/** testdata/demo/forventet-feltstatus.json: per suggestion, the fields that are not «ok». */
const ForventetFeltstatus = z.strictObject({
  formatversjon: z.literal(1),
  standardstatus: z.literal('ok'),
  dokumenter: z.array(
    z.strictObject({
      svar: z.string(),
      forslag: z.array(z.strictObject({ tittel: z.string(), unntak: z.partialRecord(z.enum(FELT), Status) })),
    }),
  ),
});

const signal = () => new AbortController().signal;
const tekst = rensTekst(KONTROLLTEKST.join('\r\n'));

function falskLeverandor(svar: unknown): AnalysisProvider & { analyser: ReturnType<typeof vi.fn> } {
  return { analyser: vi.fn(async () => svar) };
}

const gyldigSvar = [
  {
    tittel: { verdi: 'Skyteøvelse på Rena', status: 'ok' },
    ansvarsomrade: { verdi: '', status: 'manglende' },
    startdato: { verdi: '2026-04-14', status: 'ok' },
    sluttdato: { verdi: '2026-04-12', status: 'usikker' },
    kategori: { verdi: 'Ø', status: 'usikker' },
    merknader: 'Møte for befal kl. 18.',
    kildeutdrag: ['Skyteøvelse på Rena 14.04.2026–16.04.2026.', 'Øvelse på Bardufoss'],
  },
];

describe('lagAktivitetsforslag med falsk leverandør (AD-8)', () => {
  it('sender den rensede teksten én gang og verifiserer mot den samme teksten', async () => {
    const leverandor = falskLeverandor(gyldigSvar);
    const s = signal();
    const forslag = await lagAktivitetsforslag(tekst, leverandor, s);

    expect(leverandor.analyser).toHaveBeenCalledTimes(1);
    expect(leverandor.analyser).toHaveBeenCalledWith(tekst, s);
    expect(forslag.map((f) => Aktivitetsforslag.parse(f))).toEqual(forslag);
    expect(forslag).toHaveLength(1);
    expect(forslag[0]).toMatchObject({
      id: 1,
      ansvarsomrade: { verdi: '', status: 'manglende' },
      sluttdato: { verdi: '2026-04-12', status: 'ugyldig' },
      kategori: { verdi: 'Ø', status: 'usikker' },
      kildeutdrag: [
        { tekst: 'Skyteøvelse på Rena 14.04.2026–16.04.2026.', status: 'verifisert' },
        { tekst: 'Øvelse på Bardufoss', status: 'ikke verifisert' },
      ],
    });
  });

  it('verifiserer mot teksten den får, ikke mot noe annet', async () => {
    const annenTekst = 'FIKTIVT DOKUMENT – annen tekst uten Rena';
    const forslag = await lagAktivitetsforslag(annenTekst, falskLeverandor(gyldigSvar), signal());
    expect(forslag[0]?.kildeutdrag.map((u) => u.status)).toEqual(['ikke verifisert', 'ikke verifisert']);
  });

  it('gir ANALYSIS_FAILED og ingen forslag ved strukturfeil', async () => {
    for (const svar of [{ forslag: [] }, [{ ...gyldigSvar[0], tittel: { verdi: 'x', status: 'ugyldig' } }], undefined]) {
      await expect(lagAktivitetsforslag(tekst, falskLeverandor(svar), signal())).rejects.toBeInstanceOf(
        AnalysisFailedError,
      );
    }
  });

  it('gir et vellykket tomt resultat for en tom liste (FR-19)', async () => {
    await expect(lagAktivitetsforslag(tekst, falskLeverandor([]), signal())).resolves.toEqual([]);
  });

  it('slipper feil fra leverandøren gjennom uendret', async () => {
    const grunn = new Error('avbrutt');
    const leverandor: AnalysisProvider = { analyser: () => Promise.reject(grunn) };
    await expect(lagAktivitetsforslag(tekst, leverandor, signal())).rejects.toBe(grunn);
  });

  it('er deterministisk: samme tekst og samme råsvar gir likt resultat', async () => {
    const svar = [...gyldigSvar, { ...gyldigSvar[0], kategori: { verdi: 'X', status: 'ok' } }];
    const forst = await lagAktivitetsforslag(tekst, falskLeverandor(structuredClone(svar)), signal());
    const andre = await lagAktivitetsforslag(tekst, falskLeverandor(structuredClone(svar)), signal());
    expect(andre).toEqual(forst);
    expect(forst.map((f) => f.id)).toEqual([1, 2]);
  });
});

describe('lagAktivitetsforslag via demo-adapteren', () => {
  let demoDir: string;

  beforeEach(async () => {
    demoDir = await mkdtemp(path.join(tmpdir(), 'sambandet-kjede-'));
    await writeFile(path.join(demoDir, 'kontroll.json'), JSON.stringify(gyldigSvar), 'utf8');
    await writeFile(
      path.join(demoDir, 'manifest.json'),
      JSON.stringify({ dokumenter: [{ dokument: 'Kontroll_FIKTIV.docx', sha256: demoHash(tekst), svar: 'kontroll.json' }] }),
      'utf8',
    );
  });

  afterEach(async () => {
    await rm(demoDir, { recursive: true, force: true });
  });

  it('behandler demo-svaret i samme kjede som andre leverandører (AD-10)', async () => {
    const forslag = await lagAktivitetsforslag(tekst, createDemoAnalysisProvider({ demoDir }), signal());
    expect(forslag[0]?.kildeutdrag[0]).toEqual({
      tekst: 'Skyteøvelse på Rena 14.04.2026–16.04.2026.',
      status: 'verifisert',
    });
    expect(forslag[0]?.sluttdato.status).toBe('ugyldig');
  });

  it('slipper DemoUnknownDocumentError gjennom for ukjent tekst', async () => {
    await expect(
      lagAktivitetsforslag('ukjent tekst', createDemoAnalysisProvider({ demoDir }), signal()),
    ).rejects.toBeInstanceOf(DemoUnknownDocumentError);
  });
});

/**
 * The real demo answers in testdata/demo/ (AD-11, FR-30): every source excerpt
 * is verified and none is discarded, and the field statuses after the core's
 * processing match testdata/demo/forventet-feltstatus.json. Only the tests read
 * that file.
 */
describe('ekte demo-svar i testdata/demo/', () => {
  const testdataDir = path.resolve(import.meta.dirname, '../../testdata');
  const demoDir = path.join(testdataDir, 'demo');
  const manifest = DemoManifest.parse(JSON.parse(readFileSync(path.join(demoDir, 'manifest.json'), 'utf8')));
  const forventet = ForventetFeltstatus.parse(
    JSON.parse(readFileSync(path.join(demoDir, 'forventet-feltstatus.json'), 'utf8')),
  );

  async function analyser(dokument: string) {
    const bytes = new Uint8Array(await readFile(path.join(testdataDir, dokument)));
    const dokumenttekst = rensTekst(await createTextExtractor().trekkUt(bytes, format(bytes, dokument)));
    return lagAktivitetsforslag(dokumenttekst, createDemoAnalysisProvider({ demoDir }), signal());
  }

  function format(bytes: Uint8Array, dokument: string): Dokumentformat {
    const f = formatFraInnhold(bytes);
    if (f === undefined) throw new Error(`«${dokument}» er verken .docx eller PDF ut fra innholdet`);
    return f;
  }

  it('har dokumenter i manifestet, og forventet feltstatus for hvert demo-svar', () => {
    expect(manifest.dokumenter.length).toBeGreaterThan(0);
    expect(forventet.dokumenter.map((d) => d.svar).sort()).toEqual(manifest.dokumenter.map((d) => d.svar).sort());
  });

  for (const { dokument, svar } of manifest.dokumenter) {
    it(`«${dokument}»: alle kildeutdrag er verifisert, og ingen er forkastet`, async () => {
      const raatt = RaattSvar.parse(JSON.parse(await readFile(path.join(demoDir, svar), 'utf8')));

      const forslag = await analyser(dokument);

      expect(forslag).toHaveLength(raatt.length);
      for (const [i, f] of forslag.entries()) {
        expect(f.kildeutdrag, `forslag ${i + 1}: forkastet utdrag`).toHaveLength(raatt[i]!.kildeutdrag.length);
        for (const u of f.kildeutdrag) expect(u.status, `forslag ${i + 1}: «${u.tekst}»`).toBe('verifisert');
      }
    });

    it(`«${dokument}»: feltstatusene er de forventede`, async () => {
      const fasit = forventet.dokumenter.find((d) => d.svar === svar)!;
      const faktisk = (await analyser(dokument)).map((f) => ({
        tittel: f.tittel.verdi,
        status: Object.fromEntries(FELT.map((felt) => [felt, f[felt].status])),
      }));
      expect(faktisk).toEqual(
        fasit.forslag.map(({ tittel, unntak }) => ({
          tittel,
          status: Object.fromEntries(FELT.map((felt) => [felt, unntak[felt] ?? forventet.standardstatus])),
        })),
      );
    });
  }
});
