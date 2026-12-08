/** Which code a report was measured on, so a run can be checked afterwards. */
import { execFileSync } from 'node:child_process';

function git(rot: string, ...args: string[]): string {
  return execFileSync('git', ['-C', rot, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
}

/** HEAD's hash, marked when tracked files have unsaved changes; «ukjent» without git. */
export function lesCommit(rot: string): string {
  try {
    const hash = git(rot, 'rev-parse', 'HEAD');
    // Untracked files are left out, so earlier reports do not mark the next one.
    const endret = git(rot, 'status', '--porcelain', '--untracked-files=no') !== '';
    return endret ? `${hash} (med ulagrede endringer)` : hash;
  } catch {
    return 'ukjent';
  }
}
