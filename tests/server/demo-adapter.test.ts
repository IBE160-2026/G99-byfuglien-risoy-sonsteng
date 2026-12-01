import { createHash } from 'node:crypto';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createDemoAnalysisProvider, demoHash, lesManifest } from '../../server/adapters/demo/index';
import { DemoUnknownDocumentError } from '../../server/core/ports';
import { RaattSvar } from '../../shared/raaskjema';
import { sammenligningsnokkel } from '../../shared/tekst';
import { KONTROLLTEKST } from './kontrolldokumenter';

/** Temporary control text and answer; the real test documents come from the test plan owner. */
const kontrolltekst = KONTROLLTEKST.join('\n');
const kontrollsvar = [
  {
    tittel: { verdi: 'Skyteøvelse på Rena', status: 'ok' },
    ansvarsomrade: { verdi: '2. tropp', status: 'ok' },
    startdato: { verdi: '2026-04-14', status: 'ok' },
    sluttdato: { verdi: '2026-04-16', status: 'ok' },
    kategori: { verdi: 'Ø', status: 'usikker' },
    merknader: 'Møte for befal kl. 18.',
    kildeutdrag: ['Skyteøvelse på Rena 14.04.2026–16.04.2026.'],
  },
];

let demoDir: string;
const signal = () => new AbortController().signal;

async function skrivManifest(dokumenter: unknown[]): Promise<void> {
  await writeFile(path.join(demoDir, 'manifest.json'), JSON.stringify({ dokumenter }), 'utf8');
}

beforeEach(async () => {
  demoDir = await mkdtemp(path.join(tmpdir(), 'sambandet-demo-'));
  await writeFile(path.join(demoDir, 'kontroll.json'), JSON.stringify(kontrollsvar), 'utf8');
  await writeFile(path.join(demoDir, 'tom.json'), '[]', 'utf8');
  await skrivManifest([
    { dokument: 'Kontroll_FIKTIV.docx', sha256: demoHash(kontrolltekst), svar: 'kontroll.json' },
    { dokument: 'Tom_FIKTIV.pdf', sha256: demoHash('FIKTIVT DOKUMENT uten aktiviteter'), svar: 'tom.json' },
  ]);
});

afterEach(async () => {
  vi.unstubAllGlobals();
  await rm(demoDir, { recursive: true, force: true });
});

describe('demoHash (AD-11)', () => {
  it('er SHA-256 i hex av sammenligningsnokkel(tekst)', () => {
    const forventet = createHash('sha256').update(sammenligningsnokkel(kontrolltekst), 'utf8').digest('hex');
    expect(demoHash(kontrolltekst)).toBe(forventet);
    expect(demoHash(kontrolltekst)).toMatch(/^[0-9a-f]{64}$/);
  });

  it('er lik for tekst som bare avviker i hvitt rom, linjeskift eller NFD/NFC', () => {
    const variant = `  ${kontrolltekst.replace(/\n/g, '\r\n\r\n').replace(/ /g, '  ').normalize('NFD')}\t`;
    expect(demoHash(variant)).toBe(demoHash(kontrolltekst));
  });

  it('er ulik når store/små bokstaver eller tegnsetting endres', () => {
    expect(demoHash(kontrolltekst.toUpperCase())).not.toBe(demoHash(kontrolltekst));
    expect(demoHash(`${kontrolltekst}.`)).not.toBe(demoHash(kontrolltekst));
  });
});

describe('demo-adapter (FR-18)', () => {
  it('returnerer demo-svaret for en kjent tekst, i råskjemaet', async () => {
    const provider = createDemoAnalysisProvider({ demoDir });
    const svar = await provider.analyser(kontrolltekst, signal());
    expect(svar).toEqual(kontrollsvar);
    expect(RaattSvar.safeParse(svar).success).toBe(true);
  });

  it('returnerer samme svar hver gang (deterministisk)', async () => {
    const provider = createDemoAnalysisProvider({ demoDir });
    const svar = await Promise.all([1, 2, 3].map(() => provider.analyser(kontrolltekst, signal())));
    expect(svar[1]).toEqual(svar[0]);
    expect(svar[2]).toEqual(svar[0]);
  });

  it('gir samme svar for tekst som bare avviker i mellomrom, linjeskift eller NFD', async () => {
    const provider = createDemoAnalysisProvider({ demoDir });
    const variant = kontrolltekst.replace(/\n/g, '\r\n\r\n  ').normalize('NFD');
    expect(await provider.analyser(variant, signal())).toEqual(kontrollsvar);
  });

  it('bruker ikke filnavn: porten tar bare tekst, og dokumentnavnet i manifestet påvirker ikke svaret', async () => {
    const provider = createDemoAnalysisProvider({ demoDir });
    const forst = await provider.analyser(kontrolltekst, signal());
    await skrivManifest([{ dokument: 'Annet_navn_FIKTIV.pdf', sha256: demoHash(kontrolltekst), svar: 'kontroll.json' }]);
    expect(await provider.analyser(kontrolltekst, signal())).toEqual(forst);
  });

  it('returnerer en tom liste for et kjent dokument uten aktiviteter (FR-19)', async () => {
    const provider = createDemoAnalysisProvider({ demoDir });
    expect(await provider.analyser('FIKTIVT  DOKUMENT\nuten aktiviteter', signal())).toEqual([]);
  });

  it('feiler med DemoUnknownDocumentError for ukjent tekst, uten forslag', async () => {
    const provider = createDemoAnalysisProvider({ demoDir });
    await expect(provider.analyser(`${kontrolltekst} Ekstra linje.`, signal())).rejects.toBeInstanceOf(
      DemoUnknownDocumentError,
    );
    await expect(provider.analyser('', signal())).rejects.toBeInstanceOf(DemoUnknownDocumentError);
  });

  it('feiler med DemoUnknownDocumentError når manifestet er tomt', async () => {
    await skrivManifest([]);
    const provider = createDemoAnalysisProvider({ demoDir });
    await expect(provider.analyser(kontrolltekst, signal())).rejects.toBeInstanceOf(DemoUnknownDocumentError);
  });

  it('kaster signal.reason når analysen er avbrutt', async () => {
    const provider = createDemoAnalysisProvider({ demoDir });
    const controller = new AbortController();
    const grunn = new Error('avbrutt');
    controller.abort(grunn);
    await expect(provider.analyser(kontrolltekst, controller.signal)).rejects.toBe(grunn);
  });

  it('kaster signal.reason når analysen avbrytes mens den pågår, for kjent og ukjent tekst', async () => {
    const provider = createDemoAnalysisProvider({ demoDir });
    for (const tekst of [kontrolltekst, 'ukjent tekst']) {
      const controller = new AbortController();
      const grunn = new Error('avbrutt underveis');
      const analyse = provider.analyser(tekst, controller.signal);
      controller.abort(grunn);
      await expect(analyse).rejects.toBe(grunn);
    }
  });

  it('gjør ingen nettverkskall og leser ingen API-nøkkel (C-3)', async () => {
    const fetchSpy = vi.fn(() => Promise.reject(new Error('nettverk er ikke lov')));
    vi.stubGlobal('fetch', fetchSpy);
    const lest: string[] = [];
    const originalEnv = process.env;
    // The test runs without ANTHROPIC_API_KEY in the environment, whatever the shell has.
    const utenNokkel: NodeJS.ProcessEnv = { ...originalEnv };
    delete utenNokkel.ANTHROPIC_API_KEY;
    process.env = new Proxy(
      utenNokkel,
      {
        get(target, key) {
          if (typeof key === 'string') lest.push(key);
          return Reflect.get(target, key);
        },
      },
    );
    try {
      expect('ANTHROPIC_API_KEY' in process.env).toBe(false);
      const provider = createDemoAnalysisProvider({ demoDir });
      await provider.analyser(kontrolltekst, signal());
      await expect(provider.analyser('ukjent', signal())).rejects.toBeInstanceOf(DemoUnknownDocumentError);
    } finally {
      process.env = originalEnv;
    }
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(lest.filter((key) => key.startsWith('ANTHROPIC'))).toEqual([]);
  });
});

describe('lesManifest', () => {
  it('leser oppføringene', async () => {
    const manifest = await lesManifest(demoDir);
    expect(manifest.dokumenter.map((d) => d.svar)).toEqual(['kontroll.json', 'tom.json']);
  });

  it('avviser svarstier som går ut av demo-mappen, for eksempel inn i eval/', async () => {
    const svarstier = [
      '../eval/fasit.json',
      '/tmp/x.json',
      'under/../../x.json',
      '..\\eval\\fasit.json',
      'under\\..\\..\\x.json',
      './eval/fasit.json',
    ];
    for (const svar of svarstier) {
      await skrivManifest([{ dokument: 'X_FIKTIV.docx', sha256: 'a'.repeat(64), svar }]);
      await expect(lesManifest(demoDir), svar).rejects.toThrow();
    }
    await skrivManifest([{ dokument: './eval/x_FIKTIV.docx', sha256: 'a'.repeat(64), svar: 'kontroll.json' }]);
    await expect(lesManifest(demoDir), 'dokument ./eval/').rejects.toThrow();
  });

  it('avviser en hash som ikke er 64 små heksadesimale tegn', async () => {
    await skrivManifest([{ dokument: 'X_FIKTIV.docx', sha256: 'ABC', svar: 'kontroll.json' }]);
    await expect(lesManifest(demoDir)).rejects.toThrow();
  });
});
