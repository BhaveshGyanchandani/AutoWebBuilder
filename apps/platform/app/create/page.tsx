'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type FormEvent } from 'react';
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
  const [find, setFind] = useState('');
  const designs = useRef<HTMLHeadingElement>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<Branch[]>('/catalog/tree')
      .then((list) => {
        setTree(list);
        // "Use this design" on the public website brings the choice along.
        const wanted = new URLSearchParams(window.location.search).get('design');
        const from = list.find((b) => b.templates.some((t) => t.id === wanted));
        if (from && wanted) {
          setBranch(from);
          setTemplateId(wanted);
        }
      })
      .catch((e) => setError(errorText(e)));
  }, []);

  const wanted = find.trim().toLowerCase();
  const shown = tree.filter((b) => !wanted || `${b.label} ${b.group} ${b.description} ${b.templates.map((t) => t.name).join(' ')}`.toLowerCase().includes(wanted));
  const groups = [...new Set(shown.map((b) => b.group))];

  /** With one design there is nothing to choose, so it is chosen already. */
  function pick(b: Branch) {
    setBranch(b);
    setTemplateId(b.templates.length === 1 ? b.templates[0]!.id : '');
  }
  useEffect(() => {
    if (branch) designs.current?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  }, [branch]);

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
      <h2>1. What kind of business?</h2>
      <div className="field"><label htmlFor="find">Find yours</label><input id="find" type="search" value={find} onChange={(e) => setFind(e.target.value)} placeholder="Shoes, clinic, wedding…" autoComplete="off" /></div>
      {tree.length > 0 && !shown.length && <p className="muted" role="status">Nothing by that name. Try another word, or choose “Other shop”.</p>}
      {groups.map((group) => (
      <section key={group} aria-label={group}>
      <h3>{group}</h3>
      <div className="cards">
        {shown.filter((b) => b.group === group).map((b) => (
          <button type="button" key={b.id} className={`tpl${branch?.id === b.id ? ' sel' : ''}`} aria-pressed={branch?.id === b.id} onClick={() => pick(b)}>
            <h3>{b.label}</h3>
            <span className="muted">{b.description}</span>
          </button>
        ))}
      </div>
      </section>
      ))}
      {branch && (
        <>
          <h2 ref={designs}>2. Choose a design</h2>
          <div className="cards">
            {branch.templates.map((t) => (
              <div key={t.id}>
                <button type="button" className={`tpl${templateId === t.id ? ' sel' : ''}`} aria-pressed={templateId === t.id} onClick={() => setTemplateId(t.id)}>
                  <h3>{t.name}</h3>
                  <span className="muted">{t.description}</span>
                </button>
                <p><a href={`/demos/${t.id}`} target="_blank" rel="noreferrer">See the demo of {t.name}</a></p>
              </div>
            ))}
          </div>
        </>
      )}
      {templateId && (
        <form className="card" onSubmit={submit}>
          <h2>3. Name your business</h2>
          <div className="field"><label htmlFor="businessName">Business name</label><input id="businessName" name="businessName" required minLength={2} maxLength={80} /></div>
          <button className="btn" disabled={busy}>{busy ? 'Creating…' : 'Create my site'}</button>
        </form>
      )}
      {error && <p className="err" role="alert">{error}</p>}
    </main>
  );
}
