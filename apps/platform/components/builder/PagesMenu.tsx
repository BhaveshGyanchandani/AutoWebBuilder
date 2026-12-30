'use client';

/** Add and delete pages, and set what the shop's menu says and in which order. */
import { useEffect, useRef, useState } from 'react';
import { api } from '../../lib/api';
import { errorText } from '../../lib/hooks';

export interface SitePage {
  slug: string;
  title: string;
}
export interface MenuEntry {
  path: string;
  label: string;
  hidden: boolean;
  custom: boolean;
}

const slugFor = (name: string) => name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40).replace(/-+$/, '');

export function PagesMenu({ websiteId, pages, menu, onSaved, onClose }: {
  websiteId: string;
  pages: SitePage[];
  menu: MenuEntry[];
  onSaved: (pages: SitePage[], menu: MenuEntry[], added?: string) => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [items, setItems] = useState(menu);
  const [name, setName] = useState('');
  const [added, setAdded] = useState<string>();
  const [copies, setCopies] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);

  const patch = (i: number, change: Partial<MenuEntry>) => setItems((list) => list.map((m, n) => (n === i ? { ...m, ...change } : m)));
  const move = (i: number, by: number) =>
    setItems((list) => {
      const next = [...list];
      const [item] = next.splice(i, 1);
      next.splice(i + by, 0, item!);
      return next;
    });

  function add() {
    const slug = slugFor(name);
    if (!slug) return setError('Give the page a name using letters or numbers.');
    if (items.some((m) => m.path === `/${slug}/`)) return setError('You already have a page with that name.');
    setItems((list) => [...list, { path: `/${slug}/`, label: name.trim().slice(0, 30), hidden: false, custom: true }]);
    setAdded(slug);
    setName('');
    setError('');
  }

  function copy(m: MenuEntry) {
    const from = m.path === '/' ? 'home' : m.path.slice(1, -1);
    let n = 1;
    let slug = `${from}-copy`;
    while (items.some((x) => x.path === `/${slug}/`)) slug = `${from}-copy-${++n}`;
    setItems((list) => [...list, { path: `/${slug}/`, label: `${m.label} copy`.slice(0, 30), hidden: true, custom: true }]);
    setCopies((c) => ({ ...c, [slug]: from }));
    setAdded(slug);
  }

  async function save() {
    setBusy(true);
    setError('');
    try {
      const nextPages = items.filter((m) => m.custom).map((m) => {
        const slug = m.path.slice(1, -1);
        return { slug, title: pages.find((p) => p.slug === slug)?.title ?? m.label, ...(copies[slug] ? { copyOf: copies[slug] } : {}) };
      });
      const result = await api<{ pages: SitePage[]; menu: MenuEntry[] }>(`/websites/${websiteId}/layout/site`, {
        method: 'PUT',
        body: { pages: nextPages, menu: items.map(({ path, label, hidden }) => ({ path, label, hidden })) },
      });
      onSaved(result.pages, result.menu, result.pages.some((p) => p.slug === added) ? added : undefined);
    } catch (e) {
      setError(errorText(e));
      setBusy(false);
    }
  }

  return (
    <dialog ref={dialog} className="picture-editor" onClose={onClose}>
      <h3>Pages &amp; menu</h3>
      <p>The order here is the order of your menu. Untick a page to keep it out of the menu.</p>
      {items.map((m, i) => (
        <div className="menu-row" key={m.path}>
          <input type="text" aria-label={`Menu name for ${m.path}`} maxLength={30} value={m.label} onChange={(e) => patch(i, { label: e.target.value })} />
          <label><input type="checkbox" checked={!m.hidden} disabled={m.path === '/'} onChange={(e) => patch(i, { hidden: !e.target.checked })} />In menu</label>
          <button type="button" aria-label={`Move ${m.label} up`} disabled={i === 0} onClick={() => move(i, -1)}>↑</button>
          <button type="button" aria-label={`Move ${m.label} down`} disabled={i === items.length - 1} onClick={() => move(i, 1)}>↓</button>
          {/* Only pages made in the builder can be copied: the shop's own pages have no blocks. */}
          <button type="button" aria-label={`Copy ${m.label}`} disabled={!(m.path === '/' || pages.some((p) => m.path === `/${p.slug}/`))} onClick={() => copy(m)}>Copy</button>
          <button
            type="button"
            aria-label={`Delete ${m.label}`}
            disabled={!m.custom}
            title={m.custom ? 'Delete this page' : 'This page comes with your shop. Untick it to hide it.'}
            onClick={() => { if (window.confirm(`Delete the page "${m.label}" and everything on it?`)) setItems((list) => list.filter((_, n) => n !== i)); }}
          >
            ✕
          </button>
        </div>
      ))}
      <div className="menu-row">
        <input type="text" aria-label="New page name" placeholder="New page name, e.g. Our Story" maxLength={30} value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') add(); }} />
        <button type="button" onClick={add} disabled={!name.trim()}>Add page</button>
      </div>
      {error && <p className="err" role="alert">{error}</p>}
      <div className="picture-actions">
        <button type="button" onClick={onClose} disabled={busy}>Cancel</button>
        <button type="button" className="primary" onClick={() => void save()} disabled={busy || items.some((m) => !m.label.trim())}>{busy ? 'Saving…' : 'Save pages and menu'}</button>
      </div>
    </dialog>
  );
}
