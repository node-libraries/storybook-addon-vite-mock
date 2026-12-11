import type { Decorator } from '@storybook/react';
import { useChannel, useEffect } from 'storybook/preview-api';
import { ADDON_ID } from './types.js';

const getDisplayValue = (element: Element) =>
  element instanceof HTMLInputElement
    ? element.value
    : element instanceof HTMLSelectElement
      ? element.options[element.selectedIndex]?.value
      : undefined;

const getRole = (node: Element) => {
  const tag = node.tagName.toLowerCase();
  const type = node.getAttribute('type');
  const roles = {
    button: 'button',
    input_checkbox: 'checkbox',
    input_radio: 'radio',
    input_search: 'searchbox',
    input_text: 'textbox',
    select: 'listbox',
    textarea: 'textbox',
    a: 'link',
    img: 'img',
    nav: 'navigation',
    article: 'article',
    aside: 'complementary',
    footer: 'contentinfo',
    header: 'banner',
    main: 'main',
    section: 'region',
    ul: 'list',
    ol: 'list',
    li: 'listitem',
    table: 'table',
    th: 'columnheader',
    tr: 'row',
    td: 'gridcell',
  };

  return (
    node.getAttribute('role') ??
    (roles[tag as keyof typeof roles] || roles[`${tag}_${type}` as keyof typeof roles])
  );
};

const getLabel = (node: Element | HTMLInputElement) => {
  if (!('labels' in node)) return null;
  const label = node.labels?.[0];
  if (!label) return null;
  const control = label.control;
  return control === node ? label.textContent : null;
};

const getAccessibility = (node: Element) =>
  Object.fromEntries([
    ...Array.from(node.attributes)
      .filter(({ name }) => name.startsWith('aria-'))
      .map(({ name, value }) => [name, value]),
  ]);

let activeListenerCount = 0;
let currentEmit: ReturnType<typeof useChannel> | null = null;
let lastElement: Element | null = null;
let frameId: number | null = null;

const handleMouseMove = (e: MouseEvent) => {
  const mouseX = e.clientX;
  const mouseY = e.clientY;

  if (frameId !== null) return;
  frameId = requestAnimationFrame(() => {
    frameId = null;
    const element = document.elementFromPoint(mouseX, mouseY);
    if (element !== lastElement) {
      lastElement = element;
      const item = element &&
        !['html', 'body'].includes(element.tagName.toLowerCase()) && {
          tag: element.tagName,
          role: getRole(element),
          accessibility: getAccessibility(element),
          label: getLabel(element),
          display: getDisplayValue(element),
          testId: element.getAttribute('data-testid'),
          placeholder: element.getAttribute('placeholder'),
          text: element.textContent?.trim(),
        };
      if (item && currentEmit) currentEmit(ADDON_ID, item);
    }
  });
};

export const NodeInfoDecorator: Decorator = (Story, context) => {
  const emit = useChannel({});
  const disabled = Boolean(
    (context.parameters as { nodeInfo?: { disable?: boolean } })?.nodeInfo?.disable
  );

  useEffect(() => {
    if (disabled) return;
    currentEmit = emit;
    if (activeListenerCount === 0) {
      document.addEventListener('mousemove', handleMouseMove);
    }
    activeListenerCount += 1;

    return () => {
      activeListenerCount -= 1;
      if (activeListenerCount <= 0) {
        activeListenerCount = 0;
        currentEmit = null;
        lastElement = null;
        if (frameId !== null) {
          cancelAnimationFrame(frameId);
          frameId = null;
        }
        document.removeEventListener('mousemove', handleMouseMove);
      }
    };
  }, [emit, disabled]);
  return <Story />;
};
