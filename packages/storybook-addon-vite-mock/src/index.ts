import { definePreviewAddon } from 'storybook/internal/csf';
import * as addonAnnotations from './preview.js';
import type { moduleMock } from './addons/ModuleMock/types.js';

export * from './types.js';
export * from './addons/ModuleMock/types.js';
export * from './mocks/index.js';

export type ViteMockTypes = {
  parameters: {
    moduleMock?: moduleMock;
  };
};

export default () => definePreviewAddon<ViteMockTypes>(addonAnnotations);

