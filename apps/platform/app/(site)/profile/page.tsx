'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import type { ProfileDto } from '@website-platform/types';
import { api, ApiError } from '../../../lib/api';
import { useAuth } from '../../../lib/auth';

const FIELDS = [
  ['fullName', 'Full name', 80, 'name'],
  ['phone', 'Phone', 30, 'tel'],
  ['address', 'Address', 200, 'street-address'],
  ['city', 'City', 80, 'address-level2'],
  ['state', 'State', 80, 'address-level1'],
  ['postalCode', 'PIN / postal code', 20, 'postal-code'],
  ['country', 'Country', 80, 'country-name'],
] as const;
type Key = (typeof FIELDS)[number][0] | 'about';
type Form = Record<Key, string>;

const formOf = (p: ProfileDto) => Object.fromEntries([...FIELDS.map(([k]) => k), 'about' as const].map((k) => [k, p[k] ?? ''])) as Form;

export default function ProfilePage() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const [profile, setProfile] = useState<ProfileDto | null>(null);
  const [form, setForm] = useState<Form | null>(null);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!loading && !user) router.replace('/login');
  }, [loading, user, router]);
  useEffect(() => {
    if (!user) return;
    api<ProfileDto>('/account/profile').then(
      (p) => { setProfile(p); setForm(formOf(p)); },
      () => setError('Your profile could not be loaded. Please try again in a minute.'),
    );
  }, [user]);

  async function save(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    setSaved(false);
    try {
      const p = await api<ProfileDto>('/account/profile', { method: 'PUT', body: form });
      setProfile(p);
      setForm(formOf(p));
      setSaved(true);
    } catch (err) {
      setError(err instanceof ApiError ? (err.details?.[0]?.message ?? err.message) : 'Could not save. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  const change = (k: Key, v: string) => {
    setSaved(false);
    setForm((f) => ({ ...f!, [k]: v }));
  };
  const done = form ? Object.values(form).filter(Boolean).length : 0;
  const total = FIELDS.length + 1;

  if (loading || !user) return <div className="mk-wrap mk-profile"><p>Loading…</p></div>;
  return (
    <div className="mk-wrap mk-profile">
      <header>
        <span className="mk-avatar big" aria-hidden="true">{(form?.fullName || user.tenant.name).charAt(0).toUpperCase()}</span>
        <div>
          <h1>{form?.fullName || 'Your profile'}</h1>
          <p>{user.tenant.name} · {user.email}{profile && ` · joined ${new Date(profile.memberSince).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}`}</p>
        </div>
      </header>
      <div className="mk-profile-grid">
        <aside>
          <p><strong>{done} of {total}</strong> details filled in</p>
          <progress max={total} value={done} aria-label="Profile completed" />
          <Link href="/dashboard" className="mk-btn ghost small">My dashboard</Link>
          <button type="button" className="mk-btn ghost small" onClick={() => logout().then(() => router.replace('/'))}>Log out</button>
        </aside>
        {form ? (
          <form className="card" onSubmit={save}>
            <h2>Your details</h2>
            <div className="mk-fields">
              {FIELDS.map(([key, label, max, auto]) => (
                <label key={key} className={key === 'address' ? 'wide' : undefined}>
                  {label}
                  <input value={form[key]} maxLength={max} autoComplete={auto} type={key === 'phone' ? 'tel' : 'text'} onChange={(e) => change(key, e.target.value)} />
                </label>
              ))}
              <label className="wide">
                About you and your business
                <textarea rows={4} maxLength={500} value={form.about} onChange={(e) => change('about', e.target.value)} />
              </label>
            </div>
            {error && <p className="err" role="alert">{error}</p>}
            <button type="submit" className="mk-btn" disabled={busy}>{busy ? 'Saving…' : 'Save details'}</button>
            <span role="status">{saved ? 'Saved ✓' : ''}</span>
          </form>
        ) : (
          <p className={error ? 'err' : ''}>{error || 'Loading your details…'}</p>
        )}
      </div>
    </div>
  );
}
