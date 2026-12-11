import { definePreviewAddon } from 'storybook/internal/csf';
import type { moduleMock } from './addons/ModuleMock/types.js';
import * as addonAnnotations from './preview.js';

export * from './addons/ModuleMock/types.js';
export * from './mocks/index.js';
export * from './types.js';

export type ViteMockTypes = {
  parameters: {
    moduleMock?: moduleMock;
  };
};

export default () => definePreviewAddon<ViteMockTypes>(addonAnnotations);
