import { bakeryTemplate } from '../bakery-kit';
import { bakeryDefinition } from '../bakery-kit/definition';
import { Cta, HeroButtons, Highlights, Story, Testimonials } from '../bakery-kit/pages';
import type { LayoutProps, StoreData } from '../storefront-kit/build';
import { CartButton, CartDrawer, ProductGrid, SearchForm, SectionHead, Social, safeLogo } from '../storefront-kit/components';
import { Scene } from '../storefront-kit/scenes';
import { phIndex, type Ctx } from '../storefront-kit/context';
import { Icon } from '../storefront-kit/icons';

/* bakery-02 "Sugar Bloom": a pastel patisserie. Centred brand, pill navigation, circular treats. */

export const bakery02Definition = bakeryDefinition(
  { id: 'bakery-02', name: 'Sugar Bloom Patisserie', description: 'Playful pastel patisserie store for cakes and desserts, with service and gallery pages.' },
  {
    announcement: 'Custom celebration cakes now booking · Say it with sugar',
    footer: 'Cakes, cupcakes and little joys, decorated by hand.',
    hero: { eyebrow: 'Cakes & sweet things', title: 'Life is short. Make it sweet.', description: '{{company}} bakes pretty, delicious cakes and desserts for birthdays, weddings and ordinary Tuesdays.', buttonText: 'Shop sweets', secondaryButtonText: 'Book a custom cake' },
    story: { title: 'Decorated with patience', description: 'Every swirl at {{company}} is piped by hand. We bake in small batches so each box arrives looking as good as it tastes.' },
    featured: { title: 'Crowd favourites', description: 'The treats that sell out first.' },
    productHeader: { title: 'Our sweet shop', description: 'Cakes, cupcakes, cookies and more.' },
    gallery: { title: 'Sweet moments', description: 'Cakes we have loved making.' },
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
        <div className="wrap top-row">
          <SearchForm ctx={ctx} />
          <button className="icon-btn menu-btn" type="button" data-nav-toggle aria-label="Open menu" aria-expanded="false" aria-controls="primary-nav"><Icon name="menu" /></button>
          <a className="brand" href={ctx.href('/')} aria-label={`${ctx.companyName} home`}>
            {logo ? <img src={logo} alt="" width={40} height={40} /> : <Icon name="cupcake" size={32} />}
            <span>{ctx.companyName}</span>
          </a>
          <div className="actions"><CartButton ctx={ctx} /></div>
        </div>
        <nav id="primary-nav" className="nav" aria-label="Primary">
          {nav.map(({ key, href, label }) => <a key={key} href={href} {...(page === key ? { 'aria-current': 'page' as const } : {})}>{label}</a>)}
        </nav>
      </header>
      <main id="main">{children}</main>
      <footer className="site-footer">
        <div className="wrap foot-center">
          <p className="foot-brand">{ctx.companyName}</p>
          <p className="muted-on-dark">{ctx.text('global', 'footer', 'description')}</p>
          <ul className="foot-links">{nav.map(({ key, href, label }) => <li key={key}><a href={href}>{label}</a></li>)}</ul>
          {contacts.length > 0 && <p className="muted-on-dark">{contacts.join(' · ')}</p>}
          <Social ctx={ctx} />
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
        <div className="wrap center">
          <p className="pill">{ctx.text('home', 'hero', 'eyebrow')}</p>
          <h1>{ctx.text('home', 'hero', 'title')}</h1>
          <p className="lead">{ctx.text('home', 'hero', 'description')}</p>
          <HeroButtons ctx={ctx} />
          {img ? (
            <img className="hero-banner" src={img.url} alt={img.alt} width={1200} height={520} data-lcp="" />
          ) : (
            <div className="hero-scene"><Scene kind="bakery" name="hero" label={`Cakes and bakes at ${ctx.companyName}`} /></div>
          )}
        </div>
      </section>
      {categories.length > 0 && (
        <section className="sec">
          <div className="wrap center">
            <SectionHead center title={ctx.text('home', 'categories', 'title')} description={ctx.text('home', 'categories', 'description')} />
            <ul className="bubbles">
              {categories.slice(0, 6).map((c) => (
                <li key={c.id}>
                  <a href={ctx.categoryHref(c)}>
                    <span className={`bubble ph-${phIndex(c.name)}`}>{c.cover && <img src={c.cover} alt="" width={160} height={160} />}</span>
                    <strong>{c.name}</strong>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
      <section className="sec alt">
        <div className="wrap">
          <SectionHead center title={ctx.text('home', 'featured', 'title')} description={ctx.text('home', 'featured', 'description')} />
          {featured.length ? <ProductGrid products={featured} ctx={ctx} /> : <p className="empty-note">Sweet things are on their way.</p>}
          <p className="center more"><a className="btn ghost" href={ctx.href('/product/')}>See all products</a></p>
        </div>
      </section>
      <Highlights ctx={ctx} />
      <Story ctx={ctx} />
      <Testimonials ctx={ctx} />
      <Cta ctx={ctx} />
    </>
  );
}

export const bakery02 = bakeryTemplate({
  definition: bakery02Definition,
  theme: { primary: '#8a2d5a', accent: '#d9567f', bg: '#fff8f9', surface: '#ffffff', alt: '#fdecef', ink: '#3a1d2c', muted: '#7b5c6b', line: '#f6d8df', dark: '#3a1d2c', radius: '28px', font: 'ui-rounded,"Nunito","Trebuchet MS",system-ui,sans-serif', heading: 'ui-rounded,"Nunito","Trebuchet MS",system-ui,sans-serif' },
  art: { gradients: [['#ffe3ea', '#ffc2d1'], ['#fff0d9', '#ffd8a8'], ['#f1e4ff', '#d9c2ff'], ['#ffe0e6', '#ffb3c6'], ['#e0f4ff', '#bfe3f7'], ['#fff5cc', '#ffe38f'], ['#ffe6dc', '#ffc4ae'], ['#e3f7e8', '#bfe8cb']], stroke: '#8a2d5a' },
  css: `
.top-row{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:12px;min-height:76px}
.top-row .search{justify-self:start}.top-row .actions{justify-self:end;margin:0}
.brand .ic{color:var(--accent)}
.site-header .nav{justify-content:center;gap:8px;margin:0;padding:0 16px 12px}
.site-header .nav a{border:0;border-radius:99px;padding:7px 18px}.site-header .nav a:hover{background:var(--alt)}.site-header .nav a[aria-current]{background:var(--primary);color:#fff}
@media(max-width:900px){.top-row .search{display:none}.top-row{grid-template-columns:auto 1fr auto}.top-row .brand{justify-self:center}.site-header .nav{position:static;padding:0 16px 12px}.site-header .nav.open{flex-direction:column;align-items:stretch}.site-header .nav a{text-align:center}}
.hero h1{max-width:16ch;margin-inline:auto}.hero .lead{margin-inline:auto}.hero .cta-row{justify-content:center}
.hero-scene{max-width:820px;margin:8px auto 0}
.hero-banner{width:100%;aspect-ratio:12/5;object-fit:cover;border-radius:var(--radius)}
.bubbles{display:flex;flex-wrap:wrap;justify-content:center;gap:30px}.bubbles a{display:flex;flex-direction:column;align-items:center;gap:10px;text-decoration:none}
.bubble{display:block;width:140px;height:140px;border-radius:50%;overflow:hidden;box-shadow:var(--shadow);transition:transform .25s var(--ease)}.bubble img{width:100%;height:100%;object-fit:cover}.bubbles a:hover .bubble{transform:translateY(-6px) rotate(-3deg)}
.card{text-align:center;align-items:center}.card-body{align-items:center}
.card .card-media{width:100%;aspect-ratio:1;border-radius:50%}.card .badges{top:14%;left:50%;transform:translateX(-50%);white-space:nowrap;flex-wrap:nowrap}
.card .btn{width:auto;padding-inline:22px}.more{margin-top:32px}
.foot-center{text-align:center;padding-bottom:36px}.foot-center .muted-on-dark{margin-inline:auto}.foot-links{display:flex;flex-wrap:wrap;justify-content:center;gap:22px;margin:14px 0}.foot-center .social{justify-content:center}
.btn{border-radius:99px}
.hero{background:var(--primary);color:#fff}
.hero h1{font-size:clamp(3rem,7vw,6rem);line-height:.95;font-weight:800}
.hero .lead,.hero .pill,.hero .eyebrow{color:#fff}
.hero .btn{background:#fff;border-color:#fff;color:var(--primary)}.hero .btn.ghost{background:transparent;color:#fff;border-color:#fff}
.hero .scene{background:#fff;border-radius:40px;padding:24px}
.sec-head.center{text-align:center}.sec-head.center .lead{margin-inline:auto}
.benefit{border-top:6px dotted var(--accent)}.highlights .benefit{text-align:center}
`,
  layout: Layout,
  home,
  start: 'pastel',
});
