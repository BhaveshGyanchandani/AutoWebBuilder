'use client';

import { useState, type FormEvent } from 'react';
import { api } from '../lib/api';
import { errorText, useApi } from '../lib/hooks';

interface TemplateSummary { id: string; name: string; category: string; description: string; features: string[] }

/** Choose Template -> Business Information -> Generate Content -> (Preview in the manager). */
export function Wizard({ onDone, onCancel }: { onDone: (websiteId: string) => void | Promise<void>; onCancel?: () => void }) {
  const templates = useApi<TemplateSummary[]>('/templates');
  const [templateId, setTemplateId] = useState<string | null>(null);
  const [step, setStep] = useState<'template' | 'info' | 'working'>('template');
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const body: Record<string, string> = { templateId: templateId! };
    for (const k of ['companyName', 'businessType', 'whatTheySell', 'businessGoal']) {
      const v = String(f.get(k) ?? '').trim();
      if (v) body[k] = v;
    }
    setStep('working');
    setError('');
    try {
      setStatus('Creating your website…');
      const site = await api<{ id: string }>('/websites', { method: 'POST', body });
      setStatus('Writing your first draft…');
      await api('/ai/generate-content', { method: 'POST', body: { websiteId: site.id } });
      await onDone(site.id);
    } catch (err) {
      setError(errorText(err));
      setStep('info');
    }
  }

  return (
    <>
      <h1>Create your website</h1>
      <p className="sub">Step {step === 'template' ? 1 : 2} of 2 — {step === 'template' ? 'choose a template' : 'tell us about your business'}</p>
      {error && <p className="err" role="alert">{error}</p>}

      {step === 'template' && (
        <>
          {templates.loading && <p className="muted">Loading templates…</p>}
          {templates.error && <p className="err">{templates.error}</p>}
          <div className="cards" style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(250px,1fr))' }}>
            {templates.data?.map((t) => (
              <button key={t.id} type="button" className={`tpl${templateId === t.id ? ' sel' : ''}`} onClick={() => setTemplateId(t.id)} aria-pressed={templateId === t.id}>
                <h3>{t.name}</h3>
                <span className="badge info">{t.category}</span>
                <p className="muted">{t.description}</p>
              </button>
            ))}
          </div>
          <div className="row">
            <button className="btn" disabled={!templateId} onClick={() => setStep('info')}>Continue</button>
            {onCancel && <button className="btn ghost" onClick={onCancel}>Cancel</button>}
          </div>
        </>
      )}

      {step === 'info' && (
        <form className="card" onSubmit={submit}>
          <div className="grid2">
            <div className="field"><label htmlFor="companyName">Company name *</label><input id="companyName" name="companyName" required maxLength={80} /></div>
            <div className="field"><label htmlFor="businessType">Business type *</label><input id="businessType" name="businessType" required maxLength={120} placeholder="e.g. Furniture manufacturer" /></div>
          </div>
          <div className="field"><label htmlFor="whatTheySell">What do you sell or offer?</label><input id="whatTheySell" name="whatTheySell" maxLength={500} placeholder="e.g. Premium wooden furniture" /></div>
          <div className="field"><label htmlFor="businessGoal">Main goal</label><input id="businessGoal" name="businessGoal" maxLength={300} placeholder="e.g. Increase online sales" /></div>
          <div className="row">
            <button className="btn">Create and generate content</button>
            <button type="button" className="btn ghost" onClick={() => setStep('template')}>Back</button>
          </div>
        </form>
      )}

      {step === 'working' && <p className="card" role="status">{status}</p>}
    </>
  );
}
