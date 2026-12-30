'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useAuth } from '../../lib/auth';

const LINKS = [['/designs', 'Designs'], ['/features', 'Features'], ['/how-it-works', 'How it works'], ['/faq', 'FAQ'], ['/enquire', 'Contact']] as const;

export function SiteHeader() {
  const { user } = useAuth();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);

  return (
    <header className="mk-header">
      <div className="mk-wrap">
        <Link href="/" className="mk-brand">Website Platform<span aria-hidden="true">.</span></Link>
        <button type="button" className="mk-menu" aria-expanded={open} aria-controls="mk-nav" onClick={() => setOpen(!open)}>Menu</button>
        <nav id="mk-nav" className={open ? 'open' : ''} aria-label="Main">
          {LINKS.map(([href, label]) => <Link key={href} href={href} aria-current={path === href ? 'page' : undefined}>{label}</Link>)}
          <Link href={user ? '/dashboard' : '/login'}>{user ? 'My dashboard' : 'Sign in'}</Link>
          <Link href="/create" className="mk-btn">Start your website</Link>
        </nav>
      </div>
    </header>
  );
}
