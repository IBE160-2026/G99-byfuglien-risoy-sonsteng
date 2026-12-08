/**
 * AD-13, NFR-9 (Story 4.3): content from documents and model answers is
 * rendered as text. The client may not use any API that reads a string as HTML
 * or code.
 */
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const FORBUDT =
  /\b(?:dangerouslySetInnerHTML|innerHTML|outerHTML|insertAdjacentHTML|createContextualFragment|setHTMLUnsafe|parseHTMLUnsafe|srcdoc)\b|\bdocument\.write(?:ln)?\b|\beval\s*\(|\bnew\s+Function\b/i;

/** Case-sensitive: `function (` is ordinary code, `Function(` and a string given to a timer are not. */
const FORBUDT_KODE = /\bDOMParser\b|\bFunction\s*\(|\bset(?:Timeout|Interval)\s*\(\s*["'`]/;
const forbudt = (linje: string) => FORBUDT.test(linje) || FORBUDT_KODE.test(linje);

const clientDir = path.resolve(import.meta.dirname, '../../client');

function kildefiler(mappe: string): string[] {
  return readdirSync(mappe, { withFileTypes: true }).flatMap((f) => {
    if (f.name === 'dist' || f.name === 'node_modules') return [];
    const sti = path.join(mappe, f.name);
    if (f.isDirectory()) return kildefiler(sti);
    return /\.([cm]?[tj]sx?|html|svg)$/.test(f.name) ? [sti] : [];
  });
}

describe('client/ viser innhold bare som tekst', () => {
  it('bruker ingen API-er som tolker en streng som HTML eller kode', () => {
    const filer = kildefiler(clientDir);
    expect(filer.map((f) => path.basename(f))).toEqual(expect.arrayContaining(['App.tsx', 'index.html']));
    const treff = filer.flatMap((fil) =>
      readFileSync(fil, 'utf8')
        .split('\n')
        .flatMap((linje, i) => (forbudt(linje) ? [`${path.relative(clientDir, fil)}:${i + 1}`] : [])),
    );
    expect(treff).toEqual([]);
  });

  it.each([
    '<div dangerouslySetInnerHTML={{ __html: tekst }} />',
    'element.innerHTML = tekst',
    'element.insertAdjacentHTML("beforeend", tekst)',
    'document.write(tekst)',
    '<iframe srcDoc={tekst} />',
    'eval(tekst)',
    'new Function(tekst)',
    'Function(tekst)()',
    'setTimeout("alert(1)", 0)',
    'new DOMParser().parseFromString(tekst, "text/html")',
  ])('søket fanger %s', (linje) => {
    expect(forbudt(linje)).toBe(true);
  });

  it.each(['function vis() {}', 'setTimeout(() => lukk(), 0)'])('søket lar vanlig kode stå: %s', (linje) => {
    expect(forbudt(linje)).toBe(false);
  });
});
