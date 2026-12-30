'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { useAuth } from '../../../lib/auth';
import { errorText } from '../../../lib/hooks';

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setError('');
    try {
      await register(String(f.get('email')), String(f.get('password')), String(f.get('businessName')));
      router.replace('/create');
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  }

  return (
    <div className="auth">
      <h1>Create your account</h1>
      <p className="sub">Pick a template, add your business info, go live.</p>
      <form className="card" onSubmit={submit}>
        <div className="field">
          <label htmlFor="businessName">Business name</label>
          <input id="businessName" name="businessName" required minLength={2} maxLength={80} />
        </div>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" autoComplete="email" required />
        </div>
        <div className="field">
          <label htmlFor="password">Password (10+ characters)</label>
          <input id="password" name="password" type="password" autoComplete="new-password" required minLength={10} maxLength={128} />
        </div>
        {error && <p className="err" role="alert">{error}</p>}
        <button className="mk-btn" disabled={busy}>{busy ? 'Creating…' : 'Create account'}</button>
      </form>
      <p>
        Already have an account? <Link href="/login">Sign in</Link>
      </p>
    </div>
  );
}
