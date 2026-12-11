import { type FC, useState } from 'react';
import { getMessage } from './message';

type Props = Record<string, never>;

/**
 * LibHook
 */
export const LibHook: FC<Props> = () => {
  const [, reload] = useState({});
  const value = getMessage();
  return (
    <div>
      <button type="button" onClick={() => reload({})}>
        {value}
      </button>
    </div>
  );
};
