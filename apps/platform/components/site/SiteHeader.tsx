'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useAuth } from '../../lib/auth';
import { AccountMenu } from './AccountMenu';
import type { Design } from './catalogue';
import { SearchDialog } from './SearchDialog';

const LINKS = [['/features', 'Features'], ['/how-it-works', 'How to use'], ['/faq', 'FAQ'], ['/enquire', 'Contact']] as const;

export function SiteHeader({ designs, groups }: { designs: Design[]; groups: Array<{ name: string; id: string; count: number }> }) {
  const { user } = useAuth();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setOpen(false);
    setMenu(false);
    setSearch(false);
  }, [path]);
  useEffect(() => {
    const onScroll = () => setScrolled(scrollY > 8);
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearch(true);
      }
      if (e.key === 'Escape') {
        setMenu(false);
        setOpen(false);
      }
    };
    onScroll();
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('keydown', onKey);
    return () => {
      removeEventListener('scroll', onScroll);
      removeEventListener('keydown', onKey);
    };
  }, []);

  const current = (href: string) => (path === href ? ('page' as const) : undefined);

  return (
    <header className={`mk-header${scrolled || open || menu ? ' solid' : ''}`}>
      <div className="mk-bar">
        <Link href="/" className="mk-brand"><span className="mk-logo" aria-hidden="true" />Website Platform</Link>
        <nav id="mk-nav" className={open ? 'open' : ''} aria-label="Main">
          <div className="mk-drop" onMouseLeave={() => setMenu(false)}>
            <Link href="/designs" aria-current={current('/designs')} aria-expanded={menu} aria-controls="mk-designs-menu" onClick={() => { setMenu(false); setOpen(false); }} onMouseEnter={() => setMenu(true)} onFocus={() => setMenu(true)}>Designs</Link>
            <div id="mk-designs-menu" className={`mk-mega${menu ? ' open' : ''}`}>
              {groups.map((g) => (
                <Link key={g.id} href={`/designs?group=${g.id}`} onClick={() => setMenu(false)}><strong>{g.name}</strong><span>{g.count} {g.count === 1 ? 'design' : 'designs'}</span></Link>
              ))}
              <Link href="/designs" className="all" onClick={() => setMenu(false)}><strong>See all {designs.length} designs →</strong></Link>
            </div>
          </div>
          {LINKS.map(([href, label]) => <Link key={href} href={href} aria-current={current(href)}>{label}</Link>)}
          {!user && <Link href="/login" className="mk-signin">Log in</Link>}
        </nav>
        <div className="mk-tools">
          <button type="button" className="mk-searchbtn" onClick={() => setSearch(true)}>
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>
            <span>Search</span><kbd>⌘K</kbd>
          </button>
          <AccountMenu />
          <Link href="/create" className="mk-btn small">Start now</Link>
          <button type="button" className="mk-menu" aria-expanded={open} aria-controls="mk-nav" onClick={() => setOpen(!open)}><i /><i /><span className="mk-sr">Menu</span></button>
        </div>
      </div>
      <SearchDialog designs={designs} open={search} onClose={() => setSearch(false)} />
    </header>
  );
}
