import type { ViteFinal } from '@storybook/builder-vite';
import type { Options } from 'storybook/internal/types';
import type { AddonOptions } from './types.js';
import { extractPackageName } from './vite-plugin/filter.js';
import { viteMockPlugin } from './vite-plugin/index.js';

const collectStorybookPackages = async (options: Options): Promise<string[]> => {
  const packages: string[] = [];
  try {
    const [addons, framework] = await Promise.all([
      options.presets.apply<unknown[]>('addons', []).catch(() => []),
      options.presets.apply<unknown>('framework', undefined).catch(() => undefined),
    ]);
    for (const entry of [...(Array.isArray(addons) ? addons : []), framework]) {
      const pkg = extractPackageName(entry);
      if (pkg) packages.push(pkg);
    }
  } catch {
    // Fall back to default ignored packages when presets are unavailable
  }
  return packages;
};

export const viteFinal: ViteFinal = async (config, options) => {
  const o = options as Options & AddonOptions;
  const { mergeConfig } = await import('vite');
  const storybookPackages = await collectStorybookPackages(options);

  return mergeConfig(config, {
    optimizeDeps: {
      include: ['storybook/internal/core-events'],
    },
    plugins: [
      viteMockPlugin({
        include: o.include,
        exclude: o.exclude,
        excludeFromAst: o.excludeFromAst,
        mockNodeModules: o.mockNodeModules,
        ignoredPackages: [...storybookPackages, ...(o.ignoredPackages ?? [])],
        debugPath: o.debugPath,
      }),
    ],
  });
};
