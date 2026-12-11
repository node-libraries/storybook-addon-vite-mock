import type { Mock } from 'storybook/test';

export const ADDON_ID = 'storybook-addon-vite-mock';
export const TAB_ID = `${ADDON_ID}/tab`;

export type ModuleType<T> = {
  __module: T;
  __event?: () => void;
  __name: string;
};
export type Mocks = (Mock & ModuleType<unknown>)[];
// biome-ignore lint/suspicious/noExplicitAny: generic function constraint requires any
export type ModuleMock<T extends (...args: any[]) => any> = Mock<T> & ModuleType<T>;
export type moduleMockParameter = {
  moduleMock: {
    mock?: () => Mocks | Mocks[number];
    mocks?: Mocks;
    render: (args?: { [key: string]: unknown }) => void;
  };
};

export type moduleMock = Pick<moduleMockParameter['moduleMock'], 'mock'>;
