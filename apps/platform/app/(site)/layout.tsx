import Link from 'next/link';
import type { ReactNode } from 'react';
import { SiteHeader } from '../../components/site/SiteHeader';
import { GROUPS } from '../../components/site/parts';
import './site.css';

/** The public website around the dashboard. */
export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="mk">
      <a className="mk-skip" href="#content">Skip to content</a>
      <SiteHeader />
      <main id="content">{children}</main>
      <footer className="mk-footer">
        <div className="mk-wrap">
          <div>
            <p className="mk-brand">Website Platform</p>
            <p>Online shops for local businesses, built from ready designs you can change yourself.</p>
          </div>
          <div>
            <h2>Product</h2>
            <Link href="/designs">Designs</Link>
            <Link href="/features">Features</Link>
            <Link href="/how-it-works">How it works</Link>
          </div>
          <div>
            <h2>Designs for</h2>
            {GROUPS.map((g) => <Link key={g.id} href={`/designs#${g.id}`}>{g.name}</Link>)}
          </div>
          <div>
            <h2>Help</h2>
            <Link href="/faq">FAQ</Link>
            <Link href="/enquire">Contact us</Link>
            <Link href="/login">Sign in</Link>
          </div>
        </div>
        <p className="mk-wrap mk-small">© {new Date().getFullYear()} Website Platform</p>
      </footer>
    </div>
  );
}
