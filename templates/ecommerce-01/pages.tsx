import { Breadcrumbs, Placeholder, ProductGrid, SectionHead } from '../storefront-kit/components';
import { phIndex, type Ctx } from '../storefront-kit/context';
import { Icon } from '../storefront-kit/icons';
import type { PublicCategory, PublicProduct } from '../types';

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
              <a className="btn lg" href={ctx.href(ctx.listing.path)}>{ctx.text('home', 'hero', 'buttonText') || 'Shop now'} <Icon name="arrow" size={18} /></a>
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
            <a className="link-arrow" href={ctx.href(ctx.listing.path)}>View all <Icon name="arrow" size={16} /></a>
          </div>
          {featured.length ? <ProductGrid products={featured} ctx={ctx} /> : <p className="empty-note">Products will appear here as soon as you publish them in your dashboard.</p>}
        </div>
      </section>

      {promoTitle && (
        <section className="promo">
          <div className="wrap promo-in">
            <div><h2>{promoTitle}</h2><p>{ctx.text('home', 'promo', 'description')}</p></div>
            <a className="btn light lg" href={ctx.href(ctx.listing.path)}>{ctx.text('home', 'promo', 'buttonText') || 'Shop now'}</a>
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
 * ABOUT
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
      <section className="promo"><div className="wrap promo-in"><div><h2>Ready to find something you love?</h2></div><a className="btn light lg" href={ctx.href(ctx.listing.path)}>Browse the shop</a></div></section>
    </>
  );
}

