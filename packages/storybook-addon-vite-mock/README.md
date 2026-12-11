# storybook-addon-vite-mock

[![npm](https://img.shields.io/npm/v/storybook-addon-vite-mock)](https://www.npmjs.com/package/storybook-addon-vite-mock)
[![license](https://img.shields.io/npm/l/storybook-addon-vite-mock)](https://www.npmjs.com/package/storybook-addon-vite-mock)
[![downloads](https://img.shields.io/npm/dw/storybook-addon-vite-mock)](https://www.npmjs.com/package/storybook-addon-vite-mock)
[![Ask DeepWiki](https://deepwiki.com/badge.svg)](https://deepwiki.com/node-libraries/storybook-addon-vite-mock)

Provides module mocking functionality like `jest.mock` on Storybook@11 with Vite.

![](https://raw.githubusercontent.com/ReactLibraries/storybook-addon-module-mock/master/document/image/image01.png)  
![](https://raw.githubusercontent.com/ReactLibraries/storybook-addon-module-mock/master/document/image/image02.png)

## Features

- **Module Mocking for Vite**: Mock imported functions and modules in Storybook without external runners.
- **CSF 4 Type-Safe Support**: Built-in `definePreviewAddon` export for Storybook 11 CSF 4 (`definePreview`).
- **Dynamic Interaction**: Change mock values and trigger re-renders dynamically inside `play` functions.
- **Original Implementation Access**: Call original implementations with `getOriginal()`.
- **Addon Panels (Light & Dark Mode)**: Inspect mock calls in the "Mocks" panel and DOM accessibility metadata in the "Node info" panel.

## Confirmed Frameworks

- `@storybook/react-vite`
- `@storybook/nextjs-vite`

## Installation & Setup

### 1. Install

```bash
npm i -D storybook-addon-vite-mock
# or
pnpm add -D storybook-addon-vite-mock
```

### 2. Add to `.storybook/main.ts`

Only works if Vite is used as the Storybook builder.

```ts
import type { StorybookConfig } from '@storybook/react-vite';
// or import type { StorybookConfig } from '@storybook/nextjs-vite';

const config: StorybookConfig = {
  stories: ['../stories/**/*.mdx', '../stories/**/*.stories.@(js|jsx|mjs|ts|tsx)'],
  addons: [
    '@storybook/addon-docs',
    'storybook-addon-vite-mock',
  ],
  framework: {
    name: '@storybook/react-vite', // or '@storybook/nextjs-vite'
    options: {},
  },
};
export default config;
```

### 3. CSF 4 `definePreview` setup in `.storybook/preview.ts`

```ts
import addonDocs from '@storybook/addon-docs';
import { definePreview } from '@storybook/react-vite';
// or import { definePreview } from '@storybook/nextjs-vite';
import addonViteMock from 'storybook-addon-vite-mock';

export default definePreview({
  addons: [
    addonDocs(),
    addonViteMock(),
    // Disable Node info mousemove listener if not needed:
    // addonViteMock({ nodeInfo: false }),
  ],
});
```

## Addon Options

```ts
addons: [
  {
    name: 'storybook-addon-vite-mock',
    options: {
      // Optional: restrict transformation to matching files (string, RegExp, array, or function)
      // include: [/\/src\//],
      exclude: [/\.stories\./],
      // Optional: control mocking of node_modules (true | false | (string | RegExp)[])
      // mockNodeModules: ['react'],
      // Optional: additional package names/prefixes to exclude
      // ignoredPackages: ['heavy-vendor-lib'],
      // Optional: AST-based exclusion
      // excludeFromAst: ({ id, code, ast }) => false,
      // Optional: dump transformed files for debugging
      // debugPath: 'tmp',
    },
  },
]
```

## Usage Example

```tsx
import { expect, within } from 'storybook/test';
import { createMock, getMock, render } from 'storybook-addon-vite-mock';
import preview from '../.storybook/preview';
import { GreetingComponent } from './GreetingComponent';
import { getGreeting } from './api';

const meta = preview.meta({
  component: GreetingComponent,
  parameters: {
    moduleMock: {
      mock: () => {
        const mockFn = createMock(getGreeting);
        mockFn.mockReturnValue('Hello, Mocked World!');
        return [mockFn];
      },
    },
  },
});

export const CustomGreeting = meta.story({
  play: async ({ canvasElement, parameters }) => {
    const mockFn = getMock(parameters, getGreeting);
    mockFn.mockReturnValue('Welcome to Storybook!');
    render(parameters);

    const canvas = within(canvasElement);
    expect(canvas.getByText('Welcome to Storybook!')).toBeInTheDocument();
  },
});
```

## API Reference

| Function / Type | Description |
| :--- | :--- |
| `createMock(fn)` | Creates a mock function for the target import and tracks its calls in the Storybook Mocks panel. |
| `getMock(parameters, fn)` | Retrieves the mock instance corresponding to `fn` from story `parameters`. |
| `getOriginal(fn)` | Retrieves the unmocked, original implementation of the function. |
| `render(parameters, args?)` | Forces a re-render of the story component, optionally with updated `args`. |
| `resetMock(parameters)` | Calls `mockReset()` on all mocks registered for the current story. |
| `clearMock(parameters)` | Calls `mockClear()` on all mocks registered for the current story. |
| `AddonOptions` | Type definition for plugin options (`include`, `exclude`, `excludeFromAst`, `mockNodeModules`, `ignoredPackages`, `debugPath`). |
| `PreviewAddonOptions` | Type definition for CSF 4 preview addon options (`nodeInfo`). |

## Samples & Demo

- **Sample Code**: https://github.com/node-libraries/storybook-addon-vite-mock/tree/master/examples/storybook-vite
- **Online Demo**: https://node-libraries.github.io/storybook-addon-vite-mock/
