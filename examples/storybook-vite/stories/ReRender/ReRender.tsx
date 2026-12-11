import type { FC } from 'react';
import { getMessage } from './message';

type Props = Record<string, never>;

/**
 * ReRender
 */
export const ReRender: FC<Props> = () => {
  const value = getMessage();
  return <div>{value}</div>;
};
