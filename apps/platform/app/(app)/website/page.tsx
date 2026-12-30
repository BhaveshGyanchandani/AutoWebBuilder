'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { api } from '../../../lib/api';
import { errorText, useApi } from '../../../lib/hooks';
import { ContentEditor, type PageRef } from '../../../components/ContentEditor';
import { DeployPanel } from '../../../components/DeployPanel';
import { SettingsPanel } from '../../../components/SettingsPanel';
import { Wizard } from '../../../components/Wizard';

export interface WebsiteDetail {
  id: string;
  templateId: string;
  name: string;
  slug: string;
  status: string;
  configuration: { companyName: string; businessType: string; whatTheySell?: string; businessGoal?: string; logo?: string | null; currency?: string; theme: { primaryColor?: string; accentColor?: string } };
}

const TABS = [['edit', 'Edit content'], ['preview', 'Preview'], ['design', 'Design & details'], ['publish', 'Publish']] as const;
type Tab = (typeof TABS)[number][0];

export default function WebsitePage() {
  const list = useApi<WebsiteDetail[]>('/websites');
  const templates = useApi<Array<{ id: string; name: string }>>('/templates');
  const [selected, setSelected] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>('edit');
  const [creating, setCreating] = useState(false);

  if (list.loading) return <p className="muted">Loading…</p>;
  if (list.error) return <p className="err">{list.error}</p>;

  const sites = list.data ?? [];
  if (sites.length === 0 || creating) {
    return (
      <Wizard
        onDone={async (id) => {
          setCreating(false);
          setSelected(id);
          setTab('edit');
          await list.reload();
        }}
        onCancel={sites.length ? () => setCreating(false) : undefined}
      />
    );
  }

  const site = sites.find((s) => s.id === selected) ?? sites[0]!;
  const design = templates.data?.find((t) => t.id === site.templateId)?.name;
  return (
    <>
      <div className="row spread">
        <div>
          <h1>{site.name}</h1>
          <p className="sub">
            {design ? `${design} design · ` : ''}
            <span className={`badge ${site.status === 'PUBLISHED' ? 'ok' : 'warn'}`}>{site.status === 'PUBLISHED' ? 'Published' : 'Not published yet'}</span>
          </p>
        </div>
        <div className="row">
          {sites.length > 1 && (
            <select value={site.id} onChange={(e) => setSelected(e.target.value)} aria-label="Choose website" style={{ width: 'auto' }}>
              {sites.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          )}
          <button className="btn ghost" onClick={() => setCreating(true)}>New website</button>
        </div>
      </div>

      <div className="tabs" role="tablist">
        {TABS.map(([key, text]) => (
          <button key={key} role="tab" aria-selected={tab === key} className={`tab${tab === key ? ' active' : ''}`} onClick={() => setTab(key)}>{text}</button>
        ))}
      </div>

      {tab === 'edit' && /^(bakery|instrument|ecommerce|cafe|fashion|flowers|grocery|custom|salon|jewel|books|decor|sweets|studio)-/.test(site.templateId) && (
        <div className="card row spread">
          <div><strong>Design your home page</strong><p className="muted small">Drag, drop, add and remove sections, and add new pages.</p></div>
          <Link className="btn" href={'/builder/' + site.id}>Open page builder</Link>
        </div>
      )}
      {tab === 'edit' && <Studio key={site.id} websiteId={site.id} />}
      {tab === 'preview' && <PreviewPanel key={site.id} websiteId={site.id} />}
      {tab === 'design' && <SettingsPanel key={site.id} site={site} onSaved={() => list.reload()} />}
      {tab === 'publish' && <DeployPanel key={site.id} site={site} onChanged={() => list.reload()} />}
    </>
  );
}

/** Editor on the left, live preview on the right (stacked on small screens). */
function Studio({ websiteId }: { websiteId: string }) {
  const detail = useApi<{ pages: PageRef[] }>(`/websites/${websiteId}`);
  const [version, setVersion] = useState(0);
  if (detail.error) return <p className="err">{detail.error}</p>;
  if (!detail.data) return <p className="muted">Loading…</p>;
  return (
    <div className="studio">
      <div><ContentEditor websiteId={websiteId} pages={detail.data.pages} onSaved={() => setVersion((v) => v + 1)} /></div>
      <div className="studio-preview"><PreviewPanel websiteId={websiteId} version={version} /></div>
    </div>
  );
}

const DEVICES = [['Desktop', 1280], ['Tablet', 768], ['Phone', 390]] as const;

function PreviewPanel({ websiteId, version = 0 }: { websiteId: string; version?: number }) {
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [width, setWidth] = useState<number>(1280);
  const [box, setBox] = useState(0);
  // The iframe is rendered at the device's real width and scaled to fit, so "Desktop" looks like a desktop.
  const measure = useCallback((el: HTMLDivElement | null) => {
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setBox(entry!.contentRect.width));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const scale = box ? Math.min(1, box / width) : 1;

  const open = useCallback(async () => {
    setBusy(true);
    setError('');
    try {
      setUrl((await api<{ url: string }>(`/websites/${websiteId}/preview`, { method: 'POST' })).url);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }, [websiteId]);

  // Load as soon as the tab opens, and again after each save.
  useEffect(() => {
    void open();
  }, [open, version]);

  return (
    <section className="card preview-card">
      <div className="row spread">
        <div className="chips" aria-label="Preview size">
          {DEVICES.map(([name, w]) => (
            <button key={name} type="button" className={`chip${width === w ? ' active' : ''}`} aria-pressed={width === w} onClick={() => setWidth(w)}>{name}</button>
          ))}
        </div>
        <div className="row">
          {url && <a className="btn ghost small" href={url} target="_blank" rel="noreferrer">Open full screen</a>}
          <button className="btn ghost small" onClick={() => void open()} disabled={busy}>{busy ? 'Loading…' : 'Refresh'}</button>
        </div>
      </div>
      {error && <p className="err">{error}. Is the preview app running on port 3001?</p>}
      <div className="preview-box" ref={measure}>
        {url && (
          <div style={{ width: width * scale, height: '72vh', margin: '0 auto', overflow: 'hidden' }}>
            <iframe className="preview" key={`${url}:${version}`} src={url} title="Website preview" sandbox="allow-same-origin allow-scripts allow-forms allow-popups" style={{ width, height: `${72 / scale}vh`, transform: `scale(${scale})`, transformOrigin: 'top left' }} />
          </div>
        )}
      </div>
    </section>
  );
}
