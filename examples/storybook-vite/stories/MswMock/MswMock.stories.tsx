import { HttpResponse, http } from 'msw';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { createMock, getMock } from 'storybook-addon-vite-mock';
import preview from '../../.storybook/preview';
import { formatGreeting } from './formatGreeting';
import { MswMock } from './MswMock';

const meta = preview.meta({
  component: MswMock,
  tags: ['autodocs'],
  parameters: {
    a11y: {
      test: 'error',
    },
  },
});

export const MswOnly = meta.story({
  beforeEach: ({ msw }) => {
    msw.use(
      http.get('/api/profile', () => {
        return HttpResponse.json({ name: 'Alice' });
      })
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Fetch Profile' }));
    await waitFor(() => {
      expect(canvas.getByRole('status')).toHaveTextContent('Hello, Alice!');
    });
  },
});

export const MswAndModuleMock = meta.story({
  parameters: {
    moduleMock: {
      mock: () => {
        const mock = createMock(formatGreeting);
        mock.mockImplementation((name) => `Mocked greeting for ${name}`);
        return [mock];
      },
    },
  },
  beforeEach: ({ msw }) => {
    msw.use(
      http.get('/api/profile', () => {
        return HttpResponse.json({ name: 'Bob' });
      })
    );
  },
  play: async ({ canvasElement, parameters }) => {
    const canvas = within(canvasElement);
    const mock = getMock(parameters, formatGreeting);

    await userEvent.click(canvas.getByRole('button', { name: 'Fetch Profile' }));
    await waitFor(() => {
      expect(canvas.getByRole('status')).toHaveTextContent('Mocked greeting for Bob');
    });
    expect(mock).toHaveBeenCalledWith('Bob');
  },
});
