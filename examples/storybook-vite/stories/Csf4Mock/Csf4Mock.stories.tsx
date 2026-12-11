import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { createMock, getMock, render } from 'storybook-addon-vite-mock';
import preview from '../../.storybook/preview';
import { Csf4Mock } from './Csf4Mock';
import { formatLabel } from './formatLabel';

const meta = preview.meta({
  component: Csf4Mock,
  tags: ['autodocs'],
  args: {
    prefix: 'Path',
    onAction: fn(),
  },
  parameters: {
    a11y: {
      test: 'error',
    },
    nextjs: {
      appDirectory: true,
      navigation: {
        pathname: '/dashboard',
      },
    },
  },
});

export const Default = meta.story({
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    expect(canvas.getByTestId('formatted-label')).toHaveTextContent('Path: /dashboard');
    await userEvent.click(canvas.getByRole('button', { name: 'Trigger Action' }));
    expect(args.onAction).toHaveBeenCalledWith('Path: /dashboard');
  },
});

export const WithModuleMock = meta.story({
  parameters: {
    moduleMock: {
      mock: () => {
        const mock = createMock(formatLabel);
        mock.mockReturnValue('Mocked CSF4 Route');
        return [mock];
      },
    },
  },
  play: async ({ args, canvasElement, parameters }) => {
    const canvas = within(canvasElement);
    const mock = getMock(parameters, formatLabel);

    expect(canvas.getByTestId('formatted-label')).toHaveTextContent('Mocked CSF4 Route');
    expect(mock).toHaveBeenCalledWith('Path', '/dashboard');

    mock.mockReturnValue('Updated CSF4 Route');
    render(parameters);

    await waitFor(() => {
      expect(canvas.getByTestId('formatted-label')).toHaveTextContent('Updated CSF4 Route');
    });

    await userEvent.click(canvas.getByRole('button', { name: 'Trigger Action' }));
    expect(args.onAction).toHaveBeenCalledWith('Updated CSF4 Route');
  },
});
