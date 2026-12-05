/**
 * Story 3.3a: error codes and Norwegian messages for document analysis
 * (spine › Feilkoder, NFR-4, FR-20). Client and server use the same texts.
 */
import { describe, expect, it } from 'vitest';
import { ANALYSEMELDINGER, FEILKODER } from '../../shared/feilkoder';
import { MAX_FILE_BYTES, MAX_TEXT_CHARS } from '../../shared/grenser';

const DEMO_SETNING = 'Demo-modus finnes for støttede testdokumenter.';
const FOR_STORT = 'Dokumentet er for stort til å behandles. Velg et mindre dokument.';
const KAN_IKKE_LESES =
  'Dokumentet kan ikke leses. Skannede PDF-er og bilder støttes ikke. Bruk .docx eller tekstbasert PDF.';

describe('feilkoder for analysen (Story 3.3a)', () => {
  it('har de nye kodene fra spinen', () => {
    for (const kode of [
      'FILE_TOO_LARGE',
      'UNSUPPORTED_FORMAT',
      'NO_TEXT',
      'TEXT_TOO_LONG',
      'ANALYSIS_BUSY',
      'MODEL_NOT_CONFIGURED',
    ] as const) {
      expect(FEILKODER).toContain(kode);
    }
  });

  it('har én melding for hver analysekode', () => {
    expect(Object.keys(ANALYSEMELDINGER).sort()).toEqual(
      [
        'ANALYSIS_BUSY',
        'ANALYSIS_FAILED',
        'DEMO_UNKNOWN_DOCUMENT',
        'DOCUMENT_UNREADABLE',
        'FILE_TOO_LARGE',
        'MODEL_NOT_CONFIGURED',
        'NO_TEXT',
        'TEXT_TOO_LONG',
        'UNSUPPORTED_FORMAT',
      ].sort(),
    );
  });

  it('bruker de faste tekstene fra storyen', () => {
    expect(ANALYSEMELDINGER.FILE_TOO_LARGE).toBe(FOR_STORT);
    expect(ANALYSEMELDINGER.TEXT_TOO_LONG).toBe(FOR_STORT);
    expect(ANALYSEMELDINGER.UNSUPPORTED_FORMAT).toBe(KAN_IKKE_LESES);
    expect(ANALYSEMELDINGER.DOCUMENT_UNREADABLE).toBe(KAN_IKKE_LESES);
    expect(ANALYSEMELDINGER.NO_TEXT).toBe(KAN_IKKE_LESES);
    expect(ANALYSEMELDINGER.ANALYSIS_FAILED).toBe(
      'Analysen kunne ikke gjennomføres. Språkmodellen svarte ikke eller ga et ugyldig svar. Planen er uendret. Demo-modus finnes for støttede testdokumenter.',
    );
  });

  it('MODEL_NOT_CONFIGURED nevner modell, API-nøkkel og README, sier at planen er uendret og slutter med demo-setningen', () => {
    const melding = ANALYSEMELDINGER.MODEL_NOT_CONFIGURED;
    expect(melding).toMatch(/språkmodellen ikke er satt opp/);
    expect(melding).toMatch(/README/);
    expect(melding).toMatch(/modell og API-nøkkel/);
    expect(melding).toMatch(/Planen er uendret\./);
    expect(melding.endsWith(DEMO_SETNING)).toBe(true);
  });

  it('DEMO_UNKNOWN_DOCUMENT sier at dokumentet ikke er et testdokument, at ingen forslag er laget og at planen er uendret', () => {
    const melding = ANALYSEMELDINGER.DEMO_UNKNOWN_DOCUMENT;
    expect(melding).toMatch(/ikke et støttet testdokument/);
    expect(melding).toMatch(/demo-modus/i);
    expect(melding).toMatch(/[Ii]ngen forslag/);
    expect(melding).toMatch(/[Pp]lanen er uendret/);
  });

  it('ANALYSIS_BUSY sier at en annen analyse pågår og at brukeren kan prøve igjen', () => {
    const melding = ANALYSEMELDINGER.ANALYSIS_BUSY;
    expect(melding).toMatch(/annen analyse pågår/);
    expect(melding).toMatch(/prøv igjen/i);
  });

  it('bare ANALYSIS_FAILED og MODEL_NOT_CONFIGURED har setningen om demo-modus (ANALYSIS_TIMEOUT kommer i Epic 4)', () => {
    const medSetning = Object.entries(ANALYSEMELDINGER)
      .filter(([, melding]) => melding.includes(DEMO_SETNING))
      .map(([kode]) => kode)
      .sort();
    expect(medSetning).toEqual(['ANALYSIS_FAILED', 'MODEL_NOT_CONFIGURED']);
  });

  it('ingen melding er bare en teknisk kode eller nevner en kode', () => {
    for (const melding of Object.values(ANALYSEMELDINGER)) {
      expect(melding).not.toMatch(/\b[A-Z]+_[A-Z_]+\b/);
      expect(melding.length).toBeGreaterThan(30);
      expect(melding).toMatch(/\.$/);
    }
  });
});

describe('grenser for analysen (AD-12)', () => {
  it('MAX_FILE_BYTES er 10 MiB og MAX_TEXT_CHARS er 100 000', () => {
    expect(MAX_FILE_BYTES).toBe(10_485_760);
    expect(MAX_TEXT_CHARS).toBe(100_000);
  });
});
