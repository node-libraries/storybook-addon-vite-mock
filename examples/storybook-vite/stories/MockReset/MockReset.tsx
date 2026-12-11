import type { FC } from 'react';
import { action1, action2 } from './action';

type Props = Record<string, never>;

/**
 * MockReset
 */
export const MockReset: FC<Props> = () => {
  return (
    <div>
      <button type="button" onClick={action1}>
        Button1
      </button>
      <button type="button" onClick={action2}>
        Button2
      </button>
    </div>
  );
};
