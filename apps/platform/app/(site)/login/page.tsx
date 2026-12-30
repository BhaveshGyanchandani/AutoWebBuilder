'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useState, type FormEvent } from 'react';
import { GoogleButton } from '../../../components/GoogleButton';
import { useAuth } from '../../../lib/auth';
import { errorText } from '../../../lib/hooks';

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const toDashboard = useCallback(() => router.replace('/dashboard'), [router]);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setError('');
    try {
      await login(String(f.get('email')), String(f.get('password')));
      router.replace('/dashboard');
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  }

  return (
    <div className="auth">
      <h1>Sign in</h1>
      <p className="sub">Manage your website and store.</p>
      <div className="card"><GoogleButton onSignedIn={toDashboard} /></div>
      <form className="card" onSubmit={submit}>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" autoComplete="email" required />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" autoComplete="current-password" required />
        </div>
        {error && <p className="err" role="alert">{error}</p>}
        <button className="mk-btn" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
      <p>
        New here? <Link href="/create">Create your site</Link>
      </p>
    </div>
  );
}
