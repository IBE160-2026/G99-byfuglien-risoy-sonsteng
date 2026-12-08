/**
 * Story 3.3a: the analysis pipeline in the core (AD-8, AD-12) with fake
 * adapters and spies, plus the real text extractor for scanned and damaged
 * documents. No key, no network, nothing written (AD-14).
 */
import { describe, expect, it, vi } from 'vitest';
import { createTextExtractor } from '../../server/adapters/tekstuttrekk/index';
import { AnalyseAvvistError, createAnalyse, formatFraInnhold } from '../../server/core/analyse';
import { AnalysisFailedError } from '../../server/core/forslag';
import {
  type AnalysisProvider,
  DemoUnknownDocumentError,
  DocumentUnreadableError,
  type Dokumentformat,
  type TextExtractor,
} from '../../server/core/ports';
import { MAX_FILE_BYTES, MAX_TEXT_CHARS } from '../../shared/grenser';
import { KONTROLLTEKST, lagDocx, lagSkannetPdf, lagTekstPdf } from './kontrolldokumenter';

const signal = () => new AbortController().signal;
const docxBytes = (lengde = 16) => {
  const bytes = new Uint8Array(lengde);
  bytes.set([0x50, 0x4b, 0x03, 0x04]);
  return bytes;
};
const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);

const raattForslag = {
  tittel: { verdi: 'Skyteøvelse på Rena', status: 'ok' },
  ansvarsomrade: { verdi: '2. tropp', status: 'ok' },
  startdato: { verdi: '2026-04-14', status: 'ok' },
  sluttdato: { verdi: '2026-04-16', status: 'ok' },
  kategori: { verdi: 'Ø', status: 'usikker' },
  merknader: 'Møte for befal kl. 18.',
  kildeutdrag: ['Skyteøvelse på Rena 14.04.2026–16.04.2026.'],
};

function falskUttrekk(tekst: string | Error = KONTROLLTEKST.join('\n')) {
  return {
    trekkUt: vi.fn(async (_bytes: Uint8Array, _format: Dokumentformat) => {
      if (tekst instanceof Error) throw tekst;
      return tekst;
    }),
  } satisfies TextExtractor;
}

function falskLeverandor(svar: unknown = [raattForslag]) {
  return { analyser: vi.fn(async (_tekst: string, _signal: AbortSignal) => svar) } satisfies AnalysisProvider;
}

async function avvisning(promise: Promise<unknown>): Promise<string> {
  try {
    await promise;
  } catch (err) {
    if (err instanceof AnalyseAvvistError) return err.code;
    throw err;
  }
  throw new Error('Analysen skulle vært avvist');
}

describe('formatFraInnhold (AD-8)', () => {
  it('avgjør formatet bare ut fra de første bytene', () => {
    expect(formatFraInnhold(docxBytes())).toBe('docx');
    expect(formatFraInnhold(new TextEncoder().encode('%PDF-1.7\n'))).toBe('pdf');
    expect(formatFraInnhold(PNG)).toBeUndefined();
    expect(formatFraInnhold(new Uint8Array(0))).toBeUndefined();
    expect(formatFraInnhold(new TextEncoder().encode('P'))).toBeUndefined();
    expect(formatFraInnhold(new TextEncoder().encode('%PD'))).toBeUndefined();
    expect(formatFraInnhold(new TextEncoder().encode('pk..'))).toBeUndefined();
    expect(formatFraInnhold(new TextEncoder().encode(' %PDF'))).toBeUndefined();
  });
});

describe('analysepipelinen (AD-8)', () => {
  it('kjører hele kjeden og gir behandlede forslag', async () => {
    const uttrekk = falskUttrekk();
    const leverandor = falskLeverandor();
    const forslag = await createAnalyse({ textExtractor: uttrekk, analysisProvider: leverandor }).analyser(
      docxBytes(),
      signal(),
    );
    expect(uttrekk.trekkUt).toHaveBeenCalledWith(expect.any(Uint8Array), 'docx');
    expect(forslag).toHaveLength(1);
    expect(forslag[0]?.kildeutdrag).toEqual([
      { tekst: 'Skyteøvelse på Rena 14.04.2026–16.04.2026.', status: 'verifisert' },
    ]);
  });

  it('sender PDF til uttrekket som pdf', async () => {
    const uttrekk = falskUttrekk();
    await createAnalyse({ textExtractor: uttrekk, analysisProvider: falskLeverandor() }).analyser(
      new TextEncoder().encode('%PDF-1.4\n'),
      signal(),
    );
    expect(uttrekk.trekkUt).toHaveBeenCalledWith(expect.any(Uint8Array), 'pdf');
  });

  it('sender den rensede teksten (NFC, CRLF → \\n) til leverandøren', async () => {
    const leverandor = falskLeverandor([]);
    const s = signal();
    await createAnalyse({
      textExtractor: falskUttrekk('Linje én\r\nLinje to\rslutt'),
      analysisProvider: leverandor,
    }).analyser(docxBytes(), s);
    // The core adds its deadline to the signal (Story 4.2), so the provider gets its own signal.
    expect(leverandor.analyser).toHaveBeenCalledWith('Linje én\nLinje to\nslutt', expect.any(AbortSignal));
  });

  it('godtar 10 485 760 byte og avviser 10 485 761 med FILE_TOO_LARGE uten å lese dokumentet', async () => {
    const uttrekk = falskUttrekk();
    const leverandor = falskLeverandor();
    const analyse = createAnalyse({ textExtractor: uttrekk, analysisProvider: leverandor });

    await expect(analyse.analyser(docxBytes(MAX_FILE_BYTES), signal())).resolves.toHaveLength(1);
    expect(await avvisning(analyse.analyser(docxBytes(MAX_FILE_BYTES + 1), signal()))).toBe('FILE_TOO_LARGE');
    expect(uttrekk.trekkUt).toHaveBeenCalledTimes(1);
    expect(leverandor.analyser).toHaveBeenCalledTimes(1);
  });

  it('avviser for stor fil uavhengig av innhold, før formatet sjekkes', async () => {
    const stor = new Uint8Array(MAX_FILE_BYTES + 1);
    stor.set(PNG);
    const analyse = createAnalyse({ textExtractor: falskUttrekk(), analysisProvider: falskLeverandor() });
    expect(await avvisning(analyse.analyser(stor, signal()))).toBe('FILE_TOO_LARGE');
  });

  it('avviser ukjent format med UNSUPPORTED_FORMAT, og uttrekk og leverandør kalles ikke', async () => {
    for (const bytes of [PNG, new Uint8Array(0), new TextEncoder().encode('Ren tekst, ikke et dokument')]) {
      const uttrekk = falskUttrekk();
      const leverandor = falskLeverandor();
      const analyse = createAnalyse({ textExtractor: uttrekk, analysisProvider: leverandor });
      expect(await avvisning(analyse.analyser(bytes, signal()))).toBe('UNSUPPORTED_FORMAT');
      expect(uttrekk.trekkUt).not.toHaveBeenCalled();
      expect(leverandor.analyser).not.toHaveBeenCalled();
    }
  });

  it('slipper DocumentUnreadableError gjennom, og leverandøren kalles ikke', async () => {
    const leverandor = falskLeverandor();
    const analyse = createAnalyse({
      textExtractor: falskUttrekk(new DocumentUnreadableError()),
      analysisProvider: leverandor,
    });
    await expect(analyse.analyser(docxBytes(), signal())).rejects.toBeInstanceOf(DocumentUnreadableError);
    expect(leverandor.analyser).not.toHaveBeenCalled();
  });

  it('avviser tom tekst og bare hvitt rom med NO_TEXT, og leverandøren kalles ikke', async () => {
    // Also over the text limit: NO_TEXT comes before TEXT_TOO_LONG (AD-8; review of PR #10, P2).
    for (const tekst of ['', '   ', '\r\n\t \n', ' '.repeat(MAX_TEXT_CHARS + 1)]) {
      const leverandor = falskLeverandor();
      const analyse = createAnalyse({ textExtractor: falskUttrekk(tekst), analysisProvider: leverandor });
      expect(await avvisning(analyse.analyser(docxBytes(), signal()))).toBe('NO_TEXT');
      expect(leverandor.analyser).not.toHaveBeenCalled();
    }
  });

  it('godtar 100 000 kodepunkter i renset tekst og avviser 100 001 med TEXT_TOO_LONG', async () => {
    const leverandor = falskLeverandor([]);
    const lag = (tekst: string) => createAnalyse({ textExtractor: falskUttrekk(tekst), analysisProvider: leverandor });

    await expect(lag('a'.repeat(MAX_TEXT_CHARS)).analyser(docxBytes(), signal())).resolves.toEqual([]);
    // CRLF counts as one code point after rensTekst, and «e» + U+0301 as one after NFC.
    await expect(
      lag(`${'a'.repeat(MAX_TEXT_CHARS - 2)}\r\né`).analyser(docxBytes(), signal()),
    ).resolves.toEqual([]);
    // Code points, not UTF-16 units: 100 000 emoji (200 000 units) pass (review of PR #10, P1).
    await expect(lag('👍'.repeat(MAX_TEXT_CHARS)).analyser(docxBytes(), signal())).resolves.toEqual([]);
    expect(leverandor.analyser).toHaveBeenCalledTimes(3);

    expect(await avvisning(lag('a'.repeat(MAX_TEXT_CHARS + 1)).analyser(docxBytes(), signal()))).toBe(
      'TEXT_TOO_LONG',
    );
    expect(await avvisning(lag('👍'.repeat(MAX_TEXT_CHARS + 1)).analyser(docxBytes(), signal()))).toBe(
      'TEXT_TOO_LONG',
    );
    expect(leverandor.analyser).toHaveBeenCalledTimes(3);
  });

  it('slipper feil fra leverandøren og strukturkontrollen gjennom', async () => {
    const ukjent = createAnalyse({
      textExtractor: falskUttrekk(),
      analysisProvider: { analyser: () => Promise.reject(new DemoUnknownDocumentError()) },
    });
    await expect(ukjent.analyser(docxBytes(), signal())).rejects.toBeInstanceOf(DemoUnknownDocumentError);

    const ugyldig = createAnalyse({ textExtractor: falskUttrekk(), analysisProvider: falskLeverandor({ feil: 1 }) });
    await expect(ugyldig.analyser(docxBytes(), signal())).rejects.toBeInstanceOf(AnalysisFailedError);
  });

  it('gir et vellykket tomt resultat når leverandøren ikke finner aktiviteter (FR-19)', async () => {
    const analyse = createAnalyse({ textExtractor: falskUttrekk(), analysisProvider: falskLeverandor([]) });
    await expect(analyse.analyser(docxBytes(), signal())).resolves.toEqual([]);
  });
});

describe('sperren: én analyse om gangen (ANALYSIS_BUSY)', () => {
  function blokkerendeLeverandor() {
    let slipp!: () => void;
    const startet = vi.fn();
    const leverandor: AnalysisProvider = {
      analyser: async () => {
        startet();
        await new Promise<void>((resolve) => (slipp = resolve));
        return [raattForslag];
      },
    };
    return { leverandor, startet, slipp: () => slipp() };
  }

  it('avviser et nytt kall mens analysen pågår, og det første fullføres uendret', async () => {
    const { leverandor, startet, slipp } = blokkerendeLeverandor();
    const analyse = createAnalyse({ textExtractor: falskUttrekk(), analysisProvider: leverandor });

    const forste = analyse.analyser(docxBytes(), signal());
    await vi.waitFor(() => expect(startet).toHaveBeenCalled());
    expect(analyse.opptatt).toBe(true);

    expect(await avvisning(analyse.analyser(docxBytes(), signal()))).toBe('ANALYSIS_BUSY');
    // Even an invalid file gets ANALYSIS_BUSY while another analysis is running.
    expect(await avvisning(analyse.analyser(PNG, signal()))).toBe('ANALYSIS_BUSY');

    slipp();
    const forslag = await forste;
    expect(forslag).toHaveLength(1);
    expect(forslag[0]?.tittel).toEqual({ verdi: 'Skyteøvelse på Rena', status: 'ok' });
    expect(startet).toHaveBeenCalledTimes(1);
    expect(analyse.opptatt).toBe(false);
  });

  it('frigjøres etter en vellykket analyse og etter hver feil', async () => {
    const tilfeller: { navn: string; analyse: ReturnType<typeof createAnalyse>; bytes: Uint8Array; utfall: string }[] = [
      { navn: 'for stor', analyse: createAnalyse({ textExtractor: falskUttrekk(), analysisProvider: falskLeverandor() }), bytes: docxBytes(MAX_FILE_BYTES + 1), utfall: 'FILE_TOO_LARGE' },
      { navn: 'format', analyse: createAnalyse({ textExtractor: falskUttrekk(), analysisProvider: falskLeverandor() }), bytes: PNG, utfall: 'UNSUPPORTED_FORMAT' },
      { navn: 'uleselig', analyse: createAnalyse({ textExtractor: falskUttrekk(new DocumentUnreadableError()), analysisProvider: falskLeverandor() }), bytes: docxBytes(), utfall: 'DocumentUnreadableError' },
      { navn: 'tom', analyse: createAnalyse({ textExtractor: falskUttrekk(' '), analysisProvider: falskLeverandor() }), bytes: docxBytes(), utfall: 'NO_TEXT' },
      { navn: 'for lang', analyse: createAnalyse({ textExtractor: falskUttrekk('a'.repeat(MAX_TEXT_CHARS + 1)), analysisProvider: falskLeverandor() }), bytes: docxBytes(), utfall: 'TEXT_TOO_LONG' },
      { navn: 'strukturfeil', analyse: createAnalyse({ textExtractor: falskUttrekk(), analysisProvider: falskLeverandor('ikke en liste') }), bytes: docxBytes(), utfall: 'AnalysisFailedError' },
      { navn: 'leverandørfeil', analyse: createAnalyse({ textExtractor: falskUttrekk(), analysisProvider: { analyser: () => Promise.reject(new Error('uventet')) } }), bytes: docxBytes(), utfall: 'Error' },
      { navn: 'vellykket', analyse: createAnalyse({ textExtractor: falskUttrekk(), analysisProvider: falskLeverandor() }), bytes: docxBytes(), utfall: 'ok' },
    ];
    for (const { navn, analyse, bytes, utfall } of tilfeller) {
      const faktisk = await analyse.analyser(bytes, signal()).then(
        () => 'ok',
        (err: unknown) => (err instanceof AnalyseAvvistError ? err.code : (err as Error).name),
      );
      expect(faktisk, navn).toBe(utfall);
      expect(analyse.opptatt, navn).toBe(false);
    }
  });

  it('frigjøres også når uttrekket kaster noe uventet synkront', async () => {
    const analyse = createAnalyse({
      textExtractor: {
        trekkUt: () => {
          throw new TypeError('synkron feil');
        },
      },
      analysisProvider: falskLeverandor(),
    });
    await expect(analyse.analyser(docxBytes(), signal())).rejects.toBeInstanceOf(TypeError);
    expect(analyse.opptatt).toBe(false);
  });
});

describe('pipelinen med ekte tekstuttrekk', () => {
  const ekte = () => createAnalyse({ textExtractor: createTextExtractor(), analysisProvider: falskLeverandor([]) });

  it('gir NO_TEXT for en skannet PDF uten tekstlag', async () => {
    expect(await avvisning(ekte().analyser(lagSkannetPdf(), signal()))).toBe('NO_TEXT');
  });

  it('gir DOCUMENT_UNREADABLE for en .docx avkortet midt i filen', async () => {
    const docx = lagDocx();
    await expect(ekte().analyser(docx.subarray(0, Math.floor(docx.length / 2)), signal())).rejects.toBeInstanceOf(
      DocumentUnreadableError,
    );
  });

  it('analyserer en gyldig .docx og en tekstbasert PDF', async () => {
    await expect(ekte().analyser(lagDocx(), signal())).resolves.toEqual([]);
    await expect(ekte().analyser(lagTekstPdf(), signal())).resolves.toEqual([]);
  });
});
