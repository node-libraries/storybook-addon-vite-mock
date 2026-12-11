import type { Program } from 'acorn';
import type { FilterPattern, ModuleFilter } from './vite-plugin/filter.js';

export type { FilterFunction, FilterPattern, ModuleFilter } from './vite-plugin/filter.js';

export type AddonOptions = {
  include?: ModuleFilter;
  exclude?: ModuleFilter;
  excludeFromAst?: ({
    id,
    code,
    ast,
  }: {
    id: string;
    code: string;
    ast: Program;
  }) => boolean | undefined;
  /**
   * Controls whether modules inside `node_modules` are eligible for mocking.
   * - `true` (default): allow mocking `node_modules` (excluding Storybook/Vite internals and addons)
   * - `false`: exclude all `node_modules`
   * - `FilterPattern[]`: only allow matching packages/patterns under `node_modules`
   */
  mockNodeModules?: boolean | FilterPattern[];
  /**
   * Additional package names or prefixes to exclude from transformation.
   */
  ignoredPackages?: string[];
  debugPath?: string;
};
