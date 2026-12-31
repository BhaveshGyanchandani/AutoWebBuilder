/** The header and footer round every page. One piece of markup each; the stylesheet arranges it. */
import type { ReactElement } from 'react';
import type { LayoutProps } from '../storefront-kit/build';
import { CartButton, CartDrawer, SearchForm, Social, safeLogo } from '../storefront-kit/components';
import { Icon } from '../storefront-kit/icons';
import { lines } from './pages';

/**
 * bar: name left, menu beside it · split: menu, name, tools · stack: large name over a ruled menu ·
 * float: a rounded bar that hovers · block: ruled cells · over: lies on the first picture ·
 * side: a column down the left · desk: a line of practical details above.
 */
export type HeaderStyle = 'bar' | 'split' | 'stack' | 'float' | 'block' | 'over' | 'side' | 'desk' | 'call' | 'tabs' | 'index';
export type FooterStyle = 'columns' | 'giant' | 'centre' | 'panel' | 'ledger' | 'light' | 'sheet' | 'colophon' | 'slim';

const tel = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`;

/** legal: [path, label] of the privacy and terms pages, for designs that have them. */
export const studioShell = (header: HeaderStyle, footer: FooterStyle, legal: Array<[string, string]> = []) =>
  function StudioLayout({ ctx, page, categoryNav, children, nav }: LayoutProps): ReactElement {
    const logo = safeLogo(ctx.site.config.logo);
    const announcement = ctx.text('global', 'announcement', 'text');
    const [email, phone, address] = (['email', 'phone', 'address'] as const).map((k) => ctx.text('global', 'footer', k) || ctx.text('contact', 'details', k)) as [string, string, string];
    const hours = ctx.text('contact', 'details', 'hours');
    const links = nav.filter((n) => n.key !== 'home');
    const name = (
      <a className="brand" href={ctx.href('/')} aria-label={`${ctx.companyName} home`}>
        {logo && <img src={logo} alt="" width={36} height={36} />}
        <span>{ctx.companyName}</span>
      </a>
    );
    return (
      <>
        <a className="skip" href="#main">Skip to content</a>
        {header === 'desk' ? (
          <div className="hd-top"><div className="wrap">
            <p>{announcement}</p>
            <ul>
              {hours && <li><Icon name="clock" size={15} /> {hours.split('\n')[0]}</li>}
              {phone && <li><a href={tel(phone)}><Icon name="phone" size={15} /> {phone}</a></li>}
            </ul>
          </div></div>
        ) : announcement ? <div className="announce"><p>{announcement}</p></div> : null}
        <header className={`site-header hd-${header}`}>
          <div className="wrap bar">
            {header === 'index' ? (
              <button className="icon-btn menu-btn" type="button" data-nav-toggle aria-expanded="false" aria-controls="primary-nav">Menu</button>
            ) : (
              <button className="icon-btn menu-btn" type="button" data-nav-toggle aria-label="Open menu" aria-expanded="false" aria-controls="primary-nav"><Icon name="menu" /></button>
            )}
            {name}
            <nav id="primary-nav" className="nav" aria-label="Primary">
              {links.map(({ key, href, label }) => <a key={key} href={href} {...(page === key ? { 'aria-current': 'page' as const } : {})}>{label}</a>)}
              {header !== 'tabs' && categoryNav.slice(0, 4).map((c) => <a key={c.href} className="nav-cat" href={c.href}>{c.name}</a>)}
              {header === 'index' && <p className="nav-meta">{lines([phone, email, hours].filter(Boolean).join('\n'))}</p>}
            </nav>
            <div className="actions">
              {header === 'call' && phone ? (
                <a className="hd-tel" href={tel(phone)}><small>Call us</small><strong>{phone}</strong></a>
              ) : ctx.enquire ? (
                <a className="btn sm" href={ctx.href('/contact/')}>{ctx.enquire}</a>
              ) : (
                <><SearchForm ctx={ctx} /><CartButton ctx={ctx} /></>
              )}
            </div>
          </div>
        </header>

        <main id="main">{children}</main>

        {header === 'call' && phone ? (
          <div className="hd-callbar"><a href={tel(phone)}>Call {phone}</a><a href={ctx.href('/contact/')}>{ctx.enquire ?? 'Write to us'}</a></div>
        ) : null}

        <footer className={`site-footer ft-${footer}`}>
          {footer === 'sheet' ? (
            <div className="wrap">
              <div className="sheet">
                <div><p className="foot-brand">{ctx.companyName}</p><p>{ctx.text('global', 'footer', 'description')}</p><Social ctx={ctx} /></div>
                <dl>
                  {hours && <div><dt>Open</dt><dd>{lines(hours)}</dd></div>}
                  {address && <div><dt>Address</dt><dd>{address}</dd></div>}
                  {phone && <div><dt>Phone</dt><dd><a href={tel(phone)}>{phone}</a></dd></div>}
                  {email && <div><dt>Email</dt><dd><a href={`mailto:${email}`}>{email}</a></dd></div>}
                </dl>
              </div>
              <nav className="sheet-links" aria-label="Footer">{links.map((n) => <a key={n.key} href={n.href}>{n.label}</a>)}</nav>
            </div>
          ) : footer === 'colophon' ? (
            <div className="wrap">
              <p className="invite">{ctx.text('global', 'footer', 'description')} <a href={ctx.href('/contact/')}>{ctx.enquire ?? 'Write to us'}</a></p>
              <div className="cols">
                <div><p className="foot-brand">{ctx.companyName}</p><p>{lines([address, hours].filter(Boolean).join('\n'))}</p><Social ctx={ctx} /></div>
                <ul>{links.map((n) => <li key={n.key}><a href={n.href}>{n.label}</a></li>)}</ul>
                <ul>
                  {phone && <li><a href={tel(phone)}>{phone}</a></li>}
                  {email && <li><a href={`mailto:${email}`}>{email}</a></li>}
                </ul>
              </div>
            </div>
          ) : footer === 'slim' ? (
            <div className="wrap slim">
              <p className="foot-brand">{ctx.companyName}</p>
              <ul>{links.map((n) => <li key={n.key}><a href={n.href}>{n.label}</a></li>)}</ul>
              <ul>
                {phone && <li><a href={tel(phone)}>{phone}</a></li>}
                {email && <li><a href={`mailto:${email}`}>{email}</a></li>}
              </ul>
              {(address || hours) && <p className="foot-where">{[address, hours.split('\n').join(', ')].filter(Boolean).join(' · ')}</p>}
            </div>
          ) : (
          <div className="wrap foot-grid">
            <div className="foot-about">
              <p className="foot-brand">{ctx.companyName}</p>
              <p className="muted-on-dark">{ctx.text('global', 'footer', 'description')}</p>
              <Social ctx={ctx} />
            </div>
            <div>
              <h2 className="foot-h">{ctx.listing.label}</h2>
              <ul>
                <li><a href={ctx.href(ctx.listing.path)}>{ctx.words.all}</a></li>
                {categoryNav.slice(0, 5).map((c) => <li key={c.href}><a href={c.href}>{c.name}</a></li>)}
              </ul>
            </div>
            <div>
              <h2 className="foot-h">{ctx.companyName}</h2>
              <ul>
                {links.filter((n) => n.key !== 'shop').map((n) => <li key={n.key}><a href={n.href}>{n.label}</a></li>)}
                {!ctx.enquire && <li><a href={ctx.href('/cart/')}>{ctx.words.cart}</a></li>}
              </ul>
            </div>
            <div>
              <h2 className="foot-h">Find us</h2>
              <ul className="contact-list">
                {email && <li><Icon name="mail" size={16} /> <a href={`mailto:${email}`}>{email}</a></li>}
                {phone && <li><Icon name="phone" size={16} /> <a href={tel(phone)}>{phone}</a></li>}
                {address && <li><Icon name="pin" size={16} /> <span>{address}</span></li>}
                {hours && <li><Icon name="clock" size={16} /> <span>{lines(hours)}</span></li>}
              </ul>
            </div>
          </div>
          )}
          {footer === 'giant' && <p className="wrap foot-giant" aria-hidden="true">{ctx.companyName}</p>}
          <div className="wrap foot-base"><p>© {new Date().getFullYear()} {ctx.companyName}. All rights reserved.{legal.length > 0 && <span className="foot-legal">{legal.map(([path, label]) => <a key={path} href={ctx.href(path)}>{label}</a>)}</span>}</p></div>
        </footer>

        <CartDrawer ctx={ctx} />
      </>
    );
  };
