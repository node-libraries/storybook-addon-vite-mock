import addonA11y from '@storybook/addon-a11y';
import addonDocs from '@storybook/addon-docs';
import { definePreview } from '@storybook/nextjs-vite';
import addonMsw, { type MswApi } from 'msw-storybook-addon';
import addonViteMock from 'storybook-addon-vite-mock';

let mswWorkerPromise: Promise<MswApi> | undefined;

const setupMsw = (): Promise<MswApi> => {
  mswWorkerPromise ??= (async () => {
    const { setupWorker } = await import('msw/browser');
    const worker = setupWorker();
    await worker.start({
      quiet: true,
      onUnhandledRequest: 'bypass',
    });
    return worker;
  })();
  return mswWorkerPromise;
};

export default definePreview({
  addons: [addonDocs(), addonA11y(), addonMsw(setupMsw), addonViteMock()],
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
});
