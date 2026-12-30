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
      <p className="mk-wrap mk-giant" aria-hidden="true">Make it yours.</p>
      <p className="mk-wrap mk-small">© {new Date().getFullYear()} Website Platform</p>
    </footer>
  );
}
