import React, { useState } from 'react';
import { JSONTree } from 'react-json-tree';
import { AddonPanel } from 'storybook/internal/components';
import type { Addon_RenderOptions } from 'storybook/internal/types';
import { addons, types, useChannel } from 'storybook/manager-api';
import { ADDON_ID, type NodeInfo, TAB_ID } from './types.js';

const theme = {
  scheme: 'custom',
  base00: '#ffffff',
  base01: '#aeb8c4',
  base02: '#9b9b9b',
  base03: '#9b9a9a',
  base04: '#909090',
  base05: '#1e1e1e',
  base06: '#efefef',
  base07: '#9e9e9e',
  base08: '#f44336',
  base09: '#ff9800',
  base0A: '#ffeb3b',
  base0B: '#4caf50',
  base0C: '#00bcd4',
  base0D: '#2196f3',
  base0E: '#9c27b0',
  base0F: '#673ab7',
};

let nextItemId = 0;

const Panel = () => {
  const [items, setItems] = useState<{ id: number; info: NodeInfo }[]>([]);
  useChannel({
    [ADDON_ID]: (info: NodeInfo) => {
      setItems((prev) => [{ id: ++nextItemId, info }, ...prev].slice(0, 100));
    },
  });

  return (
    <div>
      {items.map(({ id, info }) => (
        <div key={id}>
          <div style={{ padding: '0 4px', color: 'blue', marginTop: '-4px' }}>
            <JSONTree data={info} theme={theme} />
          </div>
          <hr />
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
