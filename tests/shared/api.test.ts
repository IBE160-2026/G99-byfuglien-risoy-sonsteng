import { describe, expect, it } from 'vitest';
import { Aktivitetsforslag, AnalyzeResponse, FeilSvar, FILNAVN_HEADER, StatusSvar } from '../../shared/api';

describe('shared/api', () => {
  it('StatusSvar accepts { demoMode } and rejects unknown fields', () => {
    expect(StatusSvar.parse({ demoMode: true })).toEqual({ demoMode: true });
    expect(() => StatusSvar.parse({ demoMode: 'true' })).toThrow();
    expect(() => StatusSvar.parse({ demoMode: false, ekstra: 1 })).toThrow();
  });

  it('FeilSvar requires a known code and a message, details is optional', () => {
    expect(FeilSvar.parse({ code: 'NOT_FOUND', message: 'Fant ikke.' })).toEqual({
      code: 'NOT_FOUND',
      message: 'Fant ikke.',
    });
    expect(FeilSvar.parse({ code: 'VALIDATION_FAILED', message: 'Feil.', details: [1] }).details).toEqual([1]);
    expect(() => FeilSvar.parse({ code: 'UKJENT', message: 'x' })).toThrow();
    // Story 3.1: codes for unreadable documents and unknown demo documents (spine › Feilkoder).
    expect(FeilSvar.parse({ code: 'DOCUMENT_UNREADABLE', message: 'x' }).code).toBe('DOCUMENT_UNREADABLE');
    expect(FeilSvar.parse({ code: 'DEMO_UNKNOWN_DOCUMENT', message: 'x' }).code).toBe('DEMO_UNKNOWN_DOCUMENT');
    expect(() => FeilSvar.parse({ code: 'NOT_FOUND', message: '' })).toThrow();
  });

  it('FeilSvar accepts ANALYSIS_FAILED (Story 3.2, spine › Feilkoder)', () => {
    expect(FeilSvar.parse({ code: 'ANALYSIS_FAILED', message: 'x' }).code).toBe('ANALYSIS_FAILED');
  });

  describe('Aktivitetsforslag (AD-16, Story 3.2)', () => {
    const gyldig = {
      id: 1,
      tittel: { verdi: 'Skyteøvelse', status: 'ok' },
      ansvarsomrade: { verdi: '', status: 'manglende' },
      startdato: { verdi: '2026-04-14', status: 'usikker' },
      sluttdato: { verdi: '2026-04-12', status: 'ugyldig' },
      kategori: { verdi: 'Ø', status: 'ok' },
      merknader: { verdi: '', status: 'ok' },
      kildeutdrag: [
        { tekst: 'Skyteøvelse på Rena', status: 'verifisert' },
        { tekst: 'Annet', status: 'ikke verifisert' },
      ],
    };

    it('accepts every field with verdi and status, and excerpts with their own status', () => {
      expect(Aktivitetsforslag.parse(gyldig)).toEqual(gyldig);
      expect(Aktivitetsforslag.parse({ ...gyldig, kildeutdrag: [] }).kildeutdrag).toEqual([]);
    });

    it('rejects unknown fields, unknown statuses and a non-positive id', () => {
      expect(() => Aktivitetsforslag.parse({ ...gyldig, ekstra: 1 })).toThrow();
      expect(() => Aktivitetsforslag.parse({ ...gyldig, tittel: { verdi: 'x', status: 'feil' } })).toThrow();
      expect(() => Aktivitetsforslag.parse({ ...gyldig, tittel: { verdi: 'x', status: 'ok', ekstra: 1 } })).toThrow();
      expect(() =>
        Aktivitetsforslag.parse({ ...gyldig, kildeutdrag: [{ tekst: 'x', status: 'bekreftet' }] }),
      ).toThrow();
      expect(() => Aktivitetsforslag.parse({ ...gyldig, id: 0 })).toThrow();
      const { merknader: _, ...utenMerknader } = gyldig;
      expect(() => Aktivitetsforslag.parse(utenMerknader)).toThrow();
    });
  });
  describe('AnalyzeResponse (AD-17, Story 3.3a)', () => {
    it('accepts { demoMode, forslag } and an empty list, rejects unknown fields', () => {
      expect(AnalyzeResponse.parse({ demoMode: true, forslag: [] })).toEqual({ demoMode: true, forslag: [] });
      expect(() => AnalyzeResponse.parse({ demoMode: true })).toThrow();
      expect(() => AnalyzeResponse.parse({ demoMode: false, forslag: [], ekstra: 1 })).toThrow();
      expect(() => AnalyzeResponse.parse({ demoMode: false, forslag: [{ id: 1 }] })).toThrow();
    });

    it('has a header name for the file name (lower case, display only)', () => {
      expect(FILNAVN_HEADER).toMatch(/^x-[a-z-]+$/);
    });
  });
});
