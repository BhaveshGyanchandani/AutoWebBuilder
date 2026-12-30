'use client';

import Link from 'next/link';
import { Puck, type Data } from '@puckeditor/core';
import '@puckeditor/core/puck.css';
import { resolveSystemDesign } from '@website-platform/templates/dist/System_design_and_optimization/config';
import type { BuilderEnv, LayoutDocument } from '@website-platform/templates/dist/builder/blocks';
import { makeCtx } from '@website-platform/templates/dist/storefront-kit/context';
import type { SiteData } from '@website-platform/templates/dist/types';
import { styleCss, type SiteStyle } from '@website-platform/templates/dist/builder/style';
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { api } from '../../lib/api';
import { errorText } from '../../lib/hooks';
import { builderConfig, toSaved } from './config';
import { GalleryButton, LibraryContext, type Library, type SavedSection } from './Gallery';
import { PageSettings, type SiteSettings } from './PageSettings';
import { HistoryDialog } from './HistoryDialog';
import { StylePanel } from './StylePanel';
import { PagesMenu, type MenuEntry, type SitePage } from './PagesMenu';

interface Loaded {
  layout: LayoutDocument;
  isDefault: boolean;
  css: string;
  site: SiteData;
  pages: SitePage[];
  menu: MenuEntry[];
  style: SiteStyle;
  saved: SavedSection[];
  settings: SiteSettings;
}

/** The canvas styles travel by context, so changing a colour does not rebuild the whole canvas. */
const CanvasCss = createContext('');

const VIEWPORTS = [
  { width: 390, label: 'Phone', icon: 'Smartphone' as const },
  { width: 768, label: 'Tablet', icon: 'Tablet' as const },
  { width: 1280, label: 'Desktop', icon: 'Monitor' as const },
];

function envFor(site: SiteData): BuilderEnv {
  const ctx = makeCtx(site, { mode: 'preview', basePath: '', sd: resolveSystemDesign() }, { pages: [] } as never, { path: '/product/', page: 'product', label: 'Products' });
  const products = [...site.products].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  const categories = site.categories
    .map((c) => ({ ...c, count: products.filter((p) => p.category?.id === c.id).length, cover: products.find((p) => p.category?.id === c.id)?.images[0]?.url }))
    .filter((c) => c.count > 0);
  return { ctx, products, categories };
}

/** Puck's own drag-and-drop styles, without the dashboard's: the canvas must look like the shop. */
function editorRules(): string {
  let css = '';
  for (const sheet of Array.from(document.styleSheets)) {
    try {
      for (const rule of Array.from(sheet.cssRules)) if (/\._[A-Za-z]+[-_]|--puck-|\[data-puck/.test(rule.cssText)) css += rule.cssText;
    } catch {
      // A cross-origin stylesheet cannot be read, and is not ours.
    }
  }
  return css;
}

function Canvas({ children, frame }: { children: ReactNode; frame?: Document }) {
  const css = useContext(CanvasCss);
  useEffect(() => {
    if (!frame) return;
    const style = frame.createElement('style');
    // Links are switched off so that clicking a button selects its block instead of leaving the editor.
    style.textContent = `${editorRules()}${css}a{pointer-events:none}`;
    frame.head.appendChild(style);
    return () => style.remove();
  }, [frame, css]);
  return <>{children}</>;
}

export function PageBuilder({ websiteId }: { websiteId: string }) {
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [revision, setRevision] = useState(0);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const [page, setPage] = useState('home');
  const [managing, setManaging] = useState(false);
  const [styling, setStyling] = useState(false);
  const [browsing, setBrowsing] = useState(false);
  const [configuring, setConfiguring] = useState(false);
  const [style, setStyle] = useState<SiteStyle>({});
  const data = useRef<Data | null>(null);
  const saved = useRef('');

  useEffect(() => {
    api<Loaded>(`/websites/${websiteId}/layout?page=${page}`)
      .then((l) => {
        data.current = { content: l.layout.content, root: {} } as Data;
        saved.current = JSON.stringify(l.layout.content);
        setLoaded(l);
        setStyle(l.style);
      })
      .catch((e) => setError(errorText(e)));
  }, [websiteId, page, revision]);

  const dirty = () => !!data.current && JSON.stringify(data.current.content) !== saved.current;

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (dirty()) e.preventDefault();
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, []);

  const css = `${loaded?.css ?? ''}${styleCss(style)}`;
  const overrides = useMemo(
    () => ({ headerActions: () => <GalleryButton />, iframe: ({ children, document: frame }: { children: ReactNode; document?: Document }) => <Canvas frame={frame}>{children}</Canvas> }),
    [],
  );

  const env = useMemo(() => (loaded ? envFor(loaded.site) : null), [loaded?.site]);
  const library: Library | null = loaded && env && {
    env,
    css,
    saved: loaded.saved,
    store: async (next) => {
      const { sections } = await api<{ sections: SavedSection[] }>(`/websites/${websiteId}/layout/sections`, { method: 'PUT', body: { sections: next } });
      setLoaded((l) => (l ? { ...l, saved: sections } : l));
    },
    clean: (block) => toSaved([block])[0]!,
  };

  const config = useMemo(() => (env ? builderConfig(env) : null), [env]);

  async function run(action: () => Promise<string>) {
    setBusy(true);
    setError('');
    setStatus('');
    try {
      setStatus(await action());
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }

  const save = () =>
    run(async () => {
      const content = toSaved(data.current!.content);
      await api(`/websites/${websiteId}/layout?page=${page}`, { method: 'PUT', body: { layout: { content } } });
      saved.current = JSON.stringify(data.current!.content);
      return 'Saved. Publish your website to make it live.';
    });

  // Ctrl+S (Cmd+S on a Mac) saves, wherever the cursor is, instead of saving the web page to disk.
  const shortcut = useRef<(e: KeyboardEvent) => void>(() => {});
  shortcut.current = (e) => {
    if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 's') return;
    e.preventDefault();
    if (loaded && !busy) void save();
  };
  useEffect(() => {
    const press = (e: KeyboardEvent) => shortcut.current(e);
    window.addEventListener('keydown', press);
    return () => window.removeEventListener('keydown', press);
  }, []);

  const preview = () =>
    run(async () => {
      const { url } = await api<{ url: string }>(`/websites/${websiteId}/preview`, { method: 'POST' });
      window.open(url, '_blank', 'noreferrer');
      return dirty() ? 'The preview shows your last save.' : '';
    });

  const open = (next: string) => {
    if (next === page || (dirty() && !window.confirm('Leave this page without saving your changes?'))) return;
    data.current = null;
    setStatus('');
    setLoaded(null);
    setPage(next);
  };

  const reset = () => {
    if (!window.confirm('Put this page back to how it started? Your builder changes to it will be lost.')) return;
    void run(async () => {
      await api(`/websites/${websiteId}/layout?page=${page}`, { method: 'DELETE' });
      data.current = null;
      setLoaded(null);
      setRevision((r) => r + 1);
      return 'This page is back to how it started.';
    });
  };

  return (
    <div className="builder">
      <div className="builder-bar">
        <Link className="btn ghost small" href="/website" onClick={(e) => { if (dirty() && !window.confirm('Leave without saving your changes?')) e.preventDefault(); }}>← Back</Link>
        <select aria-label="Page being edited" value={page} onChange={(e) => open(e.target.value)} disabled={!loaded}>
          <option value="home">Home page</option>
          {loaded?.pages.map((p) => <option key={p.slug} value={p.slug}>{p.title}</option>)}
        </select>
        <button className="btn ghost small" type="button" onClick={() => setManaging(true)} disabled={!loaded}>Pages &amp; menu</button>
        <button className="btn ghost small" type="button" onClick={() => setStyling(true)} disabled={!loaded}>Style</button>
        <button className="btn ghost small" type="button" onClick={() => setConfiguring(true)} disabled={!loaded}>Settings</button>
        <button className="btn ghost small" type="button" onClick={() => setBrowsing(true)} disabled={!loaded}>History</button>
        <span className="builder-status" role="status">{error ? <span className="err">{error}</span> : status}</span>
        <button className="btn ghost small" type="button" onClick={reset} disabled={busy || !loaded}>Start again</button>
        <button className="btn ghost small" type="button" onClick={preview} disabled={busy || !loaded}>Preview</button>
        <button className="btn small" type="button" onClick={save} disabled={busy || !loaded}>Save</button>
      </div>
      {loaded && config && (
        <div className="builder-canvas">
          <LibraryContext.Provider value={library}>
          <CanvasCss.Provider value={css}>
          <Puck
            key={`${page}-${revision}`}
            config={config}
            data={{ content: loaded.layout.content, root: {} } as Data}
            onChange={(d) => { data.current = d; setStatus(''); }}
            iframe={{ syncHostStyles: false }}
            viewports={VIEWPORTS}
            overrides={overrides}
            height="100%"
          >
            <Puck.Layout />
          </Puck>
          </CanvasCss.Provider>
          </LibraryContext.Provider>
        </div>
      )}
      {styling && loaded && (
        <StylePanel
          websiteId={websiteId}
          value={style}
          designCss={loaded.css}
          onChange={setStyle}
          onCancel={() => { setStyle(loaded.style); setStyling(false); }}
          onSaved={(next) => {
            setLoaded((l) => (l ? { ...l, style: next } : l));
            setStyle(next);
            setStyling(false);
            setStatus('Style saved. Publish your website to make it live.');
          }}
        />
      )}
      {configuring && loaded && (
        <PageSettings
          websiteId={websiteId}
          page={page}
          value={loaded.settings}
          onClose={() => setConfiguring(false)}
          onSaved={(settings) => {
            setLoaded((l) => (l ? { ...l, settings } : l));
            setConfiguring(false);
            setStatus('Settings saved. Publish your website to make them live.');
          }}
        />
      )}
      {browsing && (
        <HistoryDialog
          websiteId={websiteId}
          onClose={() => setBrowsing(false)}
          hasUnsaved={dirty}
          onRestored={() => {
            setBrowsing(false);
            data.current = null;
            setLoaded(null);
            setPage('home');
            setRevision((r) => r + 1);
            setStatus('Earlier version restored.');
          }}
        />
      )}
      {managing && loaded && (
        <PagesMenu
          websiteId={websiteId}
          pages={loaded.pages}
          menu={loaded.menu}
          onClose={() => setManaging(false)}
          onSaved={(pages, menu, added) => {
            setManaging(false);
            setLoaded((l) => (l ? { ...l, pages, menu } : l));
            setStatus('Pages and menu saved.');
            if (page !== 'home' && !pages.some((p) => p.slug === page)) {
              data.current = null;
              setLoaded(null);
              setPage('home');
            } else if (added) open(added);
          }}
        />
      )}
      {!loaded && !error && <p className="muted" style={{ padding: 24 }}>Loading your page…</p>}
    </div>
  );
}
