'use client';

/** A tile in the "add" list: drag it onto the page, or just click it to add it and start editing. */
import { usePuck } from '@puckeditor/core';
import type { BlockData } from '@website-platform/templates/dist/builder/blocks';
import { withNewIds } from '@website-platform/templates/dist/builder/library';
import { useRef, type ReactNode } from 'react';

const ROOT = 'root:default-content';

export function DrawerItem({ name, children }: { name: string; children: ReactNode }) {
  const { appState, dispatch, config } = usePuck();
  const start = useRef({ x: 0, y: 0 });

  const add = () => {
    const content = [...appState.data.content];
    const selected = appState.ui.itemSelector;
    // Below the chosen section, or at the bottom of the page.
    const index = selected && (selected.zone ?? ROOT) === ROOT ? Math.min(selected.index + 1, content.length) : content.length;
    const block = { type: name, props: { ...config.components[name]?.defaultProps } as Record<string, unknown> };
    content.splice(index, 0, withNewIds(block as BlockData, () => crypto.randomUUID().slice(0, 8)) as never);
    dispatch({ type: 'setData', data: { ...appState.data, content }, recordHistory: true });
    // Once it is drawn, click it as the owner would, which opens its settings, and bring it into view.
    dispatch({ type: 'setUi', ui: { rightSideBarVisible: true } });
    setTimeout(() => {
      const added = document.querySelector<HTMLIFrameElement>('#preview-frame')?.contentDocument?.querySelectorAll<HTMLElement>('[data-puck-component]')[index];
      added?.scrollIntoView({ block: 'center' });
      added?.click();
    }, 400);
  };

  return (
    <div
      className="drawer-add"
      role="button"
      tabIndex={0}
      title="Click to add, or drag it where you want it"
      onPointerDownCapture={(e) => { start.current = { x: e.clientX, y: e.clientY }; }}
      // A drag also ends in a click; only a press that stayed put adds.
      onClick={(e) => { e.stopPropagation(); if (Math.hypot(e.clientX - start.current.x, e.clientY - start.current.y) < 5) add(); }}
      onKeyDown={(e) => { if (e.key === 'Enter') add(); }}
    >
      {children}
    </div>
  );
}
