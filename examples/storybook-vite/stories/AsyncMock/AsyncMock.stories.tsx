import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { clearMock, createMock, getMock } from 'storybook-addon-vite-mock';
import { AsyncMock } from './AsyncMock';
import { fetchUser } from './fetchUser';

const meta: Meta<typeof AsyncMock> = {
  component: AsyncMock,
  tags: ['autodocs'],
  parameters: {
    a11y: {
      test: 'error',
    },
  },
};
export default meta;

export const Original: StoryObj<typeof AsyncMock> = {
  args: { userId: 7 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Load User' }));
    await waitFor(() => {
      expect(canvas.getByRole('status')).toHaveTextContent('User: Original User 7 (#7)');
    });
  },
};

export const ResolvedAndClearMock: StoryObj<typeof AsyncMock> = {
  args: { userId: 42 },
  parameters: {
    moduleMock: {
      mock: () => {
        const mock = createMock(fetchUser);
        mock.mockResolvedValue({ id: 42, name: 'Mocked Alice' });
        return [mock];
      },
    },
  },
  play: async ({ canvasElement, parameters }) => {
    const canvas = within(canvasElement);
    const mock = getMock(parameters, fetchUser);

    await userEvent.click(canvas.getByRole('button', { name: 'Load User' }));
    await waitFor(() => {
      expect(canvas.getByRole('status')).toHaveTextContent('User: Mocked Alice (#42)');
    });
    expect(mock).toHaveBeenCalledTimes(1);
    expect(mock).toHaveBeenCalledWith(42);

    // clearMock clears call history while keeping mockResolvedValue implementation
    clearMock(parameters);
    expect(mock).toHaveBeenCalledTimes(0);

    await userEvent.click(canvas.getByRole('button', { name: 'Load User' }));
    await waitFor(() => {
      expect(mock).toHaveBeenCalledTimes(1);
      expect(canvas.getByRole('status')).toHaveTextContent('User: Mocked Alice (#42)');
    });
  },
};

export const Rejected: StoryObj<typeof AsyncMock> = {
  args: { userId: 99 },
  parameters: {
    moduleMock: {
      mock: () => {
        const mock = createMock(fetchUser);
        mock.mockRejectedValue(new Error('Network timeout'));
        return [mock];
      },
    },
  },
  play: async ({ canvasElement, parameters }) => {
    const canvas = within(canvasElement);
    const mock = getMock(parameters, fetchUser);

    await userEvent.click(canvas.getByRole('button', { name: 'Load User' }));
    await waitFor(() => {
      expect(canvas.getByRole('alert')).toHaveTextContent('Error: Network timeout');
    });
    expect(mock).toHaveBeenCalledWith(99);
  },
};
