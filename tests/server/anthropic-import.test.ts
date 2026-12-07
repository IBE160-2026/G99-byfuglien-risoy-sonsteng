/** Story 4.1 (AD-9): only server/adapters/anthropic/ imports the Anthropic SDK. */
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const repoRoot = path.resolve(import.meta.dirname, '../..');
const IMPORT = /(?:from\s+|import\s*\(\s*|require\s*\(\s*|import\s+)['"]@anthropic-ai\//;

function kildefiler(mappe: string): string[] {
  return readdirSync(path.join(repoRoot, mappe), { recursive: true, encoding: 'utf8' })
    .filter((fil) => /\.(ts|tsx|mts|cts|js|jsx|mjs|cjs)$/.test(fil))
    .map((fil) => path.posix.join(mappe, fil.split(path.sep).join('/')));
}

describe('Anthropic-SDK-en', () => {
  it('importeres bare av Anthropic-adapteren', () => {
    const importerer = ['server', 'shared', 'client/src', 'scripts']
      .flatMap(kildefiler)
      .filter((fil) => IMPORT.test(readFileSync(path.join(repoRoot, fil), 'utf8')));
    expect(importerer).toEqual(['server/adapters/anthropic/index.ts']);
  });
});
