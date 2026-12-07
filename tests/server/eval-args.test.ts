/**
 * Story 4.4: arguments and environment of `npm run eval`. No key, no network.
 */
import { describe, expect, it } from 'vitest';
import { kontrollerMiljo, lesArgumenter } from '../../scripts/eval/args';

describe('lesArgumenter', () => {
  it('har --runs 5 som standard (testplan §3), og ingen priser', () => {
    expect(lesArgumenter([])).toEqual({ runs: 5 });
  });

  it('leser --runs som eget argument og med =', () => {
    expect(lesArgumenter(['--runs', '3'])).toEqual({ runs: 3 });
    expect(lesArgumenter(['--runs=2'])).toEqual({ runs: 2 });
  });

  it.each(['0', '-1', '2.5', 'abc', '51', ''])('avviser --runs %j med norsk melding', (verdi) => {
    const r = lesArgumenter(['--runs', verdi]);
    expect(r).toHaveProperty('feil');
    expect((r as { feil: string }).feil).toMatch(/--runs/);
  });

  it('avviser --runs uten verdi', () => {
    expect(lesArgumenter(['--runs'])).toHaveProperty('feil');
  });

  it('leser prisene per million tokens, også med komma som desimaltegn', () => {
    expect(lesArgumenter(['--pris-inn', '2', '--pris-ut', '10'])).toEqual({ runs: 5, prisInn: 2, prisUt: 10 });
    expect(lesArgumenter(['--pris-inn=0,1', '--pris-ut=0,5'])).toEqual({ runs: 5, prisInn: 0.1, prisUt: 0.5 });
  });

  it('krever begge prisene eller ingen av dem', () => {
    for (const argv of [['--pris-inn', '2'], ['--pris-ut', '10']]) {
      const r = lesArgumenter(argv);
      expect((r as { feil: string }).feil).toMatch(/--pris-inn/);
      expect((r as { feil: string }).feil).toMatch(/--pris-ut/);
    }
  });

  it.each([['-1'], ['abc'], ['']])('avviser pris %j', (verdi) => {
    expect(lesArgumenter(['--pris-inn', verdi, '--pris-ut', '1'])).toHaveProperty('feil');
  });

  it('avviser ukjente flagg og løse argumenter', () => {
    expect(lesArgumenter(['--runs', '3', '--demo'])).toHaveProperty('feil');
    expect(lesArgumenter(['TEST-01'])).toHaveProperty('feil');
  });
});

describe('--sjekk-fasit', () => {
  it('leses uten verdi', () => {
    expect(lesArgumenter(['--sjekk-fasit'])).toEqual({ runs: 5, sjekkFasit: true });
  });

  it('avvises med en verdi', () => {
    expect(lesArgumenter(['--sjekk-fasit=nei'])).toHaveProperty('feil');
  });
});

describe('kontrollerMiljo', () => {
  it('godtar nøkkel og modell og gir dem videre', () => {
    expect(kontrollerMiljo({ ANTHROPIC_API_KEY: 'fiktiv-nokkel', ANTHROPIC_MODEL: 'fiktiv-modell' })).toEqual({
      apiKey: 'fiktiv-nokkel',
      model: 'fiktiv-modell',
    });
  });

  it('sier hva som mangler, med navnene på variablene', () => {
    const r = kontrollerMiljo({});
    expect(r).toMatchObject({ mangler: ['ANTHROPIC_API_KEY', 'ANTHROPIC_MODEL'] });
    expect((r as { melding: string }).melding).toContain('ANTHROPIC_API_KEY');
    expect((r as { melding: string }).melding).toContain('ANTHROPIC_MODEL');
  });

  it('teller en tom eller blank verdi som manglende', () => {
    expect(kontrollerMiljo({ ANTHROPIC_API_KEY: '  ', ANTHROPIC_MODEL: '' })).toMatchObject({
      mangler: ['ANTHROPIC_API_KEY', 'ANTHROPIC_MODEL'],
    });
  });

  it('nevner aldri verdien av nøkkelen i meldingen', () => {
    const r = kontrollerMiljo({ ANTHROPIC_API_KEY: 'sk-HEMMELIG-VERDI' }) as { mangler: string[]; melding: string };
    expect(r.mangler).toEqual(['ANTHROPIC_MODEL']);
    expect(r.melding).not.toContain('sk-HEMMELIG-VERDI');
  });

  it('har ingen standardmodell', () => {
    expect(kontrollerMiljo({ ANTHROPIC_API_KEY: 'x' })).toHaveProperty('mangler');
  });
});
