import { Breadcrumbs, Placeholder, SectionHead } from '../storefront-kit/components';
import type { Ctx } from '../storefront-kit/context';
import { Icon } from '../storefront-kit/icons';
import type { StoreData } from '../storefront-kit/build';
import { Scene } from '../storefront-kit/scenes';

export const str = (v: unknown) => (typeof v === 'string' ? v : '');
const safeUrl = (v: unknown) => (typeof v === 'string' && /^(https?:\/\/|\/(?!\/))/i.test(v) ? v : null);

/* Sections shared by the three home pages. Each template arranges and styles them differently. */

export function Highlights({ ctx }: { ctx: Ctx }) {
  const items = ctx.list('home', 'highlights', 'items');
  if (!items.length) return null;
  return (
    <section className="sec highlights">
      <div className="wrap">
        <SectionHead center title={ctx.text('home', 'highlights', 'title')} />
        <div className="benefit-grid three">
          {items.map((b, i) => (
            <div className="benefit" key={i}>
              <span className="benefit-ic"><Icon name={str(b.icon) || 'bread'} size={24} /></span>
              <h3>{str(b.title)}</h3>
              <p>{str(b.description)}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Story({ ctx }: { ctx: Ctx }) {
  const title = ctx.text('home', 'story', 'title');
  if (!title) return null;
  const img = ctx.media('home', 'story', 'image');
  return (
    <section className="sec story">
      <div className="wrap story-grid">
        <div className="story-art">{img ? <img src={img.url} alt={img.alt || title} width={720} height={560} /> : <Scene kind="bakery" name="story" label={title} />}</div>
        <div>
          <h2>{title}</h2>
          <p className="lead">{ctx.text('home', 'story', 'description')}</p>
          <a className="link-arrow" href={ctx.href('/gallery/')}>See our gallery <Icon name="arrow" size={16} /></a>
        </div>
      </div>
    </section>
  );
}

export function Testimonials({ ctx }: { ctx: Ctx }) {
  const items = ctx.list('home', 'testimonials', 'items');
  if (!items.length) return null;
  return (
    <section className="sec alt">
      <div className="wrap">
        <SectionHead center title={ctx.text('home', 'testimonials', 'title')} />
        <div className="quote-grid">
          {items.map((t, i) => (
            <figure className="quote" key={i}>
              <blockquote>{str(t.quote)}</blockquote>
              <figcaption><span className="avatar" aria-hidden="true">{(str(t.name)[0] ?? '·').toUpperCase()}</span><span><strong>{str(t.name)}</strong></span></figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Cta({ ctx }: { ctx: Ctx }) {
  const title = ctx.text('home', 'cta', 'title');
  if (!title) return null;
  return (
    <section className="promo">
      <div className="wrap promo-in">
        <div><h2>{title}</h2><p>{ctx.text('home', 'cta', 'description')}</p></div>
        <a className="btn light lg" href={ctx.href('/service/')}>{ctx.text('home', 'cta', 'buttonText') || 'Our services'}</a>
      </div>
    </section>
  );
}

export function HeroButtons({ ctx }: { ctx: Ctx }) {
  const second = ctx.text('home', 'hero', 'secondaryButtonText');
  return (
    <div className="cta-row">
      <a className="btn lg" href={ctx.href(ctx.listing.path)}>{ctx.text('home', 'hero', 'buttonText') || 'Order now'} <Icon name="arrow" size={18} /></a>
      {second && <a className="btn ghost lg" href={ctx.href('/service/')}>{second}</a>}
    </div>
  );
}

function PageHead({ ctx, page, crumb, art }: { ctx: Ctx; page: string; crumb: string; art?: boolean }) {
  return (
    <section className="page-head">
      <div className={art ? 'wrap split-hero art' : 'wrap'}>
        <div>
          <Breadcrumbs ctx={ctx} trail={[{ name: crumb }]} />
          <h1>{ctx.text(page, 'header', 'title')}</h1>
          <p className="lead">{ctx.text(page, 'header', 'description')}</p>
        </div>
        {art && <Scene kind="bakery" name="story" label={crumb} />}
      </div>
    </section>
  );
}

/* /service/ */
export function ServicePage({ ctx }: { ctx: Ctx }) {
  const services = ctx.list('service', 'services', 'items');
  const steps = ctx.list('service', 'steps', 'items');
  const faq = ctx.list('service', 'faq', 'items');
  return (
    <>
      <PageHead ctx={ctx} page="service" crumb="Service" art />
      {services.length > 0 && (
        <section className="sec tight">
          <div className="wrap">
            <SectionHead title={ctx.text('service', 'services', 'title')} />
            <div className="service-grid">
              {services.map((s, i) => (
                <article className="service" key={i}>
                  <span className="benefit-ic"><Icon name={str(s.icon) || 'cake'} size={24} /></span>
                  <h3>{str(s.title)}</h3>
                  <p>{str(s.description)}</p>
                  <p className="service-price">{str(s.price)}</p>
                  <a className="link-arrow" href={ctx.href('/contact/')}>Enquire <Icon name="arrow" size={16} /></a>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
      {steps.length > 0 && (
        <section className="sec alt">
          <div className="wrap">
            <SectionHead center title={ctx.text('service', 'steps', 'title')} />
            <ol className="steps">
              {steps.map((s, i) => <li key={i}><span className="step-n" aria-hidden="true">{i + 1}</span><h3>{str(s.title)}</h3><p>{str(s.description)}</p></li>)}
            </ol>
          </div>
        </section>
      )}
      {faq.length > 0 && (
        <section className="sec">
          <div className="wrap narrow">
            <SectionHead center title={ctx.text('service', 'faq', 'title')} />
            <div className="faq">{faq.map((f, i) => <details key={i}><summary>{str(f.question)}</summary><p>{str(f.answer)}</p></details>)}</div>
          </div>
        </section>
      )}
    </>
  );
}

/* /gallery/ : the owner's listed photos first, then product photos; titles without a photo get artwork. */
export function GalleryPage({ ctx, data }: { ctx: Ctx; data: StoreData }) {
  const own = ctx.list('gallery', 'photos', 'items').map((p) => ({ title: str(p.title), url: safeUrl(p.url) ?? safeUrl(p.image), href: null as string | null }));
  const fromProducts = data.products
    .filter((p) => p.images[0])
    .slice(0, 12)
    .map((p) => ({ title: p.name, url: p.images[0]!.url as string | null, href: ctx.productHref(p) }));
  const all = [...own.filter((p) => p.url), ...fromProducts, ...own.filter((p) => !p.url)];
  return (
    <>
      <PageHead ctx={ctx} page="gallery" crumb="Gallery" />
      <section className="sec tight">
        <div className="wrap">
          {all.length === 0 && <p className="empty-note">Photos will appear here soon.</p>}
          <ul className="gallery-grid">
            {all.map((p, i) => (
              <li key={i}>
                <figure>
                  {p.url ? (
                    <button type="button" className="shot" data-lightbox={p.url} data-caption={p.title} aria-label={`Enlarge ${p.title || 'photo'}`}>
                      <img src={p.url} alt={p.title} width={600} height={600} />
                    </button>
                  ) : (
                    <Placeholder name={p.title || `Photo ${i + 1}`} />
                  )}
                  <figcaption>{p.href ? <a href={p.href}>{p.title}</a> : p.title}</figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
