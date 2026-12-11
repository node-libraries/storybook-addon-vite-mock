import { usePathname } from 'next/navigation';
import type React from 'react';
import { formatLabel } from './formatLabel';

export type Csf4MockProps = {
  prefix?: string;
  onAction?: (label: string) => void;
};

export const Csf4Mock: React.FC<Csf4MockProps> = ({ prefix = 'Route', onAction }) => {
  const pathname = usePathname() ?? '/';
  const label = formatLabel(prefix, pathname);

  return (
    <section aria-label="CSF 4 integration">
      <h2>CSF 4 &amp; Plugin Integration</h2>
      <p data-testid="formatted-label">{label}</p>
      <button type="button" onClick={() => onAction?.(label)}>
        Trigger Action
      </button>
    </section>
  );
};
