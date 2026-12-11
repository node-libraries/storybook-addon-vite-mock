import path from 'node:path';

export type FilterPattern = string | RegExp;
export type FilterFunction = ({ id, code }: { id: string; code: string }) => boolean | undefined;
export type ModuleFilter = FilterPattern | FilterPattern[] | FilterFunction;

export const DEFAULT_IGNORED_PACKAGES: readonly string[] = [
  '@vitejs',
  'vite-plugin-',
  '@storybook',
  'storybook',
  '@vitest',
  'vitest',
  'storybook-addon-vite-mock',
  'axe-core',
  'msw',
  'msw-storybook-addon',
];

const escapeRegExp = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Extracts an npm package name (e.g. `@scope/pkg` or `pkg`) from an addon/framework entry
 * or resolved `node_modules` path. Returns `undefined` for local project paths.
 */
export function extractPackageName(entry: unknown): string | undefined {
  const raw =
    typeof entry === 'string'
      ? entry
      : entry && typeof entry === 'object' && 'name' in entry && typeof entry.name === 'string'
        ? entry.name
        : undefined;

  if (!raw) return undefined;

  const normalized = raw.replaceAll('\\', '/');
  const nodeModulesMatch = normalized.match(
    /(?:^|\/)node_modules\/(?:\.pnpm\/[^/]+\/node_modules\/)?([^/]+(?:\/[^/]+)?)/
  );
  const candidate = nodeModulesMatch ? nodeModulesMatch[1] : normalized;

  if (candidate.startsWith('.') || candidate.startsWith('/') || /^[A-Za-z]:\//.test(candidate)) {
    return undefined;
  }

  const parts = candidate.split('/');
  if (candidate.startsWith('@') && parts.length >= 2) {
    return `${parts[0]}/${parts[1]}`;
  }
  return parts[0] || undefined;
}

/**
 * Compiles a list of package names / prefixes into fast matchers for:
 * - resolved module IDs (npm/yarn/pnpm layouts)
 * - pre-bundled Vite comment markers (`// node_modules/...`)
 * - cache chunk basenames (e.g. `@storybook`, `storybook`)
 */
export function createPackageMatcher(packages: readonly string[]) {
  const unique = Array.from(new Set(packages.filter(Boolean)));
  if (unique.length === 0) {
    return () => false;
  }

  const npmAlternation = unique
    .map((pkg) => (pkg.endsWith('-') ? escapeRegExp(pkg) : `${escapeRegExp(pkg)}(?:[\\\\/@]|$)`))
    .join('|');
  const pnpmAlternation = unique
    .map((pkg) => {
      const escaped = escapeRegExp(pkg.replace('/', '+'));
      return pkg.endsWith('-') ? escaped : `${escaped}(?:[@+\\\\/]|$)`;
    })
    .join('|');

  const idPattern = new RegExp(
    `[\\\\/]node_modules[\\\\/](?:${npmAlternation}|\\.pnpm[\\\\/](?:${pnpmAlternation}))`
  );
  const commentPattern = new RegExp(
    `^\\/\\/ (?:.*\\/)?node_modules\\/(?:\\.cache|(?:${npmAlternation})|\\.pnpm\\/(?:${pnpmAlternation}))`,
    'm'
  );

  return ({ id, code }: { id: string; code: string }): boolean => {
    if (idPattern.test(id)) return true;
    const basename = path.basename(id);
    if (basename.startsWith('@storybook') || basename.startsWith('storybook')) {
      return true;
    }
    return commentPattern.test(code);
  };
}

/**
 * Evaluates a user-supplied filter (string, RegExp, array of patterns, or callback).
 */
export function matchesFilter(
  filter: ModuleFilter | undefined,
  args: { id: string; code: string }
): boolean {
  if (!filter) return false;
  if (typeof filter === 'function') {
    return Boolean(filter(args));
  }
  const patterns = Array.isArray(filter) ? filter : [filter];
  return patterns.some((pattern) =>
    typeof pattern === 'string' ? args.id.includes(pattern) : pattern.test(args.id)
  );
}

const NODE_MODULES_PATTERN = /[\\/]node_modules[\\/]/;

/**
 * Checks whether a module under `node_modules` should be excluded based on `mockNodeModules`.
 * - `true` / `undefined`: allow (default, backward compatible)
 * - `false`: exclude all `node_modules`
 * - `FilterPattern[]`: only allow `node_modules` matching at least one pattern/package name
 */
export function isExcludedByNodeModulesPolicy(
  mockNodeModules: boolean | FilterPattern[] | undefined,
  args: { id: string; code: string }
): boolean {
  if (mockNodeModules === undefined || mockNodeModules === true) {
    return false;
  }
  if (!NODE_MODULES_PATTERN.test(args.id)) {
    return false;
  }
  if (mockNodeModules === false) {
    return true;
  }
  const allowed = mockNodeModules.some((pattern) => {
    if (typeof pattern !== 'string') {
      return pattern.test(args.id);
    }
    const escaped = escapeRegExp(pattern);
    const pnpmEscaped = escapeRegExp(pattern.replace('/', '+'));
    const pkgRegex = new RegExp(
      `[\\\\/]node_modules[\\\\/](?:${escaped}(?:[\\\\/@]|$)|\\.pnpm[\\\\/]${pnpmEscaped}(?:[@+\\\\/]|$))`
    );
    if (pkgRegex.test(args.id)) return true;
    // Also match Vite pre-bundled deps cache chunks by package name or embedded comment
    const basename = path.basename(args.id);
    const cachePrefix = pattern.replace('/', '_');
    if (basename === `${cachePrefix}.js` || basename.startsWith(`${cachePrefix}_`)) {
      return true;
    }
    const commentRegex = new RegExp(
      `^\\/\\/ (?:.*\\/)?node_modules\\/(?:${escaped}(?:[\\/@]|$)|\\.pnpm\\/${pnpmEscaped}(?:[@+\\/]|$))`,
      'm'
    );
    return commentRegex.test(args.code);
  });
  return !allowed;
}
