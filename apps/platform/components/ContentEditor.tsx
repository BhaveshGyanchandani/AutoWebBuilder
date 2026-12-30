'use client';

import { allowPicture } from '../lib/pictures';
import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { errorText, useApi } from '../lib/hooks';

type FieldType = 'string' | 'number' | 'boolean' | 'media' | 'array' | 'object';
type Item = Record<string, unknown>;
interface PageDetail {
  id: string;
  slug: string;
  schema: { sections: Record<string, Record<string, FieldType>> };
  content: Record<string, Record<string, unknown>>;
}
export interface PageRef { id: string; slug: string; name: string }

const label = (k: string) => k.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase());

/** Plain-language names and hints, so owners know what each block is on their site. */
const SECTION_INFO: Record<string, [string, string]> = {
  hero: ['Top banner', 'The first thing visitors see.'],
  highlights: ['Highlights', 'Three reasons to choose you.'],
  benefits: ['Why shop with us', 'Short promises shown with icons.'],
  categories: ['Categories heading', 'Sits above your product categories.'],
  featured: ['Featured products heading', 'Sits above your newest products.'],
  featuredProducts: ['Featured products heading', 'Sits above your newest products.'],
  story: ['Your story', 'Who you are and why you do it.'],
  testimonials: ['Customer reviews', 'Use real words from your customers.'],
  cta: ['Bottom call to action', 'A last nudge before the footer.'],
  promo: ['Promotion band', 'Offers and special messages.'],
  faq: ['Common questions', 'Answer what people ask most.'],
  announcement: ['Announcement bar', 'The thin strip above the menu. Clear it to hide it.'],
  footer: ['Footer and social links', 'Contact details and social pages (full https:// links).'],
  policies: ['Delivery and returns', 'Shown on every product page.'],
  checkout: ['Checkout note', 'What buyers read before placing an order.'],
  header: ['Page heading', 'The title at the top of this page.'],
  services: ['Services', 'What you offer, with a price label.'],
  steps: ['How ordering works', 'Three simple steps.'],
  photos: ['Gallery photos', 'Upload your own pictures. Product photos are added for you.'],
  details: ['Contact details', 'How people reach you. Your email also switches on the contact form.'],
  values: ['What you stand for', 'Three short values.'],
};

// The database does not keep section order, so follow the order they appear on the site.
const ORDER = ['announcement', 'hero', 'header', 'highlights', 'benefits', 'categories', 'featured', 'featuredProducts', 'services', 'steps', 'story', 'values', 'testimonials', 'promo', 'cta', 'faq', 'photos', 'details', 'footer', 'policies', 'checkout'];
const position = (key: string) => (ORDER.includes(key) ? ORDER.indexOf(key) : ORDER.length);

const ITEM_FIELDS: Record<string, string[]> = {
  highlights: ['title', 'description', 'icon'],
  benefits: ['title', 'description', 'icon'],
  testimonials: ['name', 'quote'],
  faq: ['question', 'answer'],
  services: ['title', 'description', 'price', 'icon'],
  steps: ['title', 'description'],
  photos: ['title', 'url'],
  values: ['title', 'description'],
};
const FIELD_ORDER = ['eyebrow', 'title', 'description', 'buttonText', 'secondaryButtonText', 'image', 'items', 'text', 'email', 'phone', 'address', 'hours'];
const fieldPosition = (key: string) => (FIELD_ORDER.includes(key) ? FIELD_ORDER.indexOf(key) : FIELD_ORDER.length);
const ICONS = ['bread', 'cake', 'cupcake', 'coffee', 'leaf', 'truck', 'heart', 'clock', 'star', 'shield', 'refresh', 'gift', 'calendar'];

async function uploadImage(file: File, alt: string): Promise<{ url: string; alt: string }> {
  const form = new FormData();
  form.append('file', file);
  form.append('altText', alt);
  const media = await api<{ url: string }>('/uploads', { method: 'POST', form });
  return { url: media.url, alt };
}

/** Edits a website page by page, section by section; every save is validated by the API. */
export function ContentEditor({ websiteId, pages, onSaved }: { websiteId: string; pages: PageRef[]; onSaved: () => void }) {
  const [pageId, setPageId] = useState(pages[0]?.id ?? '');
  const page = useApi<PageDetail>(pageId ? `/websites/${websiteId}/pages/${pageId}` : null);
  if (!pageId) return <p className="muted">This website has no pages.</p>;
  // While switching pages the previous page's data is still here: show nothing rather than the wrong form.
  const data = page.data?.id === pageId ? page.data : null;

  return (
    <>
      <div className="chips" role="tablist" aria-label="Page to edit">
        {pages.map((p) => (
          <button key={p.id} type="button" role="tab" aria-selected={p.id === pageId} className={`chip${p.id === pageId ? ' active' : ''}`} onClick={() => setPageId(p.id)}>{p.name}</button>
        ))}
      </div>
      {!data && !page.error && <p className="muted">Loading…</p>}
      {page.error && <p className="err">{page.error}</p>}
      {data && Object.entries(data.schema.sections).sort(([a], [b]) => position(a) - position(b)).map(([key, fields], i) => (
        <SectionForm key={`${data.id}:${key}`} open={i === 0} websiteId={websiteId} pageId={data.id} sectionKey={key} fields={fields} initial={data.content[key] ?? {}} onSaved={async () => { await page.reload(); onSaved(); }} />
      ))}
    </>
  );
}

function SectionForm({ websiteId, pageId, sectionKey, fields, initial, open, onSaved }: {
  websiteId: string; pageId: string; sectionKey: string; fields: Record<string, FieldType>; initial: Record<string, unknown>; open: boolean; onSaved: () => void;
}) {
  const [draft, setDraft] = useState<Record<string, unknown>>(initial);
  const [dirty, setDirty] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [instruction, setInstruction] = useState('');
  const [title, hint] = SECTION_INFO[sectionKey] ?? [label(sectionKey), ''];

  const set = (f: string, v: unknown) => { setDraft((d) => ({ ...d, [f]: v })); setDirty(true); setMsg(null); };

  // Warn before the browser tab is closed with unsaved edits.
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  async function run(work: () => Promise<void>) {
    setBusy(true);
    setMsg(null);
    try {
      await work();
    } catch (e) {
      setMsg({ ok: false, text: errorText(e) });
    } finally {
      setBusy(false);
    }
  }

  const save = () => run(async () => {
    const updates: Record<string, unknown> = {};
    for (const [f, t] of Object.entries(fields)) {
      const v = draft[f];
      if (v === undefined || (t === 'number' && v === '')) continue;
      updates[f] = t === 'number' ? Number(v) : v;
    }
    if (Object.keys(updates).length === 0) { setMsg({ ok: false, text: 'Nothing to save yet.' }); return; }
    await api(`/websites/${websiteId}/pages/${pageId}/content`, { method: 'PATCH', body: { section: sectionKey, updates } });
    setDirty(false);
    setMsg({ ok: true, text: 'Saved. The preview has been refreshed.' });
    onSaved();
  });

  const suggest = () => run(async () => {
    const res = await api<{ updates: Array<{ field: string; value: unknown }> }>(`/websites/${websiteId}/pages/${pageId}/ai-edit`, {
      method: 'POST', body: { instruction, section: sectionKey },
    });
    for (const u of res.updates) set(u.field, u.value);
    setMsg({ ok: true, text: 'Suggestion applied. Check it, then press Save.' });
  });

  return (
    <details className="card section" open={open}>
      <summary>
        <span><strong>{title}</strong>{hint && <small>{hint}</small>}</span>
        {dirty && <span className="badge warn">Not saved</span>}
      </summary>

      {Object.entries(fields).sort(([a], [b]) => fieldPosition(a) - fieldPosition(b)).map(([f, t]) => {
        const id = `${sectionKey}-${f}`;
        const v = draft[f];
        const text = typeof v === 'string' ? v : '';
        return (
          <div className="field" key={f}>
            <label htmlFor={id}>{f === 'items' ? title : t === 'media' ? 'Photo' : label(f)}</label>
            {t === 'string' && (
              text.length > 60 || /description|about|shipping|returns|notice/i.test(f)
                ? <textarea id={id} value={text} onChange={(e) => set(f, e.target.value)} maxLength={5000} />
                : <input id={id} value={text} onChange={(e) => set(f, e.target.value)} maxLength={5000} />
            )}
            {t === 'number' && <input id={id} type="number" value={typeof v === 'number' || typeof v === 'string' ? v : ''} onChange={(e) => set(f, e.target.value)} />}
            {t === 'boolean' && <input id={id} type="checkbox" checked={v === true} onChange={(e) => set(f, e.target.checked)} style={{ width: 'auto' }} />}
            {t === 'media' && (
              <ImagePicker id={id} url={(v as { url?: string } | null | undefined)?.url} busy={busy} onPick={(file) => run(async () => set(f, await uploadImage(file, label(sectionKey))))} />
            )}
            {t === 'array' && (
              <ItemList id={id} sectionKey={sectionKey} items={Array.isArray(v) ? (v as Item[]) : []} busy={busy} onChange={(items) => set(f, items)} upload={(file, done) => run(async () => done((await uploadImage(file, 'Photo')).url))} />
            )}
            {t === 'object' && (
              <textarea id={id} defaultValue={JSON.stringify(v ?? {}, null, 2)} spellCheck={false} onBlur={(e) => { try { set(f, JSON.parse(e.target.value)); } catch { setMsg({ ok: false, text: `${label(f)} is not valid JSON` }); } }} />
            )}
          </div>
        );
      })}

      <div className="row">
        <button className="btn" type="button" onClick={save} disabled={busy}>Save changes</button>
        <input value={instruction} onChange={(e) => setInstruction(e.target.value)} placeholder="Ask AI, e.g. “make this sound more premium”" className="grow" aria-label="AI instruction" maxLength={500} />
        <button className="btn ghost" type="button" onClick={suggest} disabled={busy || instruction.trim().length < 3}>Suggest</button>
      </div>
      {msg && <p className={msg.ok ? 'okmsg' : 'err'} role="status">{msg.text}</p>}
    </details>
  );
}

function ImagePicker({ id, url, busy, onPick, onClear }: { id: string; url?: string; busy: boolean; onPick: (f: File) => void; onClear?: () => void }) {
  return (
    <div className="picker">
      {url ? <img src={url} alt="" /> : <span className="picker-empty">No photo yet</span>}
      <div>
        <input id={id} type="file" accept="image/png,image/jpeg,image/webp,image/gif" disabled={busy} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f && allowPicture(f)) onPick(f); }} />
        <p className="muted small">JPG, PNG or WebP, up to 5 MB. Wide photos look best.</p>
        {url && onClear && <button type="button" className="btn ghost small" onClick={onClear}>Remove photo</button>}
      </div>
    </div>
  );
}

/** A list such as reviews or services as editable cards instead of raw JSON. */
function ItemList({ id, sectionKey, items, busy, onChange, upload }: {
  id: string; sectionKey: string; items: Item[]; busy: boolean; onChange: (items: Item[]) => void; upload: (f: File, done: (url: string) => void) => void;
}) {
  const keys = [...new Set([...(ITEM_FIELDS[sectionKey] ?? ['title', 'description']), ...items.flatMap((i) => Object.keys(i))])];
  const patch = (n: number, key: string, value: unknown) => onChange(items.map((item, i) => (i === n ? { ...item, [key]: value } : item)));
  const move = (n: number, by: number) => {
    const next = [...items];
    const [item] = next.splice(n, 1);
    next.splice(n + by, 0, item!);
    onChange(next);
  };

  return (
    <div id={id} className="items">
      {items.map((item, n) => (
        <fieldset className="item" key={n}>
          <legend>{n + 1}</legend>
          <div className="item-tools">
            <button type="button" className="btn ghost small" onClick={() => move(n, -1)} disabled={n === 0} aria-label={`Move item ${n + 1} up`}>↑</button>
            <button type="button" className="btn ghost small" onClick={() => move(n, 1)} disabled={n === items.length - 1} aria-label={`Move item ${n + 1} down`}>↓</button>
            <button type="button" className="btn ghost small" onClick={() => onChange(items.filter((_, i) => i !== n))}>Remove</button>
          </div>
          {keys.map((key) => {
            const fid = `${id}-${n}-${key}`;
            const value = typeof item[key] === 'string' ? (item[key] as string) : '';
            if (key === 'url' || key === 'image') {
              return <div key={key}><label htmlFor={fid}>Photo</label><ImagePicker id={fid} url={value || undefined} busy={busy} onPick={(f) => upload(f, (url) => patch(n, key, url))} onClear={() => patch(n, key, '')} /></div>;
            }
            return (
              <div key={key}>
                <label htmlFor={fid}>{label(key)}</label>
                {key === 'icon' ? (
                  <select id={fid} value={value} onChange={(e) => patch(n, key, e.target.value)}>
                    {[...new Set([value, ...ICONS])].filter(Boolean).map((i) => <option key={i} value={i}>{label(i)}</option>)}
                  </select>
                ) : ['description', 'quote', 'answer'].includes(key) ? (
                  <textarea id={fid} value={value} maxLength={1000} onChange={(e) => patch(n, key, e.target.value)} />
                ) : (
                  <input id={fid} value={value} maxLength={200} onChange={(e) => patch(n, key, e.target.value)} />
                )}
              </div>
            );
          })}
        </fieldset>
      ))}
      <button type="button" className="btn ghost" onClick={() => onChange([...items, Object.fromEntries(keys.map((k) => [k, k === 'icon' ? 'star' : '']))])}>+ Add another</button>
    </div>
  );
}
