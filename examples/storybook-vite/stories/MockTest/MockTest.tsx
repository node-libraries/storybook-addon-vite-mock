import { type FC, useMemo, useState } from 'react';

type Props = Record<string, never>;

/**
 * MockTest
 */
export const MockTest: FC<Props> = () => {
  const [, reload] = useState({});
  const value = useMemo(() => {
    return 'Before';
  }, []);
  return (
    <div>
      <button type="button" onClick={() => reload({})}>
        {value}
      </button>
    </div>
  );
};
