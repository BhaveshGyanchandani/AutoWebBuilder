'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import { GoogleButton } from '../../components/GoogleButton';
import { api } from '../../lib/api';
import { useAuth } from '../../lib/auth';
import { errorText } from '../../lib/hooks';
import type { Branch } from '../../lib/tree';

/** Sign in -> choose the branch -> choose the leaf -> name it -> the site is created for this customer. */
export default function CreatePage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [tree, setTree] = useState<Branch[]>([]);
  const [branch, setBranch] = useState<Branch | null>(null);
  const [templateId, setTemplateId] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<Branch[]>('/catalog/tree').then(setTree).catch((e) => setError(errorText(e)));
  }, []);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const businessName = String(new FormData(e.currentTarget).get('businessName'));
    setBusy(true);
    setError('');
    try {
      const { websiteId } = await api<{ websiteId: string }>('/onboarding', { method: 'POST', body: { vertical: branch!.id, templateId, businessName } });
      // Fill the pages with starting text; the customer edits it next.
      await api('/ai/generate-content', { method: 'POST', body: { websiteId } }).catch(() => undefined);
      router.replace('/website');
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  }

  if (loading) return <main className="auth"><p className="muted">Loading…</p></main>;

  if (!user) {
    return (
      <main className="auth">
        <p><Link href="/">← Home</Link></p>
        <h1>Create your site</h1>
        <p className="sub">First, sign in so your site and its data are saved to you.</p>
        <div className="card"><GoogleButton /></div>
        <p>Or <Link href="/register">use email and password</Link>.</p>
      </main>
    );
  }

  return (
    <main className="site">
      <p><Link href="/">← Home</Link> · Signed in as {user.email} · <Link href="/dashboard">My dashboard</Link></p>
      <h1>Create your site</h1>
      <h2>1. What kind of shop?</h2>
      <div className="cards">
        {tree.map((b) => (
          <button type="button" key={b.id} className={`tpl${branch?.id === b.id ? ' sel' : ''}`} aria-pressed={branch?.id === b.id} onClick={() => { setBranch(b); setTemplateId(''); }}>
            <h3>{b.label}</h3>
            <span className="muted">{b.description}</span>
          </button>
        ))}
      </div>
      {branch && (
        <>
          <h2>2. Choose a design</h2>
          <div className="cards">
            {branch.templates.map((t) => (
              <button type="button" key={t.id} className={`tpl${templateId === t.id ? ' sel' : ''}`} aria-pressed={templateId === t.id} onClick={() => setTemplateId(t.id)}>
                <h3>{t.name}</h3>
                <span className="muted">{t.description}</span>
              </button>
            ))}
          </div>
        </>
      )}
      {templateId && (
        <form className="card" onSubmit={submit}>
          <h2>3. Name your shop</h2>
          <div className="field"><label htmlFor="businessName">Business name</label><input id="businessName" name="businessName" required minLength={2} maxLength={80} /></div>
          <button className="btn" disabled={busy}>{busy ? 'Creating…' : 'Create my site'}</button>
        </form>
      )}
      {error && <p className="err" role="alert">{error}</p>}
    </main>
  );
}
