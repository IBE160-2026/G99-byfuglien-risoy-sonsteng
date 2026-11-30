import { describe, expect, it } from 'vitest';
import { FeilSvar, StatusSvar } from '../../shared/api';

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
    expect(() => FeilSvar.parse({ code: 'NOT_FOUND', message: '' })).toThrow();
  });
});
