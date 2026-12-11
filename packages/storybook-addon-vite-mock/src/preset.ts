import path from 'node:path';
import type { ViteFinal } from '@storybook/builder-vite';
import type { Options } from 'storybook/internal/types';
import type { AddonOptions } from './types.js';
import { viteMockPlugin } from './vite-plugin/index.js';

const IGNORED_ID_PATTERNS = [
  /[\\/]axe-core[\\/]/,
  /[\\/]node_modules[\\/](?:@storybook[\\/]|storybook[\\/]|@vitest[\\/]|vitest[\\/]|vite-plugin-storybook|storybook-addon-vite-mock[\\/])/,
  /[\\/]node_modules[\\/]\.pnpm[\\/](?:@storybook\+|storybook@|@vitest\+|vitest@|vite-plugin-storybook|storybook-addon-vite-mock@)/,
];

export const viteFinal: ViteFinal = async (config, options) => {
  const o = options as Options & AddonOptions;
  const { mergeConfig } = await import('vite');
  return mergeConfig(config, {
    optimizeDeps: {
      include: ['storybook/internal/core-events'],
    },
    plugins: [
      viteMockPlugin({
        include: o.include,
        exclude: ({ id, code }) => {
          if (IGNORED_ID_PATTERNS.some((pattern) => pattern.test(id))) {
            return true;
          }
          const basename = path.basename(id);
          if (basename.startsWith('@storybook') || basename.startsWith('storybook')) {
            return true;
          }
          const exclude =
            code
              .split('\n')
              .some((line) =>
                [
                  '// node_modules/.cache',
                  '// node_modules/storybook-addon-vite-mock',
                  '// node_modules/@storybook',
                  '// node_modules/storybook@',
                  '// node_modules/.pnpm/storybook-addon-vite-mock',
                  '// node_modules/.pnpm/@storybook',
                  '// node_modules/.pnpm/storybook@',
                  '// node_modules/.pnpm/vite-plugin-storybook',
                ].find((v) => line.startsWith(v))
              ) || Boolean(o.exclude?.({ id, code }));
          return exclude;
        },
        excludeFromAst: o.excludeFromAst,
        debugPath: o.debugPath,
      }),
    ],
  });
};
