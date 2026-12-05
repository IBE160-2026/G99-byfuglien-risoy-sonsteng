import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const packageJson = JSON.parse(
  readFileSync(path.resolve(import.meta.dirname, '../../package.json'), 'utf8'),
) as { scripts?: Record<string, string> };

describe('npm run demo (C-3, AD-10)', () => {
  const demo = packageJson.scripts?.demo ?? '';

  it('finnes og starter serveren med --demo', () => {
    expect(demo).toMatch(/server\/main\.ts --demo\b/);
  });

  it('laster aldri .env (ingen --env-file eller --env-file-if-exists)', () => {
    expect(demo).not.toMatch(/--env-file/);
    expect(demo).not.toMatch(/\.env\b/);
    expect(demo).not.toMatch(/dotenv/);
  });
});
