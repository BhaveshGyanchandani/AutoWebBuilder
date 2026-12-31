'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import { useAuth } from '../../lib/auth';

const NAV = [
  ['/dashboard', 'Home', '🏠'],
  ['/website', 'My website', '🖥️'],
  ['/products', 'Products', '🏷️'],
  ['/inventory', 'Stock', '📦'],
  ['/orders', 'Orders', '🧾'],
  ['/customers', 'Customers', '👥'],
  ['/profile', 'My profile', '👤'],
] as const;

export default function AppLayout({ children }: { children: ReactNode }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const path = usePathname();

  useEffect(() => {
    if (!loading && !user) router.replace('/login');
  }, [loading, user, router]);

  const admin = user?.role === 'PLATFORM_ADMIN';
  const links = admin ? [...NAV, ['/enquiries', 'Enquiries', '✉️'] as const] : NAV;

  if (loading || !user) return <main className="auth"><p className="muted">Loading…</p></main>;

  return (
    <div className="shell">
      <aside className="side">
        <div className="brand">{user.tenant.name}{admin && <> <span className="badge info">Admin</span></>}</div>
        {links.map(([href, label, icon]) => (
          <Link key={href} href={href} className={`nav${path.startsWith(href) ? ' active' : ''}`}>
            <span aria-hidden="true">{icon}</span> {label}
          </Link>
        ))}
        <div className="who">
          {user.email}
          <br />
          <button className="btn ghost small" style={{ marginTop: 8 }} onClick={() => logout().then(() => router.replace('/login'))}>
            Log out
          </button>
        </div>
      </aside>
      <main className="main">{children}</main>
    </div>
  );
}
