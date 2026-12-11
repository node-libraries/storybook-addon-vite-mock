import { useTheme } from 'storybook/theming/emotion';

const lightTheme = {
  scheme: 'storybook-light',
  base00: 'transparent',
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

const darkTheme = {
  scheme: 'storybook-dark',
  base00: 'transparent',
  base01: '#3b4252',
  base02: '#4c566a',
  base03: '#7c8598',
  base04: '#9aa5b8',
  base05: '#e5e9f0',
  base06: '#eceff4',
  base07: '#f8fafc',
  base08: '#f87171',
  base09: '#fb923c',
  base0A: '#facc15',
  base0B: '#4ade80',
  base0C: '#22d3ee',
  base0D: '#60a5fa',
  base0E: '#c084fc',
  base0F: '#a78bfa',
};

export const useJsonTreeTheme = () => {
  const sbTheme = useTheme();
  const isDark = sbTheme.base === 'dark';
  return {
    isDark,
    treeTheme: isDark ? darkTheme : lightTheme,
    headingColor: isDark ? '#4ade80' : '#2e7d32',
    borderColor: isDark ? '#334155' : '#e2e8f0',
  };
};
