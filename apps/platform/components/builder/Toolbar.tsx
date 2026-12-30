'use client';

/** The editor's single top bar: everything in one row, so the page gets the rest of the screen. */
import { usePuck } from '@puckeditor/core';
import Link from 'next/link';
import { createContext, useContext } from 'react';
import { GalleryButton } from './Gallery';
import type { SitePage } from './PagesMenu';

export interface ToolbarState {
  page: string;
  pages: SitePage[];
  busy: boolean;
  status: string;
  error: string;
  dirty: () => boolean;
  open: (page: string) => void;
  managePages: () => void;
  style: () => void;
  settings: () => void;
  history: () => void;
  reset: () => void;
  preview: () => void;
  save: () => void;
}

export const ToolbarContext = createContext<ToolbarState | null>(null);

export function Toolbar() {
  const t = useContext(ToolbarContext)!;
  const { appState, dispatch, history } = usePuck();
  const { leftSideBarVisible: left, rightSideBarVisible: right } = appState.ui;
  const full = !left && !right;
  const panels = (next: { leftSideBarVisible?: boolean; rightSideBarVisible?: boolean }) => dispatch({ type: 'setUi', ui: next });
  const button = (label: string, onClick: () => void, extra: { disabled?: boolean; pressed?: boolean; title?: string; primary?: boolean } = {}) => (
    <button type="button" className={`btn small${extra.primary ? '' : ' ghost'}`} onClick={onClick} disabled={extra.disabled} aria-pressed={extra.pressed} title={extra.title}>{label}</button>
  );

  return (
    <header className="builder-bar">
      <Link className="btn ghost small" href="/website" onClick={(e) => { if (t.dirty() && !window.confirm('Leave without saving your changes?')) e.preventDefault(); }}>← Back</Link>
      <select aria-label="Page being edited" value={t.page} onChange={(e) => t.open(e.target.value)}>
        <option value="home">Home page</option>
        {t.pages.map((p) => <option key={p.slug} value={p.slug}>{p.title}</option>)}
      </select>
      <span className="bar-group">
        {button('Pages & menu', t.managePages)}
        {button('Style', t.style, { title: 'Colours, fonts and looks for the whole shop' })}
        {button('Settings', t.settings)}
        {button('History', t.history)}
      </span>
      <span className="bar-group">
        {button('↶', history.back, { disabled: !history.hasPast, title: 'Undo' })}
        {button('↷', history.forward, { disabled: !history.hasFuture, title: 'Redo' })}
      </span>
      <span className="bar-group">
        {button('Add', () => panels({ leftSideBarVisible: !left }), { pressed: left, title: 'Show or hide the panel of things to add' })}
        {button('Edit', () => panels({ rightSideBarVisible: !right }), { pressed: right, title: 'Show or hide the editing panel' })}
        {button(full ? 'Exit full view' : 'Full view', () => panels({ leftSideBarVisible: full, rightSideBarVisible: full }), { title: 'Give the page the whole screen' })}
      </span>
      <span className="builder-status" role="status">{t.error ? <span className="err">{t.error}</span> : t.status}</span>
      <GalleryButton />
      {button('Start again', t.reset, { disabled: t.busy })}
      {button('Preview', t.preview, { disabled: t.busy })}
      {button('Save', t.save, { disabled: t.busy, primary: true })}
    </header>
  );
}
