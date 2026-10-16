'use client';

import { useEffect, useState } from 'react';
import { api } from '../../../lib/api';
import { errorText, useApi } from '../../../lib/hooks';
import { ContentEditor } from '../../../components/ContentEditor';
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
  pages: Array<{ id: string; slug: string; name: string }>;
}

const TABS = ['Preview', 'Content', 'Settings', 'Deploy'] as const;

export default function WebsitePage() {
  const list = useApi<WebsiteDetail[]>('/websites');
  const [selected, setSelected] = useState<string | null>(null);
  const [tab, setTab] = useState<(typeof TABS)[number]>('Preview');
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
          setTab('Preview');
          await list.reload();
        }}
        onCancel={sites.length ? () => setCreating(false) : undefined}
      />
    );
  }

  const site = sites.find((s) => s.id === selected) ?? sites[0]!;
  return (
    <>
      <div className="row spread">
        <div>
          <h1>{site.name}</h1>
          <p className="sub">Template {site.templateId} · {site.status}</p>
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
        {TABS.map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} className={`tab${tab === t ? ' active' : ''}`} onClick={() => setTab(t)}>{t}</button>
        ))}
      </div>

      {tab === 'Preview' && <PreviewPanel key={site.id} websiteId={site.id} />}
      {tab === 'Content' && <ContentEditor key={site.id} site={site} />}
      {tab === 'Settings' && <SettingsPanel key={site.id} site={site} onSaved={() => list.reload()} />}
      {tab === 'Deploy' && <DeployPanel key={site.id} site={site} onChanged={() => list.reload()} />}
    </>
  );
}

function PreviewPanel({ websiteId }: { websiteId: string }) {
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function open() {
    setBusy(true);
    setError('');
    try {
      setUrl((await api<{ url: string }>(`/websites/${websiteId}/preview`, { method: 'POST' })).url);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }

  // Load the preview as soon as the tab opens (no extra click).
  useEffect(() => {
    void open();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [websiteId]);

  return (
    <section className="card">
      <div className="row spread">
        <h2>Preview</h2>
        <div className="row">
          {url && <a className="btn ghost" href={url} target="_blank" rel="noreferrer">Open in new tab</a>}
          <button className="btn" onClick={open} disabled={busy}>{busy ? 'Loading…' : 'Refresh preview'}</button>
        </div>
      </div>
      <p className="muted">A private link that expires after a few minutes. Reload after editing content.</p>
      {error && <p className="err">{error}</p>}
      {url && <p className="muted small">Nothing showing? Make sure the preview app is running (<code>pnpm --filter @website-platform/website-runtime dev</code>, port 3001).</p>}
      {url && <iframe className="preview" src={url} title="Website preview" sandbox="allow-same-origin allow-scripts allow-forms allow-popups" />}
    </section>
  );
}
