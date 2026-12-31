import { bakeryTemplate } from '../bakery-kit';
import { bakeryDefinition } from '../bakery-kit/definition';
import { Cta, HeroButtons, Highlights, Story, Testimonials } from '../bakery-kit/pages';
import type { LayoutProps, StoreData } from '../storefront-kit/build';
import { Scene } from '../storefront-kit/scenes';
import { CartButton, CartDrawer, ProductGrid, SearchForm, SectionHead, Social, safeLogo } from '../storefront-kit/components';
import { phIndex, type Ctx } from '../storefront-kit/context';
import { Icon } from '../storefront-kit/icons';

/* bakery-01 "Golden Crust": a warm neighbourhood bakery. Split hero, rounded cards, serif headings. */

export const bakery01Definition = bakeryDefinition(
  { id: 'bakery-01', name: 'Golden Crust Bakery', description: 'Warm artisan bakery store: home, service, product, gallery and contact, with cart and checkout.' },
  {
    announcement: 'Fresh from the oven every morning · Order by 8pm for next-day pick-up',
    footer: 'Small-batch breads, pastries and cakes, baked by hand every day.',
    hero: { eyebrow: 'Neighbourhood bakery', title: 'Bread worth waking up for.', description: 'Slow-proved loaves, flaky pastries and celebration cakes from {{company}}, baked fresh each morning.', buttonText: 'Order now', secondaryButtonText: 'Our services' },
    story: { title: 'Flour, water, salt and time', description: 'At {{company}} we let the dough take as long as it needs. That patience is what gives our bread its crust and our pastry its layers.' },
    featured: { title: 'Fresh today', description: 'What just came out of our ovens.' },
    productHeader: { title: 'Our bakes', description: 'Breads, pastries, cakes and treats, ready to order.' },
    gallery: { title: 'From our kitchen', description: 'A peek at the bakes that leave our counter every day.' },
  },
);

function Layout({ ctx, page, children, nav }: LayoutProps) {
  const logo = safeLogo(ctx.site.config.logo);
  const announcement = ctx.text('global', 'announcement', 'text');
  const contacts = (['email', 'phone', 'address'] as const).map((k) => ctx.text('global', 'footer', k) || ctx.text('contact', 'details', k)).filter(Boolean);
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      {announcement && <div className="announce"><p>{announcement}</p></div>}
      <header className="site-header">
        <div className="wrap bar">
          <button className="icon-btn menu-btn" type="button" data-nav-toggle aria-label="Open menu" aria-expanded="false" aria-controls="primary-nav"><Icon name="menu" /></button>
          <a className="brand" href={ctx.href('/')} aria-label={`${ctx.companyName} home`}>
            {logo ? <img src={logo} alt="" width={36} height={36} /> : <Icon name="bread" size={30} />}
            <span>{ctx.companyName}</span>
          </a>
          <nav id="primary-nav" className="nav" aria-label="Primary">
            {nav.map((n) => <a key={n.key} href={n.href} {...(page === n.key ? { 'aria-current': 'page' as const } : {})}>{n.label}</a>)}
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
            <h2 className="foot-h">Explore</h2>
            <ul>{nav.map((n) => <li key={n.key}><a href={n.href}>{n.label}</a></li>)}</ul>
          </div>
          <div>
            <h2 className="foot-h">Get in touch</h2>
            <ul className="contact-list">
              {contacts.map((c) => <li key={c}>{c}</li>)}
              {ctx.text('contact', 'details', 'hours') && <li>{ctx.text('contact', 'details', 'hours')}</li>}
              {!contacts.length && <li><a href={ctx.href('/contact/')}>Send us a message</a></li>}
            </ul>
          </div>
        </div>
        <div className="wrap foot-base"><p>© {new Date().getFullYear()} {ctx.companyName}</p></div>
      </footer>
      <CartDrawer ctx={ctx} />
    </>
  );
}

function home(ctx: Ctx, { featured, categories }: StoreData) {
  const img = ctx.media('home', 'hero', 'image');
  return (
    <>
      <section className="hero hero-xl">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <p className="pill">{ctx.text('home', 'hero', 'eyebrow')}</p>
            <h1>{ctx.text('home', 'hero', 'title')}</h1>
            <p className="lead">{ctx.text('home', 'hero', 'description')}</p>
            <HeroButtons ctx={ctx} />
          </div>
          {img ? (
            <img className="hero-photo" src={img.url} alt={img.alt} width={720} height={720} data-lcp="" />
          ) : (
            <Scene kind="bakery" name="hero" label={`Bread and cakes at ${ctx.companyName}`} />
          )}
        </div>
      </section>
      {categories.length > 0 && (
        <section className="sec">
          <div className="wrap">
            <SectionHead center title={ctx.text('home', 'categories', 'title')} description={ctx.text('home', 'categories', 'description')} />
            <div className="cat-grid">
              {categories.slice(0, 4).map((c) => (
                <a key={c.id} className={`cat-tile ph-${phIndex(c.name)}`} href={ctx.categoryHref(c)}>
                  {c.cover && <img src={c.cover} alt="" width={480} height={360} />}
                  <span className="cat-shade" />
                  <span className="cat-info"><strong>{c.name}</strong><small>{c.count} {c.count === 1 ? 'item' : 'items'}</small></span>
                </a>
              ))}
            </div>
          </div>
        </section>
      )}
      <section className="sec alt">
        <div className="wrap">
          <div className="sec-row">
            <SectionHead title={ctx.text('home', 'featured', 'title')} description={ctx.text('home', 'featured', 'description')} />
            <a className="link-arrow" href={ctx.href('/product/')}>All products <Icon name="arrow" size={16} /></a>
          </div>
          {featured.length ? <ProductGrid products={featured} ctx={ctx} /> : <p className="empty-note">Our bakes will appear here soon.</p>}
        </div>
      </section>
      <Highlights ctx={ctx} />
      <Story ctx={ctx} />
      <Testimonials ctx={ctx} />
      <Cta ctx={ctx} />
    </>
  );
}

export const bakery01 = bakeryTemplate({
  definition: bakery01Definition,
  theme: { primary: '#7a3e1d', accent: '#c7741c',  surface: '#fffdf9',  ink: '#2b1b10', muted: '#6f5b4b', line: '#eadbc5', dark: '#2b1b10', radius: '2px', bg: '#f7f0e2', alt: '#efe4cf' },
  art: { gradients: [['#f6e3c5', '#e9c48f'], ['#f7dfc0', '#e3ad6c'], ['#f8e1d6', '#e8b7a0'], ['#f1dccb', '#cfa27f'], ['#f9e6cf', '#edbf85'], ['#efe0c6', '#cdac79'], ['#f3d9bd', '#d79a66'], ['#f6e8d2', '#dfc093']], stroke: '#7a3e1d' },
  css: `
.brand .ic{color:var(--accent)}
.hero-photo{aspect-ratio:1}
.site-header{border-bottom:3px double var(--ink)}
.hero h1{font-size:clamp(3rem,6.2vw,5.4rem);line-height:.98;font-weight:500}
.hero .scene{background:var(--alt);border:1px solid var(--ink);border-radius:999px 999px 0 0;padding:28px 12px 0}
.hero-photo{border-radius:999px 999px 0 0;border:1px solid var(--ink)}
.sec-head h2{border-bottom:3px double var(--ink);padding-bottom:.3em;font-weight:500}
.btn{text-transform:uppercase;letter-spacing:.09em;font-size:.82rem}
`,
  layout: Layout,
  home,
  start: 'warm',
  // Cream paper and square edges, like a printed baker's card.

});
