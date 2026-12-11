import addonA11y from "@storybook/addon-a11y";
import addonDocs from "@storybook/addon-docs";
import { definePreview } from "@storybook/nextjs-vite";
import addonViteMock from "storybook-addon-vite-mock";

export default definePreview({
  addons: [addonDocs(), addonA11y(), addonViteMock()],
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
});
