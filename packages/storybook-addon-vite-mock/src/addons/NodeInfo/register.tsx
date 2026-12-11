import { useState } from 'react';
import { JSONTree } from 'react-json-tree';
import { AddonPanel } from 'storybook/internal/components';
import type { Addon_RenderOptions } from 'storybook/internal/types';
import { addons, types, useChannel } from 'storybook/manager-api';
import { useJsonTreeTheme } from '../jsonTreeTheme.js';
import { ADDON_ID, type NodeInfo, TAB_ID } from './types.js';

let nextItemId = 0;

const Panel = () => {
  const [items, setItems] = useState<{ id: number; info: NodeInfo }[]>([]);
  const { treeTheme, borderColor } = useJsonTreeTheme();
  useChannel({
    [ADDON_ID]: (info: NodeInfo) => {
      setItems((prev) => [{ id: ++nextItemId, info }, ...prev].slice(0, 100));
    },
  });

  return (
    <div>
      {items.map(({ id, info }) => (
        <div key={id}>
          <div style={{ padding: '0 4px', marginTop: '-4px' }}>
            <JSONTree data={info} theme={treeTheme} invertTheme={false} />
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

addons.register(ADDON_ID, () => {
  const addPanel = () =>
    addons.add(TAB_ID, {
      type: types.PANEL,
      title: 'Node info',
      render,
    });
  addPanel();
});
