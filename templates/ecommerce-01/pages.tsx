import type { PublicCategory, PublicProduct } from '../types';
import { Breadcrumbs, Pagination, Placeholder, ProductCard, ProductGrid, ProductImage, SectionHead, excerpt } from './components';
import { discountPercent, phIndex, type Ctx } from './context';
import { Icon } from './icons';

const str = (v: unknown) => (typeof v === 'string' ? v : '');

/* ------------------------------------------------------------------------------------------------
 * HOME
 * --------------------------------------------------------------------------------------------- */
export function HomePage({ ctx, featured, categories }: { ctx: Ctx; featured: PublicProduct[]; categories: Array<PublicCategory & { cover?: string }> }) {
  const heroImg = ctx.media('home', 'hero', 'image');
  const showcase = featured.slice(0, 3);
  const benefits = ctx.list('home', 'benefits', 'items');
  const testimonials = ctx.list('home', 'testimonials', 'items');
  const faq = ctx.list('home', 'faq', 'items');
  const promoTitle = ctx.text('home', 'promo', 'title');

  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <p className="pill">{ctx.text('home', 'hero', 'eyebrow')}</p>
            <h1>{ctx.text('home', 'hero', 'title')}</h1>
            <p className="lead">{ctx.text('home', 'hero', 'description')}</p>
            <div className="cta-row">
              <a className="btn lg" href={ctx.href('/shop/')}>{ctx.text('home', 'hero', 'buttonText') || 'Shop now'} <Icon name="arrow" size={18} /></a>
              {ctx.text('home', 'hero', 'secondaryButtonText') && <a className="btn ghost lg" href={ctx.href('/about/')}>{ctx.text('home', 'hero', 'secondaryButtonText')}</a>}
            </div>
            <ul className="hero-points">
              {benefits.slice(0, 3).map((b, i) => <li key={i}><Icon name={str(b.icon) || 'check'} size={18} /> {str(b.title)}</li>)}
            </ul>
          </div>
          <div className="hero-art" aria-hidden={heroImg ? undefined : 'true'}>
            <div className="blob b1" /><div className="blob b2" />
            {heroImg ? (
              <img className="hero-photo" src={heroImg.url} alt={heroImg.alt} width={720} height={860} data-lcp="" />
            ) : (
              <div className="stack">
                {showcase.map((p, i) => (
                  <a key={p.id} className={`stack-card s${i}`} href={ctx.productHref(p)} tabIndex={-1}>
                    <div className="stack-media">{p.images[0] ? <img src={p.images[0].url} alt="" width={320} height={400} {...(i === 0 ? { 'data-lcp': '' } : {})} /> : <Placeholder name={p.name} />}</div>
                    <span className="stack-name">{p.name}</span>
                    <span className="stack-price">{ctx.money(p.discountPrice ?? p.price)}</span>
                  </a>
                ))}
                {showcase.length === 0 && <div className="stack-card s0 empty"><Placeholder name={ctx.companyName} /><span className="stack-name">Your products appear here</span></div>}
              </div>
            )}
          </div>
        </div>
      </section>

      {categories.length > 0 && (
        <section className="sec">
          <div className="wrap">
            <SectionHead title={ctx.text('home', 'categories', 'title')} description={ctx.text('home', 'categories', 'description')} />
            <div className="cat-grid">
              {categories.slice(0, 6).map((c) => (
                <a key={c.id} className={`cat-tile ph-${phIndex(c.name)}`} href={ctx.categoryHref(c)}>
                  {c.cover && <img src={c.cover} alt="" width={480} height={360} />}
                  <span className="cat-shade" />
                  <span className="cat-info"><strong>{c.name}</strong><small>{c.count} {c.count === 1 ? 'product' : 'products'}</small></span>
                </a>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="sec alt">
        <div className="wrap">
          <div className="sec-row">
            <SectionHead title={ctx.text('home', 'featuredProducts', 'title')} description={ctx.text('home', 'featuredProducts', 'description')} />
            <a className="link-arrow" href={ctx.href('/shop/')}>View all <Icon name="arrow" size={16} /></a>
          </div>
          {featured.length ? <ProductGrid products={featured} ctx={ctx} /> : <p className="empty-note">Products will appear here as soon as you publish them in your dashboard.</p>}
        </div>
      </section>

      {promoTitle && (
        <section className="promo">
          <div className="wrap promo-in">
            <div><h2>{promoTitle}</h2><p>{ctx.text('home', 'promo', 'description')}</p></div>
            <a className="btn light lg" href={ctx.href('/shop/')}>{ctx.text('home', 'promo', 'buttonText') || 'Shop now'}</a>
          </div>
        </section>
      )}

      {benefits.length > 0 && (
        <section className="sec">
          <div className="wrap">
            <SectionHead center title={ctx.text('home', 'benefits', 'title')} />
            <div className="benefit-grid">
              {benefits.map((b, i) => (
                <div className="benefit" key={i}>
                  <span className="benefit-ic"><Icon name={str(b.icon) || 'star'} size={22} /></span>
                  <h3>{str(b.title)}</h3><p>{str(b.description)}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {testimonials.length > 0 && (
        <section className="sec alt">
          <div className="wrap">
            <SectionHead center title={ctx.text('home', 'testimonials', 'title')} />
            <div className="quote-grid">
              {testimonials.map((t, i) => (
                <figure className="quote" key={i}>
                  <div className="stars" aria-label="5 out of 5 stars">{[0, 1, 2, 3, 4].map((s) => <Icon key={s} name="star" size={16} />)}</div>
                  <blockquote>{str(t.quote)}</blockquote>
                  <figcaption><span className="avatar" aria-hidden="true">{(str(t.name)[0] ?? '·').toUpperCase()}</span><span><strong>{str(t.name)}</strong><small>{str(t.role)}</small></span></figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {faq.length > 0 && (
        <section className="sec">
          <div className="wrap narrow">
            <SectionHead center title={ctx.text('home', 'faq', 'title')} />
            <div className="faq">
              {faq.map((f, i) => <details key={i}><summary>{str(f.question)}</summary><p>{str(f.answer)}</p></details>)}
            </div>
          </div>
        </section>
      )}
    </>
  );
}

/* ------------------------------------------------------------------------------------------------
 * SHOP + CATEGORY (same layout; a category page pre-filters)
 * --------------------------------------------------------------------------------------------- */
export function ShopPage({ ctx, products, total, page, totalPages, base, category, categories, pageSize }: {
  ctx: Ctx; products: PublicProduct[]; total: number; page: number; totalPages: number; base: string;
  category: PublicCategory | null; categories: PublicCategory[]; pageSize: number;
}) {
  const title = category ? category.name : ctx.text('shop', 'header', 'title');
  const description = category ? category.description ?? `Browse our ${category.name.toLowerCase()} collection.` : ctx.text('shop', 'header', 'description');
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);

  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <Breadcrumbs ctx={ctx} trail={category ? [{ name: 'Shop', path: '/shop/' }, { name: category.name }] : [{ name: 'Shop' }]} />
          <h1>{title}</h1>
          {description && <p className="lead">{description}</p>}
        </div>
      </section>
      <section className="sec tight">
        <div className="wrap shop-layout" data-shop data-cat={category?.slug ?? ''}>
          <aside className="filters" aria-label="Filters">
            <h2 className="filters-h">Categories</h2>
            <ul className="cat-list">
              <li><a href={ctx.href('/shop/')} {...(!category ? { 'aria-current': 'page' as const } : {})}>All products</a></li>
              {categories.map((c) => (
                <li key={c.id}><a href={ctx.categoryHref(c)} {...(category?.id === c.id ? { 'aria-current': 'page' as const } : {})}>{c.name} <small>{c.count}</small></a></li>
              ))}
            </ul>
            <h2 className="filters-h">Price</h2>
            <div className="price-range">
              <label className="sr" htmlFor="price-min">Minimum price</label><input id="price-min" inputMode="decimal" placeholder="Min" maxLength={9} />
              <span aria-hidden="true">–</span>
              <label className="sr" htmlFor="price-max">Maximum price</label><input id="price-max" inputMode="decimal" placeholder="Max" maxLength={9} />
            </div>
          </aside>
          <div className="results">
            <div className="toolbar">
              <p className="count" id="result-count" aria-live="polite">{total === 0 ? 'No products' : `Showing ${from}–${to} of ${total}`}</p>
              <div className="toolbar-controls">
                <label className="sr" htmlFor="shop-search">Search in this list</label>
                <input id="shop-search" type="search" placeholder="Search" maxLength={80} autoComplete="off" />
                <label className="sr" htmlFor="shop-sort">Sort by</label>
                <select id="shop-sort" defaultValue="newest">
                  <option value="newest">Newest</option><option value="price-asc">Price: low to high</option>
                  <option value="price-desc">Price: high to low</option><option value="name">Name A–Z</option>
                </select>
              </div>
            </div>
            {products.length ? <ProductGrid products={products} ctx={ctx} lcpFirst /> : <p className="empty-note" id="product-grid">No products here yet. Check back soon.</p>}
            <p className="empty-note" id="no-results" hidden>No products match your filters. <button type="button" className="linklike" data-reset>Clear filters</button></p>
            <Pagination ctx={ctx} base={base} page={page} totalPages={totalPages} />
          </div>
        </div>
      </section>
    </>
  );
}

/* ------------------------------------------------------------------------------------------------
 * PRODUCT
 * --------------------------------------------------------------------------------------------- */
export function ProductPage({ ctx, p, related }: { ctx: Ctx; p: PublicProduct; related: PublicProduct[] }) {
  const off = discountPercent(p);
  const attrs = p.attributes ? Object.entries(p.attributes) : [];
  const shipping = ctx.text('global', 'policies', 'shipping');
  const returns = ctx.text('global', 'policies', 'returns');
  const out = p.stock === 'out';

  return (
    <>
      <section className="wrap crumb-row">
        <Breadcrumbs ctx={ctx} trail={[{ name: 'Shop', path: '/shop/' }, ...(p.category ? [{ name: p.category.name, path: `/category/${p.category.slug}/` }] : []), { name: p.name }]} />
      </section>
      <section className="wrap product" data-product-page data-id={p.id}>
        <div className="gallery" data-gallery>
          <div className="gallery-main">
            {p.images[0] ? <img id="gallery-img" src={p.images[0].url} alt={p.images[0].alt || p.name} width={900} height={1100} data-lcp="" /> : <Placeholder name={p.name} className="big" />}
            {off ? <span className="badge sale lg">−{off}%</span> : null}
          </div>
          {p.images.length > 1 && (
            <ul className="thumbs">
              {p.images.slice(0, 8).map((im, i) => (
                <li key={i}><button type="button" className={i === 0 ? 'on' : ''} data-thumb={im.url} data-alt={im.alt || p.name} aria-label={`Show image ${i + 1}`}><img src={im.url} alt="" width={96} height={96} /></button></li>
              ))}
            </ul>
          )}
        </div>
        <div className="buy">
          {p.category && <a className="card-cat" href={ctx.categoryHref({ ...p.category, description: null, count: 0 })}>{p.category.name}</a>}
          <h1>{p.name}</h1>
          <p className="price lg">
            {p.discountPrice ? <><strong>{ctx.money(p.discountPrice)}</strong> <s>{ctx.money(p.price)}</s> <span className="badge sale">Save {off}%</span></> : <strong>{ctx.money(p.price)}</strong>}
          </p>
          <p className={`stock ${p.stock}`}><Icon name={out ? 'close' : 'check'} size={16} /> {out ? 'Currently sold out' : p.stock === 'low' ? 'Selling fast: low stock' : 'In stock and ready to ship'}</p>
          {p.description && <p className="short">{excerpt(p.description, 220)}</p>}

          <div className="buy-row">
            <div className="qty" role="group" aria-label="Quantity">
              <button type="button" data-qty-dec aria-label="Decrease quantity"><Icon name="minus" size={16} /></button>
              <input id="qty" type="number" inputMode="numeric" min={1} max={99} defaultValue={1} aria-label="Quantity" />
              <button type="button" data-qty-inc aria-label="Increase quantity"><Icon name="plus" size={16} /></button>
            </div>
            <button className="btn lg grow" type="button" data-add={p.id} data-qty-from="#qty" disabled={out}>{out ? 'Sold out' : 'Add to cart'}</button>
          </div>
          <button className="btn ghost lg full" type="button" data-buy-now={p.id} data-qty-from="#qty" disabled={out}>Buy it now</button>

          <ul className="assure">
            <li><Icon name="truck" size={18} /> Tracked delivery</li><li><Icon name="refresh" size={18} /> Easy returns</li><li><Icon name="shield" size={18} /> Secure ordering</li>
          </ul>

          <div className="faq pdp-acc">
            {p.description && <details open><summary>Description</summary><div className="prose">{p.description.split(/\n{2,}/).map((para, i) => <p key={i}>{para}</p>)}</div></details>}
            {attrs.length > 0 && (
              <details><summary>Details</summary>
                <table className="spec"><tbody>{attrs.map(([k, v]) => <tr key={k}><th scope="row">{k}</th><td>{String(v)}</td></tr>)}</tbody></table>
              </details>
            )}
            {shipping && <details><summary>Shipping</summary><div className="prose"><p>{shipping}</p></div></details>}
            {returns && <details><summary>Returns</summary><div className="prose"><p>{returns}</p></div></details>}
          </div>
          <p className="sku">SKU: {p.sku}</p>
        </div>
      </section>

      <div className="mbar" data-mbar>
        <div><strong>{ctx.money(p.discountPrice ?? p.price)}</strong><small>{p.name}</small></div>
        <button className="btn" type="button" data-add={p.id} data-qty-from="#qty" disabled={out}>{out ? 'Sold out' : 'Add to cart'}</button>
      </div>

      {related.length > 0 && (
        <section className="sec alt">
          <div className="wrap">
            <SectionHead title="You may also like" />
            <div className="grid">{related.map((r) => <ProductCard key={r.id} p={r} ctx={ctx} />)}</div>
          </div>
        </section>
      )}
    </>
  );
}

/* ------------------------------------------------------------------------------------------------
 * CART / CHECKOUT (filled in by the browser script from localStorage + catalog.json)
 * --------------------------------------------------------------------------------------------- */
export function CartPage({ ctx }: { ctx: Ctx }) {
  return (
    <section className="sec tight">
      <div className="wrap">
        <Breadcrumbs ctx={ctx} trail={[{ name: 'Cart' }]} />
        <h1 className="page-h">Your cart</h1>
        <div className="cart-layout" data-cart-page>
          <div>
            <ul className="cart-list" id="cart-list" />
            <div className="cart-empty" id="cart-empty" hidden>
              <p>Your cart is empty.</p><a className="btn" href={ctx.href('/shop/')}>Continue shopping</a>
            </div>
            <noscript><p className="empty-note">Please enable JavaScript to use the cart.</p></noscript>
          </div>
          <aside className="summary" id="cart-summary" hidden>
            <h2>Order summary</h2>
            <p className="row"><span>Subtotal</span><strong id="cart-subtotal">—</strong></p>
            <p className="muted small">Shipping and any payment details are confirmed after you place your order.</p>
            <a className="btn lg full" href={ctx.href('/checkout/')}>Checkout</a>
            <a className="link-arrow center" href={ctx.href('/shop/')}>Continue shopping</a>
          </aside>
        </div>
      </div>
    </section>
  );
}

export function CheckoutPage({ ctx }: { ctx: Ctx }) {
  const notice = ctx.text('global', 'checkout', 'notice');
  const field = (name: string, label: string, opts: { type?: string; required?: boolean; auto?: string; wide?: boolean; max?: number } = {}) => (
    <div className={`field${opts.wide ? ' wide' : ''}`}>
      <label htmlFor={`f-${name}`}>{label}{opts.required ? ' *' : ''}</label>
      <input id={`f-${name}`} name={name} type={opts.type ?? 'text'} required={opts.required} autoComplete={opts.auto} maxLength={opts.max ?? 200} />
    </div>
  );
  return (
    <section className="sec tight">
      <div className="wrap">
        <Breadcrumbs ctx={ctx} trail={[{ name: 'Cart', path: '/cart/' }, { name: 'Checkout' }]} />
        <h1 className="page-h">Checkout</h1>
        <div className="checkout-layout" data-checkout-page>
          <form id="checkout-form" noValidate>
            <fieldset><legend>Contact</legend>
              <div className="fields">{field('name', 'Full name', { required: true, auto: 'name', max: 120, wide: true })}{field('email', 'Email', { type: 'email', required: true, auto: 'email', max: 254 })}{field('phone', 'Phone (optional)', { type: 'tel', auto: 'tel', max: 30 })}</div>
            </fieldset>
            <fieldset><legend>Delivery address</legend>
              <div className="fields">{field('line1', 'Address', { required: true, auto: 'address-line1', wide: true })}{field('line2', 'Apartment, suite, etc. (optional)', { auto: 'address-line2', wide: true })}{field('city', 'City', { required: true, auto: 'address-level2', max: 100 })}{field('state', 'State / region', { auto: 'address-level1', max: 100 })}{field('postalCode', 'Postal code', { required: true, auto: 'postal-code', max: 20 })}{field('country', 'Country', { required: true, auto: 'country-name', max: 100 })}</div>
            </fieldset>
            <fieldset><legend>Notes</legend>
              <div className="field wide"><label htmlFor="f-notes">Order notes (optional)</label><textarea id="f-notes" name="notes" maxLength={1000} rows={3} /></div>
            </fieldset>
            {notice && <p className="notice">{notice}</p>}
            <p className="form-msg" id="checkout-msg" role="status" aria-live="polite" />
            <button className="btn lg full" type="submit" id="place-order">Place order</button>
          </form>
          <aside className="summary">
            <h2>Order summary</h2>
            <ul className="mini-list" id="checkout-items" />
            <p className="row"><span>Subtotal</span><strong id="checkout-total">—</strong></p>
            <p className="muted small">Delivery costs, if any, are confirmed with your order.</p>
          </aside>
          <div className="done" id="checkout-done" hidden>
            <span className="done-ic"><Icon name="check" size={28} /></span>
            <h2>Thank you, your order is in!</h2>
            <p id="done-text" />
            <a className="btn" href={ctx.href('/shop/')}>Keep shopping</a>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------------------------------------
 * ABOUT / CONTACT / 404
 * --------------------------------------------------------------------------------------------- */
export function AboutPage({ ctx }: { ctx: Ctx }) {
  const img = ctx.media('about', 'hero', 'image');
  const values = ctx.list('about', 'values', 'items');
  return (
    <>
      <section className="page-head">
        <div className="wrap split-hero">
          <div>
            <Breadcrumbs ctx={ctx} trail={[{ name: 'About' }]} />
            <h1>{ctx.text('about', 'hero', 'title')}</h1>
            <p className="lead">{ctx.text('about', 'hero', 'description')}</p>
          </div>
          {img && <img className="about-img" src={img.url} alt={img.alt} width={720} height={540} data-lcp="" />}
        </div>
      </section>
      <section className="sec">
        <div className="wrap narrow prose big">
          <h2>{ctx.text('about', 'story', 'title')}</h2>
          {ctx.text('about', 'story', 'description').split(/\n{2,}/).map((p, i) => <p key={i}>{p}</p>)}
        </div>
      </section>
      {values.length > 0 && (
        <section className="sec alt">
          <div className="wrap">
            <SectionHead center title={ctx.text('about', 'values', 'title')} />
            <div className="benefit-grid three">
              {values.map((v, i) => <div className="benefit" key={i}><span className="benefit-ic"><Icon name={['heart', 'star', 'shield'][i % 3]!} size={22} /></span><h3>{str(v.title)}</h3><p>{str(v.description)}</p></div>)}
            </div>
          </div>
        </section>
      )}
      <section className="promo"><div className="wrap promo-in"><div><h2>Ready to find something you love?</h2></div><a className="btn light lg" href={ctx.href('/shop/')}>Browse the shop</a></div></section>
    </>
  );
}

export function ContactPage({ ctx }: { ctx: Ctx }) {
  const email = ctx.text('contact', 'details', 'email') || ctx.text('global', 'footer', 'email');
  const phone = ctx.text('contact', 'details', 'phone') || ctx.text('global', 'footer', 'phone');
  const address = ctx.text('contact', 'details', 'address') || ctx.text('global', 'footer', 'address');
  const hours = ctx.text('contact', 'details', 'hours');
  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <Breadcrumbs ctx={ctx} trail={[{ name: 'Contact' }]} />
          <h1>{ctx.text('contact', 'header', 'title')}</h1>
          <p className="lead">{ctx.text('contact', 'header', 'description')}</p>
        </div>
      </section>
      <section className="sec tight">
        <div className="wrap contact-grid">
          <div className="info-cards">
            {email && <div className="info"><Icon name="mail" /><div><strong>Email</strong><a href={`mailto:${email}`}>{email}</a></div></div>}
            {phone && <div className="info"><Icon name="phone" /><div><strong>Phone</strong><span>{phone}</span></div></div>}
            {address && <div className="info"><Icon name="pin" /><div><strong>Address</strong><span>{address}</span></div></div>}
            {hours && <div className="info"><Icon name="clock" /><div><strong>Hours</strong><span>{hours}</span></div></div>}
            {!email && !phone && !address && <p className="empty-note">Add your contact email, phone and address in the dashboard (Content → Site-wide) to show them here.</p>}
          </div>
          {email ? (
            <form className="contact-form" id="contact-form" data-to={email} noValidate>
              <div className="field"><label htmlFor="c-name">Your name</label><input id="c-name" name="name" maxLength={120} autoComplete="name" required /></div>
              <div className="field"><label htmlFor="c-subject">Subject</label><input id="c-subject" name="subject" maxLength={150} /></div>
              <div className="field"><label htmlFor="c-msg">Message</label><textarea id="c-msg" name="message" rows={6} maxLength={3000} required /></div>
              <button className="btn lg" type="submit">Send message</button>
              <p className="muted small">This opens your email app with your message ready to send.</p>
            </form>
          ) : null}
        </div>
      </section>
    </>
  );
}

export function NotFoundPage({ ctx }: { ctx: Ctx }) {
  return (
    <section className="sec">
      <div className="wrap narrow center">
        <p className="pill">404</p>
        <h1>This page wandered off.</h1>
        <p className="lead">The page you are looking for does not exist or has moved.</p>
        <div className="cta-row center"><a className="btn lg" href={ctx.href('/')}>Back to home</a><a className="btn ghost lg" href={ctx.href('/shop/')}>Browse the shop</a></div>
      </div>
    </section>
  );
}

export { ProductImage };
