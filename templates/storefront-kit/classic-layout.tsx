import type { LayoutProps } from './build';
import { CartButton, CartDrawer, SearchForm, Social, safeLogo } from './components';
import { Icon } from './icons';

/** Header, announcement bar, cart drawer and footer shared by every page. */
export function Layout({ ctx, page, categoryNav, children, nav }: LayoutProps) {
  const logo = safeLogo(ctx.site.config.logo);
  const announcement = ctx.text('global', 'announcement', 'text');
  const [email, phone, address] = (['email', 'phone', 'address'] as const).map((k) => ctx.text('global', 'footer', k) || ctx.text('contact', 'details', k)) as [string, string, string];
  const hours = ctx.text('contact', 'details', 'hours');
  // The shop's name already links home.
  const links = nav.filter((n) => n.key !== 'home');

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      {announcement && <div className="announce"><p>{announcement}</p></div>}
      <header className="site-header">
        <div className="wrap bar">
          <button className="icon-btn menu-btn" type="button" data-nav-toggle aria-label="Open menu" aria-expanded="false" aria-controls="primary-nav"><Icon name="menu" /></button>
          <a className="brand" href={ctx.href('/')} aria-label={`${ctx.companyName} home`}>
            {logo && <img src={logo} alt="" width={36} height={36} />}
            <span>{ctx.companyName}</span>
          </a>
          <nav id="primary-nav" className="nav" aria-label="Primary">
            {links.map(({ key, href, label }) => <a key={key} href={href} {...(page === key ? { 'aria-current': 'page' as const } : {})}>{label}</a>)}
            {categoryNav.slice(0, 4).map((c) => <a key={c.href} className="nav-cat" href={c.href}>{c.name}</a>)}
          </nav>
          <div className="actions">
            <SearchForm ctx={ctx} />
            <CartButton ctx={ctx} />
          </div>
        </div>
      </header>

      <main id="main">{children}</main>

      <footer className="site-footer">
        <div className="wrap foot-grid">
          <div>
            <p className="foot-brand">{ctx.companyName}</p>
            <p className="muted-on-dark">{ctx.text('global', 'footer', 'description')}</p>
            <Social ctx={ctx} />
          </div>
          <div>
            <h2 className="foot-h">Shop</h2>
            <ul>
              <li><a href={ctx.href('/shop/')}>All products</a></li>
              {categoryNav.slice(0, 5).map((c) => <li key={c.href}><a href={c.href}>{c.name}</a></li>)}
            </ul>
          </div>
          <div>
            <h2 className="foot-h">Company</h2>
            <ul>
              {links.filter((n) => n.key !== 'shop').map((n) => <li key={n.key}><a href={n.href}>{n.label}</a></li>)}
              <li><a href={ctx.href('/cart/')}>Your cart</a></li>
            </ul>
          </div>
          <div>
            <h2 className="foot-h">Get in touch</h2>
            <ul className="contact-list">
              {email && <li><Icon name="mail" size={16} /> <a href={`mailto:${email}`}>{email}</a></li>}
              {phone && <li><Icon name="phone" size={16} /> <a href={`tel:${phone.replace(/[^\d+]/g, '')}`}>{phone}</a></li>}
              {address && <li><Icon name="pin" size={16} /> {address}</li>}
              {hours && <li><Icon name="clock" size={16} /> {hours}</li>}
              {!email && !phone && !address && <li><a href={ctx.href('/contact/')}>Send us a message</a></li>}
            </ul>
          </div>
        </div>
        <div className="wrap foot-base"><p>© {new Date().getFullYear()} {ctx.companyName}. All rights reserved.</p></div>
      </footer>

      <CartDrawer ctx={ctx} />
    </>
  );
}

