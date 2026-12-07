import { describe, expect, it } from 'vitest';
import { ConfigError, parseConfig } from '../../server/config';

describe('parseConfig', () => {
  it('uses the defaults without flags or environment variables', () => {
    expect(parseConfig([], {})).toEqual({ demoMode: false, port: 3000, dataFile: 'data/plan.json' });
  });

  it('turns on demo mode with --demo', () => {
    expect(parseConfig(['--demo'], {}).demoMode).toBe(true);
  });

  it.each(['true', '1'])('turns on demo mode with DEMO_MODE=%s', (value) => {
    expect(parseConfig([], { DEMO_MODE: value }).demoMode).toBe(true);
  });

  it.each(['false', '0', 'yes', 'TRUE', 'on', ''])('keeps normal mode with DEMO_MODE=%j', (value) => {
    expect(parseConfig([], { DEMO_MODE: value }).demoMode).toBe(false);
  });

  it('reads PORT and DATA_FILE', () => {
    expect(parseConfig([], { PORT: '4321', DATA_FILE: '/tmp/plan.json' })).toMatchObject({
      port: 4321,
      dataFile: '/tmp/plan.json',
    });
  });

  it('reads the API key and the model in normal mode (Story 4.1)', () => {
    expect(parseConfig([], { ANTHROPIC_API_KEY: ' fiktiv-nokkel ', ANTHROPIC_MODEL: 'fiktiv-modell' })).toMatchObject({
      anthropicApiKey: 'fiktiv-nokkel',
      anthropicModel: 'fiktiv-modell',
    });
  });

  it('has no default model, and treats empty key and model as unset', () => {
    const config = parseConfig([], { ANTHROPIC_API_KEY: '', ANTHROPIC_MODEL: '  ' });
    expect(config.anthropicApiKey).toBeUndefined();
    expect(config.anthropicModel).toBeUndefined();
  });

  it.each([[['--demo'], {}], [[], { DEMO_MODE: 'true' }]])('reads neither key nor model in demo mode', (argv, env) => {
    const config = parseConfig(argv, { ...env, ANTHROPIC_API_KEY: 'fiktiv-nokkel', ANTHROPIC_MODEL: 'fiktiv-modell' });
    expect(config).toEqual({ demoMode: true, port: 3000, dataFile: 'data/plan.json' });
    expect(Object.keys(config)).toEqual(['demoMode', 'port', 'dataFile']);
  });

  it('treats empty values from a copied .env.example as unset', () => {
    expect(parseConfig([], { PORT: '', DATA_FILE: '', DEMO_MODE: '' })).toEqual({
      demoMode: false,
      port: 3000,
      dataFile: 'data/plan.json',
    });
  });

  it.each(['abc', '-1', '70000', '30.5'])('rejects PORT=%s with a Norwegian message', (value) => {
    expect(() => parseConfig([], { PORT: value })).toThrow(ConfigError);
    expect(() => parseConfig([], { PORT: value })).toThrow(/PORT har ugyldig verdi/);
  });
});
