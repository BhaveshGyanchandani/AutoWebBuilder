'use client';

import { useState } from 'react';
import { api } from '../lib/api';
import { errorText, useApi } from '../lib/hooks';

type FieldType = 'string' | 'number' | 'boolean' | 'media' | 'array' | 'object';
interface PageDetail {
  id: string;
  slug: string;
  schema: { sections: Record<string, Record<string, FieldType>> };
  content: Record<string, Record<string, unknown>>;
}

const label = (k: string) => k.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase());

/** Edits a page section by section; every save is validated by the API against the page schema. */
export function ContentEditor({ site }: { site: { id: string; pages: Array<{ id: string; slug: string; name: string }> } }) {
  const [pageId, setPageId] = useState(site.pages[0]?.id ?? '');
  const page = useApi<PageDetail>(pageId ? `/websites/${site.id}/pages/${pageId}` : null);
  if (!pageId) return <p className="muted">This website has no pages.</p>;

  return (
    <>
      {site.pages.length > 1 && (
        <div className="field" style={{ maxWidth: 260 }}>
          <label htmlFor="pageSel">Page</label>
          <select id="pageSel" value={pageId} onChange={(e) => setPageId(e.target.value)}>
            {site.pages.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>
      )}
      {page.loading && <p className="muted">Loading…</p>}
      {page.error && <p className="err">{page.error}</p>}
      {page.data && Object.entries(page.data.schema.sections).map(([key, fields]) => (
        <SectionForm key={`${page.data!.id}:${key}`} websiteId={site.id} pageId={page.data!.id} sectionKey={key} fields={fields} initial={page.data!.content[key] ?? {}} />
      ))}
    </>
  );
}

function SectionForm({ websiteId, pageId, sectionKey, fields, initial }: {
  websiteId: string; pageId: string; sectionKey: string; fields: Record<string, FieldType>; initial: Record<string, unknown>;
}) {
  const [draft, setDraft] = useState<Record<string, unknown>>(initial);
  const [json, setJson] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      Object.entries(fields)
        .filter(([, t]) => t === 'array' || t === 'object')
        .map(([f, t]) => [f, JSON.stringify(initial[f] ?? (t === 'array' ? [] : {}), null, 2)]),
    ),
  );
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [instruction, setInstruction] = useState('');

  const set = (f: string, v: unknown) => setDraft((d) => ({ ...d, [f]: v }));

  async function save() {
    setBusy(true);
    setMsg(null);
    try {
      const updates: Record<string, unknown> = {};
      for (const [f, t] of Object.entries(fields)) {
        if (t === 'array' || t === 'object') {
          try { updates[f] = JSON.parse(json[f] ?? 'null'); } catch { throw new Error(`${label(f)} is not valid JSON`); }
        } else if (draft[f] !== undefined && draft[f] !== '') {
          updates[f] = t === 'number' ? Number(draft[f]) : draft[f];
        }
      }
      if (Object.keys(updates).length === 0) { setMsg({ ok: false, text: 'Nothing to save yet.' }); return; }
      await api(`/websites/${websiteId}/pages/${pageId}/content`, { method: 'PATCH', body: { section: sectionKey, updates } });
      setMsg({ ok: true, text: 'Saved.' });
    } catch (e) {
      setMsg({ ok: false, text: errorText(e) });
    } finally {
      setBusy(false);
    }
  }

  async function suggest() {
    setBusy(true);
    setMsg(null);
    try {
      const res = await api<{ updates: Array<{ field: string; value: unknown }> }>(`/websites/${websiteId}/pages/${pageId}/ai-edit`, {
        method: 'POST', body: { instruction, section: sectionKey },
      });
      for (const u of res.updates) {
        if (fields[u.field] === 'array' || fields[u.field] === 'object') setJson((j) => ({ ...j, [u.field]: JSON.stringify(u.value, null, 2) }));
        else set(u.field, u.value);
      }
      setMsg({ ok: true, text: 'Suggestions applied to the form — review them and press Save.' });
    } catch (e) {
      setMsg({ ok: false, text: errorText(e) });
    } finally {
      setBusy(false);
    }
  }

  async function upload(field: string, file: File) {
    setBusy(true);
    setMsg(null);
    try {
      const form = new FormData();
      form.append('file', file);
      form.append('altText', label(field));
      const media = await api<{ url: string; altText: string | null }>('/uploads', { method: 'POST', form });
      set(field, { url: media.url, alt: media.altText ?? '' });
    } catch (e) {
      setMsg({ ok: false, text: errorText(e) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card">
      <h2>{label(sectionKey)}</h2>
      {Object.entries(fields).map(([f, t]) => {
        const id = `${sectionKey}-${f}`;
        const v = draft[f];
        return (
          <div className="field" key={f}>
            <label htmlFor={id}>{label(f)}</label>
            {t === 'string' && (
              (typeof v === 'string' && v.length > 80) || /description|about/i.test(f)
                ? <textarea id={id} value={typeof v === 'string' ? v : ''} onChange={(e) => set(f, e.target.value)} maxLength={5000} />
                : <input id={id} value={typeof v === 'string' ? v : ''} onChange={(e) => set(f, e.target.value)} maxLength={5000} />
            )}
            {t === 'number' && <input id={id} type="number" value={typeof v === 'number' ? v : ''} onChange={(e) => set(f, e.target.value)} />}
            {t === 'boolean' && <input id={id} type="checkbox" checked={v === true} onChange={(e) => set(f, e.target.checked)} style={{ width: 'auto' }} />}
            {t === 'media' && (
              <div className="row">
                {v && typeof v === 'object' && 'url' in v ? <img src={String((v as { url: string }).url)} alt="" width={64} height={64} style={{ objectFit: 'cover', borderRadius: 6 }} /> : <span className="muted">No image</span>}
                <input id={id} type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={(e) => e.target.files?.[0] && upload(f, e.target.files[0])} />
              </div>
            )}
            {(t === 'array' || t === 'object') && (
              <textarea id={id} value={json[f] ?? ''} onChange={(e) => setJson((j) => ({ ...j, [f]: e.target.value }))} style={{ fontFamily: 'ui-monospace,monospace', minHeight: 120 }} spellCheck={false} />
            )}
          </div>
        );
      })}
      <div className="row">
        <button className="btn" onClick={save} disabled={busy}>Save {label(sectionKey)}</button>
        <input value={instruction} onChange={(e) => setInstruction(e.target.value)} placeholder="Ask AI, e.g. “make this sound more premium”" className="grow" aria-label="AI instruction" maxLength={500} />
        <button className="btn ghost" onClick={suggest} disabled={busy || instruction.trim().length < 3}>Suggest</button>
      </div>
      {msg && <p className={msg.ok ? 'okmsg' : 'err'} role="status">{msg.text}</p>}
    </section>
  );
}
