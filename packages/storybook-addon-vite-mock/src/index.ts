import { definePreviewAddon } from 'storybook/internal/csf';
import { MockDecorator, parameters } from './addons/ModuleMock/MockDecorator.js';
import type { moduleMock } from './addons/ModuleMock/types.js';
import { NodeInfoDecorator } from './addons/NodeInfo/NodeInfoDecorator.js';

export * from './addons/ModuleMock/types.js';
export * from './mocks/index.js';
export * from './types.js';

export type ViteMockTypes = {
  parameters: {
    moduleMock?: moduleMock;
    nodeInfo?: {
      disable?: boolean;
    };
  };
};

export type PreviewAddonOptions = {
  nodeInfo?: boolean;
};

export default (options?: PreviewAddonOptions) =>
  definePreviewAddon<ViteMockTypes>({
    decorators: options?.nodeInfo === false ? [MockDecorator] : [MockDecorator, NodeInfoDecorator],
    parameters,
  });
