import { useState } from 'react';
import { JSONTree } from 'react-json-tree';
import { AddonPanel } from 'storybook/internal/components';
import type { Addon_RenderOptions } from 'storybook/internal/types';
import { addons, types, useChannel } from 'storybook/manager-api';
import type { MockInstance } from 'storybook/test';
import { useJsonTreeTheme } from '../jsonTreeTheme.js';
import { ADDON_ID, TAB_ID } from './types.js';

const Panel = () => {
  const [mocks, setMocks] = useState<[string, MockInstance['mock']][] | undefined>(undefined);
  const { treeTheme, headingColor, borderColor } = useJsonTreeTheme();
  useChannel({
    [ADDON_ID]: (mocks) => {
      setMocks(mocks);
    },
  });

  return (
    <div>
      {mocks?.map(([name, mock], index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: mock names may not be unique across entries
        <div key={`${name}-${index}`}>
          <div style={{ padding: '4px 4px 0', color: headingColor, fontWeight: 600 }}>{name}</div>
          <div style={{ padding: '0 4px', marginTop: '-4px' }}>
            <JSONTree data={mock} theme={treeTheme} invertTheme={false} />
          </div>
          <hr style={{ border: 0, borderTop: `1px solid ${borderColor}` }} />
        </div>
      ))}
    </div>
  );
};

const render = ({ active }: Partial<Addon_RenderOptions>) => (
  <AddonPanel active={!!active}>
    <Panel />
  </AddonPanel>
);

const Title = () => {
  const [count, setCount] = useState(0);
  useChannel({
    [ADDON_ID]: (mocks: unknown[]) => {
      setCount(mocks ? mocks.length : 0);
    },
  });
  return <>Mocks{count ? `(${count})` : ''}</>;
};

addons.register(ADDON_ID, () => {
  addons.add(TAB_ID, {
    type: types.PANEL,
    title: Title,
    render,
  });
});
