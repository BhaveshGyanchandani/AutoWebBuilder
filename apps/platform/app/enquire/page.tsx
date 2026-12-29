'use client';

import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import { api } from '../../lib/api';
import { errorText } from '../../lib/hooks';
import type { Branch } from '../../lib/tree';

export default function EnquirePage() {
  const [tree, setTree] = useState<Branch[]>([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  useEffect(() => {
    api<Branch[]>('/catalog/tree').then(setTree).catch(() => setTree([]));
  }, []);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fields = Object.fromEntries([...new FormData(e.currentTarget)].filter(([, v]) => v !== ''));
    setBusy(true);
    setError('');
    try {
      await api('/enquiries', { method: 'POST', body: fields });
      setSent(true);
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  }

  return (
    <main className="auth">
      <p><Link href="/">← Home</Link></p>
      <h1>Enquire</h1>
      {sent ? (
        <p className="okmsg">Thank you. We have your message and will be in touch.</p>
      ) : (
        <form className="card" onSubmit={submit}>
          <div className="field"><label htmlFor="name">Your name</label><input id="name" name="name" required minLength={2} maxLength={80} /></div>
          <div className="field"><label htmlFor="email">Email</label><input id="email" name="email" type="email" required /></div>
          <div className="field"><label htmlFor="phone">Phone (optional)</label><input id="phone" name="phone" maxLength={30} /></div>
          <div className="field">
            <label htmlFor="vertical">Kind of shop</label>
            <select id="vertical" name="vertical" defaultValue="">
              <option value="">Not sure yet</option>
              {tree.map((b) => <option key={b.id} value={b.id}>{b.label}</option>)}
            </select>
          </div>
          <div className="field"><label htmlFor="message">What do you need?</label><textarea id="message" name="message" required minLength={5} maxLength={2000} /></div>
          {error && <p className="err" role="alert">{error}</p>}
          <button className="btn" disabled={busy}>{busy ? 'Sending…' : 'Send enquiry'}</button>
        </form>
      )}
    </main>
  );
}
