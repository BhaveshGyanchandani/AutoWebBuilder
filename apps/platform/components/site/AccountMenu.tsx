'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../lib/auth';

/** "Log in" for visitors; for someone signed in, their initial with their profile, dashboard and "Log out". */
export function AccountMenu() {
  const { user, loading, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const path = usePathname();

  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !box.current?.contains(e.target as Node)) setOpen(false);
    };
    addEventListener('pointerdown', close);
    addEventListener('keydown', close);
    return () => {
      removeEventListener('pointerdown', close);
      removeEventListener('keydown', close);
    };
  }, [open]);

  if (loading) return null;
  if (!user) return <Link href="/login" className="mk-login">Log in</Link>;

  return (
    <div className="mk-account" ref={box}>
      <button type="button" className="mk-avatar" aria-expanded={open} aria-label={`Account: ${user.email}`} onClick={() => setOpen(!open)}>
        {(user.tenant.name || user.email).charAt(0).toUpperCase()}
      </button>
      {open && (
        <div className="mk-account-menu">
          <p><strong>{user.tenant.name}</strong><span>{user.email}</span></p>
          <Link href="/profile" onClick={() => setOpen(false)}>My profile</Link>
          <Link href="/dashboard">My dashboard</Link>
          <button type="button" onClick={() => { setOpen(false); void logout(); }}>Log out</button>
        </div>
      )}
    </div>
  );
}
