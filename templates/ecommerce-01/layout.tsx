import type { ReactNode } from 'react';
import { CartButton, CartDrawer, SearchForm, Social, safeLogo } from '../storefront-kit/components';
import type { Ctx } from '../storefront-kit/context';
import { Icon } from '../storefront-kit/icons';

/** Header, announcement bar, cart drawer and footer shared by every page. */
export function Layout({ ctx, page, categoryNav, children }: { ctx: Ctx; page: string; categoryNav: Array<{ name: string; href: string }>; children: ReactNode }) {
  const logo = safeLogo(ctx.site.config.logo);
  const announcement = ctx.text('global', 'announcement', 'text');
  const email = ctx.text('global', 'footer', 'email');
  const phone = ctx.text('global', 'footer', 'phone');
  const address = ctx.text('global', 'footer', 'address');
  const nav: Array<[string, string, string]> = [['shop', '/shop/', 'Shop'], ['about', '/about/', 'About'], ['contact', '/contact/', 'Contact']];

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
            {nav.map(([key, path, label]) => <a key={key} href={ctx.href(path)} {...(page === key ? { 'aria-current': 'page' as const } : {})}>{label}</a>)}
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
              <li><a href={ctx.href('/about/')}>About us</a></li>
              <li><a href={ctx.href('/contact/')}>Contact</a></li>
              <li><a href={ctx.href('/cart/')}>Your cart</a></li>
            </ul>
          </div>
          <div>
            <h2 className="foot-h">Get in touch</h2>
            <ul className="contact-list">
              {email && <li><Icon name="mail" size={16} /> <a href={`mailto:${email}`}>{email}</a></li>}
              {phone && <li><Icon name="phone" size={16} /> {phone}</li>}
              {address && <li><Icon name="pin" size={16} /> {address}</li>}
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

