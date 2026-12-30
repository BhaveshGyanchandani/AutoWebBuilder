'use client';

import { allowPicture } from '../lib/pictures';
import { useState, type FormEvent } from 'react';
import { api } from '../lib/api';
import { errorText } from '../lib/hooks';
import type { WebsiteDetail } from '../app/(app)/website/page';

export function SettingsPanel({ site, onSaved }: { site: WebsiteDetail; onSaved: () => void }) {
  const c = site.configuration;
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [logo, setLogo] = useState<string | null>(c.logo ?? null);
  // Only send colours when the owner picks their own: otherwise the design's colours must stay.
  const [ownColours, setOwnColours] = useState(!!(c.theme?.primaryColor || c.theme?.accentColor));

  async function uploadLogo(file: File) {
    setBusy(true);
    try {
      const form = new FormData();
      form.append('file', file);
      form.append('altText', 'Logo');
      setLogo((await api<{ url: string }>('/uploads', { method: 'POST', form })).url);
    } catch (e) {
      setMsg({ ok: false, text: errorText(e) });
    } finally {
      setBusy(false);
    }
  }

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const text = (k: string) => String(f.get(k) ?? '').trim();
    const theme = ownColours ? { primaryColor: text('primaryColor'), accentColor: text('accentColor') } : null;
    setBusy(true);
    setMsg(null);
    try {
      await api(`/websites/${site.id}`, {
        method: 'PATCH',
        body: {
          companyName: text('companyName'), businessType: text('businessType'),
          ...(text('whatTheySell') ? { whatTheySell: text('whatTheySell') } : {}),
          ...(text('businessGoal') ? { businessGoal: text('businessGoal') } : {}),
          currency: text('currency').toUpperCase() || 'USD', logo, ...(theme ? { theme } : { resetTheme: true }),
        },
      });
      setMsg({ ok: true, text: 'Saved. Publish again to update your live site.' });
      onSaved();
    } catch (err) {
      setMsg({ ok: false, text: errorText(err) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="card" onSubmit={save}>
      <h2>Your business and brand</h2>
      <div className="grid2">
        <div className="field"><label htmlFor="companyName">Company name</label><input id="companyName" name="companyName" defaultValue={c.companyName} required maxLength={80} /></div>
        <div className="field"><label htmlFor="businessType">Business type</label><input id="businessType" name="businessType" defaultValue={c.businessType} required maxLength={120} /></div>
        <div className="field"><label htmlFor="whatTheySell">What you sell</label><input id="whatTheySell" name="whatTheySell" defaultValue={c.whatTheySell ?? ''} maxLength={500} /></div>
        <div className="field"><label htmlFor="businessGoal">Goal</label><input id="businessGoal" name="businessGoal" defaultValue={c.businessGoal ?? ''} maxLength={300} /></div>
        <div className="field"><label htmlFor="currency">Currency</label><select id="currency" name="currency" defaultValue={c.currency ?? 'USD'}>{[...new Set([c.currency ?? 'USD', 'INR', 'USD', 'EUR', 'GBP', 'AED', 'SGD', 'AUD', 'CAD', 'JPY'])].map((x) => <option key={x}>{x}</option>)}</select></div>
      </div>
      <label className="row check"><input type="checkbox" checked={ownColours} onChange={(e) => setOwnColours(e.target.checked)} /> Use my own brand colours</label>
      {ownColours && (
        <div className="grid2">
          <div className="field"><label htmlFor="primaryColor">Main colour</label><input id="primaryColor" name="primaryColor" type="color" defaultValue={c.theme?.primaryColor ?? '#2563eb'} /></div>
          <div className="field"><label htmlFor="accentColor">Highlight colour</label><input id="accentColor" name="accentColor" type="color" defaultValue={c.theme?.accentColor ?? '#0ea5e9'} /></div>
        </div>
      )}
      <div className="field">
        <label htmlFor="logo">Logo</label>
        <div className="row">
          {logo && <img src={logo} alt="Current logo" height={40} />}
          <input id="logo" type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={(e) => e.target.files?.[0] && allowPicture(e.target.files[0]) && uploadLogo(e.target.files[0])} />
          {logo && <button type="button" className="btn ghost small" onClick={() => setLogo(null)}>Remove</button>}
        </div>
      </div>
      <button className="btn" disabled={busy}>Save</button>
      {msg && <p className={msg.ok ? 'okmsg' : 'err'} role="status">{msg.text}</p>}
    </form>
  );
}
