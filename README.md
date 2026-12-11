# storybook-addon-vite-mock

[![npm](https://img.shields.io/npm/v/storybook-addon-vite-mock)](https://www.npmjs.com/package/storybook-addon-vite-mock)
[![license](https://img.shields.io/npm/l/storybook-addon-vite-mock)](https://www.npmjs.com/package/storybook-addon-vite-mock)
[![downloads](https://img.shields.io/npm/dw/storybook-addon-vite-mock)](https://www.npmjs.com/package/storybook-addon-vite-mock)

Provides module mocking functionality like `jest.mock` on Storybook@11 with Vite.

![](https://raw.githubusercontent.com/ReactLibraries/storybook-addon-module-mock/master/document/image/image01.png)  
![](https://raw.githubusercontent.com/ReactLibraries/storybook-addon-module-mock/master/document/image/image02.png)

## Features

- **Module Mocking for Vite**: Mock imported functions and modules in Storybook without external runners.
- **Dynamic Interaction**: Change mock values and trigger re-renders dynamically inside `play` functions.
- **Original Implementation Access**: Call original implementations with `getOriginal()`.
- **Addon Panel**: Inspect mock calls, arguments, and return values in the Storybook "Mocks" panel.
- **Accessibility Inspection**: Built-in "Node info" panel to inspect DOM roles and accessibility metadata.

---

## Installation & Setup

### 1. Install

```bash
npm i -D storybook-addon-vite-mock
# or
pnpm add -D storybook-addon-vite-mock
# or
yarn add -D storybook-addon-vite-mock
```

### 2. Add to `.storybook/main.ts`

Only works if Vite is used in the Builder.

```ts
import type { StorybookConfig } from '@storybook/react-vite';
// or import type { StorybookConfig } from '@storybook/nextjs-vite';

const config: StorybookConfig = {
  stories: ['../stories/**/*.stories.@(js|jsx|mjs|ts|tsx)'],
  addons: [
    'storybook-addon-vite-mock', // Add addon here
  ],
  framework: {
    name: '@storybook/react-vite', // or '@storybook/nextjs-vite'
    options: {},
  },
};

export default config;
```

### 3. (Optional) CSF 4 `definePreview` setup in `.storybook/preview.ts`

For type-safe CSF 4 configuration in Storybook 11, register the preview addon in `.storybook/preview.ts` (include any other preview addons you use, such as `@storybook/addon-docs`):

```ts
import addonDocs from '@storybook/addon-docs';
import { definePreview } from '@storybook/react-vite';
// or import { definePreview } from '@storybook/nextjs-vite';
import addonViteMock from 'storybook-addon-vite-mock';

export default definePreview({
  addons: [
    addonDocs(),
    addonViteMock(),
    // Disable the Node info mousemove tracker if not needed:
    // addonViteMock({ nodeInfo: false }),
  ],
});
```

---

## Usage

### Basic Example

Mock an imported function (`getGreeting`) in story `parameters`:

```tsx
import type { Meta, StoryObj } from '@storybook/react';
import { createMock, getMock, render } from 'storybook-addon-vite-mock';
import { GreetingComponent } from './GreetingComponent';
import { getGreeting } from './api';

const meta: Meta<typeof GreetingComponent> = {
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
};
export default meta;

export const Default: StoryObj<typeof GreetingComponent> = {};

export const CustomGreeting: StoryObj<typeof GreetingComponent> = {
  play: async ({ parameters }) => {
    // Retrieve mock instance and alter its return value
    const mockFn = getMock(parameters, getGreeting);
    mockFn.mockReturnValue('Welcome to Storybook!');

    // Re-render the story component with the new mock value
    render(parameters);
  },
};
```

---

### Call Original Implementation

Use `getOriginal` to retain or inspect original function behavior:

```tsx
import { createMock, getOriginal } from 'storybook-addon-vite-mock';
import { calculateTotal } from './calculator';

export const FallbackToOriginal: StoryObj = {
  parameters: {
    moduleMock: {
      mock: () => {
        const mock = createMock(calculateTotal);
        mock.mockImplementation((...args) => {
          const originalValue = getOriginal(calculateTotal)(...args);
          return originalValue > 100 ? 100 : originalValue;
        });
        return [mock];
      },
    },
  },
};
```

---

### Re-render with Updated Args

Pass updated args to `render()` to test interactive prop updates:

```tsx
import { getMock, render } from 'storybook-addon-vite-mock';

export const Interactive: StoryObj = {
  play: async ({ parameters }) => {
    const mock = getMock(parameters, someFn);
    mock.mockReturnValue('Updated Value');

    // Trigger re-render with new args
    render(parameters, { status: 'success' });
  },
};
```

---

## Addon Options

Customize exclude rules or enable debug AST dumps in `.storybook/main.ts`:

```ts
addons: [
  {
    name: 'storybook-addon-vite-mock',
    options: {
      // Optional: restrict transformation to matching files (string, RegExp, array, or function)
      // include: [/\/src\//],
      // Exclude files matching specific paths (string, RegExp, array, or function)
      exclude: [/\.stories\./],
      // Optional: control mocking of node_modules (true | false | (string | RegExp)[])
      // mockNodeModules: ['react'],
      // Optional: additional package names/prefixes to exclude
      // ignoredPackages: ['heavy-vendor-lib'],
      // Optional AST-based exclusion
      excludeFromAst: ({ id, code, ast }) => {
        return false;
      },
      // Optional debug directory to output transformed files
      // debugPath: 'tmp',
    },
  },
]
```

---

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

---

## Samples & Demo

- **Sample Code**: [examples/storybook-vite](examples/storybook-vite)
- **Online Demo**: <https://node-libraries.github.io/storybook-addon-vite-mock/>

---

## Monorepo Development

```bash
# Install dependencies
pnpm install

# Build addon package
pnpm build

# Start addon watch build & Storybook dev server simultaneously
pnpm dev

# Run Storybook dev server
pnpm storybook

# Run Storybook tests with Vitest (@storybook/addon-vitest)
pnpm test

# Run Biome lint & format check across packages
pnpm lint
```