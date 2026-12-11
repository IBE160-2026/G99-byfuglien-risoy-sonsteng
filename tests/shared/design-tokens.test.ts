import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Checks client/src/styles/global.css against the DESIGN.md frontmatter
 * (AD-15, UX-DR1–UX-DR3) and package.json against AD-15 (no UI library).
 */
const repoRoot = path.resolve(import.meta.dirname, '../..');
const designFile = path.join(
  repoRoot,
  '_bmad-output/planning-artifacts/ux-designs/ux-G99-byfuglien-risoy-sonsteng-2026-11-02/DESIGN.md',
);
const css = readFileSync(path.join(repoRoot, 'client/src/styles/global.css'), 'utf8');

/** Minimal reader for the frontmatter blocks we need (two-level YAML maps). */
function readFrontmatter(): Record<string, Record<string, Record<string, string> | string>> {
  const text = readFileSync(designFile, 'utf8');
  const frontmatter = text.split(/^---$/m)[1] ?? '';
  const result: Record<string, Record<string, Record<string, string> | string>> = {};
  let section: string | undefined;
  let entry: string | undefined;
  const unquote = (value: string) => value.trim().replace(/^'(.*)'$/, '$1');
  for (const line of frontmatter.split('\n')) {
    const top = /^([\w-]+):\s*$/.exec(line);
    if (top?.[1]) {
      section = top[1];
      result[section] = {};
      entry = undefined;
      continue;
    }
    if (/^\S/.test(line)) {
      section = undefined;
      continue;
    }
    if (!section) continue;
    const sectionMap = result[section]!;
    const level1 = /^ {2}'?([\w-]+)'?:\s*(.*)$/.exec(line);
    if (level1?.[1]) {
      entry = level1[1];
      sectionMap[entry] = level1[2] ? unquote(level1[2]) : {};
      continue;
    }
    const level2 = /^ {4}([\w-]+):\s*(.+)$/.exec(line);
    if (level2?.[1] && level2[2] && entry) {
      const target = sectionMap[entry];
      if (typeof target === 'object') target[level2[1]] = unquote(level2[2]);
    }
  }
  return result;
}

/** Matches `name:` only as a whole custom property name (not `--color-secondary-text` for `--color-text`). */
function definitionPattern(name: string, flags = ''): RegExp {
  return new RegExp(`(?<![\\w-])${name.replace(/-/g, '\\-')}:\\s*([^;]+);`, flags);
}

function cssVar(name: string): string | undefined {
  return definitionPattern(name).exec(css)?.[1]?.trim();
}

function definitions(name: string): number {
  return css.match(definitionPattern(name, 'g'))?.length ?? 0;
}

const design = readFrontmatter();

describe('design tokens in global.css', () => {
  it('reads the token sections from DESIGN.md', () => {
    expect(Object.keys(design.colors ?? {}).length).toBeGreaterThanOrEqual(16);
    expect(Object.keys(design.typography ?? {})).toHaveLength(8);
    expect(Object.keys(design.rounded ?? {})).toEqual(['full', 'lg', 'md']);
    expect(Object.keys(design.spacing ?? {}).length).toBeGreaterThan(0);
  });

  it('defines every colour token once with the same value', () => {
    for (const [name, value] of Object.entries(design.colors ?? {})) {
      const variable = `--color-${name}`;
      expect(definitions(variable), variable).toBe(1);
      expect(cssVar(variable)?.toUpperCase(), variable).toBe(String(value).toUpperCase());
    }
  });

  it('defines every typography style once with size, weight and line height', () => {
    for (const [name, style] of Object.entries(design.typography ?? {})) {
      if (typeof style !== 'object') throw new Error(`typography.${name} mangler felt`);
      const variable = `--font-${name}`;
      expect(definitions(variable), variable).toBe(1);
      expect(cssVar(variable), variable).toBe(
        `${style.fontWeight} ${style.fontSize}/${style.lineHeight} var(--font-family)`,
      );
    }
  });

  it('uses the system font stack from DESIGN.md and no web font', () => {
    const stacks = new Set(
      Object.values(design.typography ?? {}).map((style) => (typeof style === 'object' ? style.fontFamily : '')),
    );
    expect(stacks.size).toBe(1);
    expect(cssVar('--font-family')).toBe([...stacks][0]);
    expect(css).not.toMatch(/@font-face|@import|fonts\.googleapis/);
  });

  it('defines the rounding and spacing tokens once with the same value', () => {
    for (const [name, value] of Object.entries(design.rounded ?? {})) {
      expect(definitions(`--radius-${name}`)).toBe(1);
      expect(cssVar(`--radius-${name}`)).toBe(value);
    }
    for (const [name, value] of Object.entries(design.spacing ?? {})) {
      expect(definitions(`--space-${name}`)).toBe(1);
      expect(cssVar(`--space-${name}`)).toBe(value);
    }
  });

  it('uses the focus colour only in the :focus-visible rule (3 px ring, 3 px white offset)', () => {
    expect(css.match(/var\(--color-focus\)/g)).toHaveLength(1);
    expect(css.match(/#C75000/gi)).toHaveLength(1);
    const focusRule = /:focus-visible\s*\{([^}]*)\}/.exec(css)?.[1] ?? '';
    expect(focusRule).toContain('outline: 3px solid var(--color-focus)');
    expect(focusRule).toContain('outline-offset: 3px');
    expect(focusRule).toContain('var(--color-focus-offset)');
  });

  it('has no hard-coded colours outside the token definitions', () => {
    const withoutTokens = css.replace(/--color-[\w-]+:\s*#[0-9a-f]{6};/gi, '');
    expect(withoutTokens).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    expect(withoutTokens).not.toMatch(/\brgba?\(|\bhsla?\(/);
  });

  it('has light mode only', () => {
    expect(css).toContain('color-scheme: light');
    expect(css).not.toContain('prefers-color-scheme');
  });

  it('uses tabular numbers', () => {
    expect(css).toContain('font-variant-numeric: tabular-nums');
  });

  it('has shared primary and secondary button styles of at least 44 px', () => {
    const rule = (selector: string) =>
      new RegExp(`${selector.replace(/[.-]/g, '\\$&')}\\s*\\{([^}]*)\\}`).exec(css)?.[1] ?? '';
    expect(rule('.button')).toContain('min-height: var(--space-target-min)');
    expect(rule('.button')).toContain('border-radius: var(--radius-full)');
    expect(rule('.button--primary')).toContain('background: var(--color-primary)');
    expect(rule('.button--primary')).toContain('color: var(--color-on-primary)');
    expect(rule('.button--secondary')).toContain('background: var(--color-secondary-bg)');
    expect(rule('.button--secondary')).toContain('border-color: var(--color-secondary-line)');
    expect(rule('.button')).toContain('border: 2px solid');
  });

  it('has the status tokens and button variants of Story 3.11 (UX-04, UX-06), built on tokens only', () => {
    expect(cssVar('--color-status-approved-text')).toBe('#0F5C2E');
    expect(cssVar('--color-status-rejected-text')).toBe('#9F141A');
    expect(cssVar('--color-status-pending-text')).toBe('#525252');
    const rule = (selector: string) =>
      new RegExp(`${selector.replace(/[.-]/g, '\\$&')}\\s*\\{([^}]*)\\}`).exec(css)?.[1] ?? '';
    expect(rule('.button--bekreft')).toContain('background: var(--color-status-approved-text)');
    expect(rule('.button--bekreft')).toContain('color: var(--color-on-primary)');
    expect(rule('.button--avvis')).toContain('color: var(--color-status-rejected-text)');
    expect(rule('.button--avvis')).toContain('border-color: var(--color-status-rejected-text)');
  });
});

describe('dependencies (AD-15)', () => {
  it('installs no component or UI library', () => {
    const pkg = JSON.parse(readFileSync(path.join(repoRoot, 'package.json'), 'utf8')) as {
      dependencies?: Record<string, string>;
      devDependencies?: Record<string, string>;
    };
    const names = Object.keys({ ...pkg.dependencies, ...pkg.devDependencies });
    const uiLibraries =
      /^(@mui\/|@chakra-ui\/|antd$|@mantine\/|react-bootstrap$|bootstrap$|tailwindcss$|@radix-ui\/|@headlessui\/|@fluentui\/|primereact$|semantic-ui|styled-components$|@emotion\/)/;
    expect(names.filter((name) => uiLibraries.test(name))).toEqual([]);
  });
});

describe('client/index.html', () => {
  it('declares Norwegian Bokmål, light mode and the working title', () => {
    const html = readFileSync(path.join(repoRoot, 'client/index.html'), 'utf8');
    expect(html).toContain('<html lang="nb">');
    expect(html).toContain('<meta name="color-scheme" content="light" />');
    expect(html).toContain('<title>Årshjul (arbeidstittel)</title>');
  });
});
