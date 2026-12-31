import { bakeryTemplate } from '../bakery-kit';
import { bakeryDefinition } from '../bakery-kit/definition';
import { Cta, HeroButtons, Highlights, Story, Testimonials } from '../bakery-kit/pages';
import type { LayoutProps, StoreData } from '../storefront-kit/build';
import { CartButton, CartDrawer, ProductGrid, SearchForm, SectionHead, Social, safeLogo } from '../storefront-kit/components';
import { Scene } from '../storefront-kit/scenes';
import type { Ctx } from '../storefront-kit/context';
import { Icon } from '../storefront-kit/icons';

/* bakery-03 "Hearth & Rye": a dark, rustic sourdough house. Editorial type and a menu-board price list. */

export const bakery03Definition = bakeryDefinition(
  { id: 'bakery-03', name: 'Hearth & Rye Sourdough', description: 'Dark, rustic sourdough house with a menu-board home page, service and gallery pages.' },
  {
    announcement: 'Wood-fired loaves · Limited bake each day',
    footer: 'Naturally leavened bread and honest bakes from a small hearth.',
    hero: { eyebrow: 'Naturally leavened', title: 'Fire. Flour. Patience.', description: '{{company}} bakes sourdough the old way: long fermentation, a hot hearth and nothing added.', buttonText: 'Order the bake', secondaryButtonText: 'Wholesale & events' },
    story: { title: 'A starter with a history', description: 'Our starter is fed every day at {{company}}. It gives each loaf its open crumb, deep crust and gentle tang.' },
    featured: { title: 'From the hearth', description: 'Today, while it lasts.' },
    productHeader: { title: 'The bake list', description: 'Loaves, rolls and sweet things from the oven.' },
    gallery: { title: 'Crust & crumb', description: 'Moments from the bakehouse.' },
  },
);

function Layout({ ctx, page, children, nav }: LayoutProps) {
  const logo = safeLogo(ctx.site.config.logo);
  const announcement = ctx.text('global', 'announcement', 'text');
  const contacts = (['address', 'phone', 'email'] as const).map((k) => ctx.text('global', 'footer', k) || ctx.text('contact', 'details', k)).filter(Boolean);
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="site-header">
        <div className="wrap bar">
          <button className="icon-btn menu-btn" type="button" data-nav-toggle aria-label="Open menu" aria-expanded="false" aria-controls="primary-nav"><Icon name="menu" /></button>
          <a className="brand" href={ctx.href('/')} aria-label={`${ctx.companyName} home`}>
            {logo && <img src={logo} alt="" width={36} height={36} />}
            <span>{ctx.companyName}</span>
          </a>
          <nav id="primary-nav" className="nav" aria-label="Primary">
            {nav.map(({ key, href, label }) => <a key={key} href={href} {...(page === key ? { 'aria-current': 'page' as const } : {})}>{label}</a>)}
          </nav>
          <div className="actions">
            <SearchForm ctx={ctx} />
            <CartButton ctx={ctx} />
          </div>
        </div>
      </header>
      {announcement && <div className="announce"><p>{announcement}</p></div>}
      <main id="main">{children}</main>
      <footer className="site-footer">
        <div className="wrap foot-grid">
          <div>
            <p className="foot-brand">{ctx.companyName}</p>
            <p className="muted-on-dark">{ctx.text('global', 'footer', 'description')}</p>
          </div>
          <div>
            <h2 className="foot-h">Pages</h2>
            <ul>{nav.map(({ key, href, label }) => <li key={key}><a href={href}>{label}</a></li>)}</ul>
          </div>
          <div>
            <h2 className="foot-h">Find us</h2>
            <ul className="contact-list">
              {contacts.map((c) => <li key={c}>{c}</li>)}
              <li>{ctx.text('contact', 'details', 'hours')}</li>
            </ul>
            <Social ctx={ctx} />
          </div>
        </div>
        <div className="wrap foot-base"><p>© {new Date().getFullYear()} {ctx.companyName}</p></div>
      </footer>
      <CartDrawer ctx={ctx} />
    </>
  );
}

function home(ctx: Ctx, { products, featured, categories }: StoreData) {
  const img = ctx.media('home', 'hero', 'image');
  const menu = categories.length
    ? categories.slice(0, 4).map((c) => ({ name: c.name, href: ctx.categoryHref(c), items: products.filter((p) => p.category?.id === c.id).slice(0, 5) }))
    : [{ name: 'Today', href: ctx.href('/product/'), items: products.slice(0, 8) }];
  return (
    <>
      <section className={`hero${img ? ' has-photo' : ''}`}>
        {img && <img className="hero-bg" src={img.url} alt="" width={1600} height={900} data-lcp="" />}
        <div className="wrap center">
          <p className="pill">{ctx.text('home', 'hero', 'eyebrow')}</p>
          <h1>{ctx.text('home', 'hero', 'title')}</h1>
          <p className="lead">{ctx.text('home', 'hero', 'description')}</p>
          <HeroButtons ctx={ctx} />
          {!img && <div className="hero-scene"><Scene kind="bakery" name="hero" label={`The counter at ${ctx.companyName}`} /></div>}
        </div>
      </section>
      <Highlights ctx={ctx} />
      {products.length > 0 && (
        <section className="sec alt">
          <div className="wrap">
            <SectionHead center title={ctx.text('home', 'categories', 'title')} description={ctx.text('home', 'categories', 'description')} />
            <div className="menu-board">
              {menu.map((m) => (
                <div className="menu-col" key={m.name}>
                  <h3><a href={m.href}>{m.name}</a></h3>
                  <ul>
                    {m.items.map((p) => (
                      <li key={p.id}><a href={ctx.productHref(p)}>{p.name}</a><span className="dots" /><span>{ctx.money(p.discountPrice ?? p.price)}</span></li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
      <section className="sec">
        <div className="wrap">
          <div className="sec-row">
            <SectionHead title={ctx.text('home', 'featured', 'title')} description={ctx.text('home', 'featured', 'description')} />
            <a className="link-arrow" href={ctx.href('/product/')}>The full list <Icon name="arrow" size={16} /></a>
          </div>
          {featured.length ? <ProductGrid products={featured} ctx={ctx} /> : <p className="empty-note">The oven is warming up.</p>}
        </div>
      </section>
      <Story ctx={ctx} />
      <Testimonials ctx={ctx} />
      <Cta ctx={ctx} />
    </>
  );
}

export const bakery03 = bakeryTemplate({
  definition: bakery03Definition,
  featuredCount: 4,
  theme: { primary: '#d9a441', accent: '#e8b65a', bg: '#15110e', surface: '#1f1915', alt: '#1b1613', ink: '#f3eadc', muted: '#b3a491', line: '#362c23', dark: '#0e0b09', radius: '4px', heading: 'Georgia,"Times New Roman",serif' },
  art: { gradients: [['#3a2c1e', '#241b13'], ['#43301c', '#2a1e12'], ['#3b2723', '#251916'], ['#332b21', '#201b15'], ['#41331f', '#281f13'], ['#2f2a22', '#1d1a15'], ['#3d2a1a', '#261a10'], ['#35301f', '#211e13']], stroke: '#d9a441' },
  css: `
.btn,.btn:hover{color:#17110a}.btn.ghost{color:var(--ink)}.btn.light{background:var(--ink);border-color:var(--ink);color:#17110a}
.announce{background:var(--surface);color:var(--primary);border-bottom:1px solid var(--line);text-transform:uppercase;letter-spacing:.18em;font-size:.72rem}
.brand,.site-header .nav a{text-transform:uppercase;letter-spacing:.12em}@media(min-width:900px){.brand{white-space:nowrap;font-size:1.05rem}}.site-header .nav a{font-size:.8rem}
.hero-scene{max-width:760px;margin:36px auto 0}
.hero{text-align:center;padding:96px 0;background:radial-gradient(700px 380px at 50% 110%,rgba(217,120,45,.28),transparent)}
.hero h1{font-size:clamp(3rem,9vw,6.5rem);font-weight:400}.hero .lead{margin-inline:auto}.hero .cta-row{justify-content:center}
.hero-bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.28}.hero .wrap{position:relative}
.menu-board{display:grid;gap:44px;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));border-top:1px solid var(--line);padding-top:34px}
.menu-col h3{font-weight:400;font-size:1.6rem;color:var(--primary)}.menu-col h3 a{text-decoration:none}
.menu-col li{display:flex;align-items:baseline;gap:10px;padding:7px 0}.menu-col li a{text-decoration:none}.dots{flex:1;border-bottom:1px dotted var(--line)}
.card .card-media{aspect-ratio:1}.card-title{font-family:var(--serif);font-weight:400;font-size:1.15rem}
.promo{background:var(--primary);color:#17110a}.promo h2{color:#17110a}
.badge.out{background:var(--ink);color:#17110a}.badge.sale{color:#17110a}.cart-count{color:#17110a}
.toast{color:#17110a}.pg.on{color:#17110a}.cat-list a[aria-current]{color:#17110a}.step-n{color:#17110a}.avatar{color:#17110a}
.stock{color:#7fcf9f}.stock.out{color:#ff8f85}.stock.low{color:#f2c46d}.done-ic{background:#1f3a2b;color:#7fcf9f}
.hero{border-bottom:1px solid var(--line);background:none;text-align:left}
.hero .center,.hero .al-center{text-align:left;justify-items:start}.hero .cta-row,.hero .al-center .cta-row{justify-content:flex-start}.hero .lead,.hero .al-center .lead{margin-inline:0}
.hero h1{font-size:clamp(3.2rem,10vw,8rem);line-height:.92;font-weight:400;max-width:11ch;text-align:left;margin-inline:0}
.hero .hero-scene{width:100%;max-width:none;margin:48px 0 0}.hero-scene .scene{background:var(--alt);max-height:440px;padding:24px}
.btn{border-radius:0;text-transform:uppercase;letter-spacing:.2em;font-size:.76rem}
.benefit{border-top-color:var(--primary)}.trust,.benefit{border-color:var(--primary)}
`,
  layout: Layout,
  home,
  start: 'rustic',
});
