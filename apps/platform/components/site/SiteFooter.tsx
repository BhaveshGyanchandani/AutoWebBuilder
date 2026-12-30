import Link from 'next/link';

const COLUMNS = (groups: Array<{ name: string; id: string }>) => [
  { title: 'Product', links: [['/designs', 'Designs'], ['/features', 'Features'], ['/how-it-works', 'How to use it'], ['/create', 'Start your website']] },
  { title: 'Designs for', links: groups.map((g) => [`/designs?group=${g.id}`, g.name]) },
  { title: 'Help', links: [['/faq', 'FAQ'], ['/enquire', 'Contact us'], ['/login', 'Sign in'], ['/register', 'Create an account']] },
];

export function SiteFooter({ groups }: { groups: Array<{ name: string; id: string }> }) {
  return (
    <footer className="mk-footer">
      <div className="mk-wrap mk-foot">
        <div>
          <p className="mk-brand"><span className="mk-logo" aria-hidden="true" />Website Platform</p>
          <p>Websites and online shops for local businesses, built from ready designs you can change yourself.</p>
        </div>
        {COLUMNS(groups).map((c) => (
          <nav key={c.title} aria-label={c.title}>
            <h2>{c.title}</h2>
            {c.links.map(([href, label]) => <Link key={href} href={href!}>{label}</Link>)}
          </nav>
        ))}
      </div>
      <Link href="/create" className="mk-wrap mk-giant" aria-label="Make it yours: start your website">
        <svg viewBox="0 0 1000 190" aria-hidden="true">
          <defs>
            <linearGradient id="mk-giant-ink" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset=".55" stopColor="#a797ff" />
              <stop offset="1" stopColor="#d8f94b" />
            </linearGradient>
          </defs>
          <text x="0" y="146" textLength="1000" lengthAdjust="spacingAndGlyphs" fill="url(#mk-giant-ink)">Make it yours.</text>
        </svg>
        <span>Start your website <b aria-hidden="true">→</b></span>
      </Link>
      <div className="mk-wrap mk-base">
        <p>© {new Date().getFullYear()} Website Platform</p>
        <nav aria-label="Quick links">
          <Link href="/designs">Designs</Link>
          <Link href="/how-it-works">How to use it</Link>
          <Link href="/enquire">Contact</Link>
          <a href="#content">Back to top ↑</a>
        </nav>
      </div>
    </footer>
  );
}
