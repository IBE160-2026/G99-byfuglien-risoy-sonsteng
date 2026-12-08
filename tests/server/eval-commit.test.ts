/** The report names the code it measured (Story 4.4). */
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { lesCommit } from '../../scripts/eval/commit';

describe('lesCommit', () => {
  it('gir commit-hashen i repoet, eventuelt merket med ulagrede endringer', () => {
    expect(lesCommit(path.resolve(import.meta.dirname, '../..'))).toMatch(/^[0-9a-f]{40}( \(med ulagrede endringer\))?$/);
  });

  it('gir «ukjent» utenfor et git-repo', () => {
    const mappe = mkdtempSync(path.join(tmpdir(), 'eval-commit-'));
    try {
      expect(lesCommit(mappe)).toBe('ukjent');
    } finally {
      rmSync(mappe, { recursive: true, force: true });
    }
  });
});
