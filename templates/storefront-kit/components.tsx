import { pageNumbers } from '../System_design_and_optimization/pagination';
import type { PublicProduct } from '../types';
import { cleanText, discountPercent, effectivePrice, monogram, phIndex, type Ctx } from './context';
import { Icon } from './icons';

/** Gradient + monogram stand-in for products without photos (pure CSS: zero extra bytes per image). */
export function Placeholder({ name, className = '' }: { name: string; className?: string }) {
  return (
    <div className={`ph ph-${phIndex(name)} ${className}`} role="img" aria-label={name}>
      <span aria-hidden="true">{monogram(name)}</span>
    </div>
  );
}

export function SectionHead({ eyebrow, title, description, center }: { eyebrow?: string; title: string; description?: string; center?: boolean }) {
  if (!title && !description) return null;
  return (
    <header className={`sec-head${center ? ' center' : ''}`}>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      {title && <h2>{title}</h2>}
      {description && <p className="lead">{description}</p>}
    </header>
  );
}

export function ProductImage({ p, ctx, lcp, sizes }: { p: PublicProduct; ctx: Ctx; lcp?: boolean; sizes?: string }) {
  const img = p.images[0];
  void ctx;
  return img ? (
    <img src={img.url} alt={img.alt || p.name} width={640} height={800} sizes={sizes} {...(lcp ? { 'data-lcp': '' } : {})} />
  ) : (
    <Placeholder name={p.name} />
  );
}

export function ProductCard({ p, ctx, lcp }: { p: PublicProduct; ctx: Ctx; lcp?: boolean }) {
  const off = discountPercent(p);
  return (
    <article className="card" data-product={p.id}>
      <a className="card-media" href={ctx.productHref(p)} aria-label={p.name} tabIndex={-1}>
        <ProductImage p={p} ctx={ctx} lcp={lcp} sizes="(min-width: 1000px) 25vw, (min-width: 600px) 33vw, 50vw" />
        <span className="badges">
          {off ? <span className="badge sale">−{off}%</span> : null}
          {p.stock === 'out' ? <span className="badge out">Sold out</span> : p.stock === 'low' ? <span className="badge low">Low stock</span> : null}
        </span>
      </a>
      <div className="card-body">
        {p.category && <a className="card-cat" href={ctx.categoryHref({ ...p.category, description: null, count: 0 })}>{p.category.name}</a>}
        <h3 className="card-title"><a href={ctx.productHref(p)}>{p.name}</a></h3>
        <p className="price">
          {p.discountPrice ? <><strong>{ctx.money(p.discountPrice)}</strong> <s>{ctx.money(p.price)}</s></> : <strong>{ctx.money(p.price)}</strong>}
        </p>
        <button className="btn sm full" type="button" data-add={p.id} disabled={p.stock === 'out'} aria-label={`Add ${p.name} to cart`}>
          {p.stock === 'out' ? 'Sold out' : 'Add to cart'}
        </button>
      </div>
    </article>
  );
}

export function ProductGrid({ products, ctx, lcpFirst }: { products: PublicProduct[]; ctx: Ctx; lcpFirst?: boolean }) {
  return (
    <div className="grid" id="product-grid">
      {products.map((p, i) => <ProductCard key={p.id} p={p} ctx={ctx} lcp={!!lcpFirst && i === 0} />)}
    </div>
  );
}

export function Breadcrumbs({ trail, ctx }: { trail: Array<{ name: string; path?: string }>; ctx: Ctx }) {
  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      <ol>
        <li><a href={ctx.href('/')}>Home</a></li>
        {trail.map((t, i) => (
          <li key={i} {...(i === trail.length - 1 ? { 'aria-current': 'page' as const } : {})}>
            {t.path ? <a href={ctx.href(t.path)}>{t.name}</a> : t.name}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Crawlable pagination: plain links (`rel=prev/next` handled by the page head) that work without JS. */
export function Pagination({ ctx, base, page, totalPages }: { ctx: Ctx; base: string; page: number; totalPages: number }) {
  if (totalPages <= 1) return <nav className="pager" id="pager" aria-label="Pagination" hidden />;
  const url = (n: number) => ctx.href(n === 1 ? base : `${base}page/${n}/`);
  return (
    <nav className="pager" id="pager" aria-label="Pagination">
      {page > 1 ? <a className="pg" rel="prev" href={url(page - 1)} aria-label="Previous page">‹</a> : <span className="pg off" aria-hidden="true">‹</span>}
      {pageNumbers(page, totalPages).map((n, i) =>
        n === '…' ? <span key={`e${i}`} className="pg gap">…</span> : <a key={n} className={`pg${n === page ? ' on' : ''}`} href={url(n)} {...(n === page ? { 'aria-current': 'page' as const } : {})}>{n}</a>,
      )}
      {page < totalPages ? <a className="pg" rel="next" href={url(page + 1)} aria-label="Next page">›</a> : <span className="pg off" aria-hidden="true">›</span>}
    </nav>
  );
}

export function Social({ ctx }: { ctx: Ctx }) {
  const links: Array<[string, string]> = [['instagram', 'Instagram'], ['facebook', 'Facebook'], ['twitter', 'Twitter']];
  const items = links
    .map(([k, label]) => ({ k, label, url: ctx.text('global', 'footer', k) }))
    .filter((l) => /^https?:\/\//i.test(l.url));
  if (!items.length) return null;
  return (
    <p className="social">
      {items.map((l) => <a key={l.k} href={l.url} rel="noopener noreferrer" target="_blank" aria-label={l.label}><Icon name={l.k} /></a>)}
    </p>
  );
}

/** The slide-out cart + toast every store page needs (driven by client.ts). */
export function CartDrawer({ ctx }: { ctx: Ctx }) {
  return (
    <>
      <div className="overlay" data-overlay hidden />
      <aside className="drawer" id="drawer" aria-label="Shopping cart" aria-hidden="true" hidden>
        <div className="drawer-head"><h2>Your cart</h2><button className="icon-btn" type="button" data-drawer-close aria-label="Close cart"><Icon name="close" /></button></div>
        <ul className="drawer-items" id="drawer-items" />
        <p className="drawer-empty" id="drawer-empty" hidden>Your cart is empty.</p>
        <div className="drawer-foot">
          <p className="row"><span>Subtotal</span><strong id="drawer-total">—</strong></p>
          <a className="btn full" href={ctx.href('/checkout/')}>Checkout</a>
          <a className="btn ghost full" href={ctx.href('/cart/')}>View cart</a>
        </div>
      </aside>
      <div className="toast" id="toast" role="status" aria-live="polite" />
    </>
  );
}

export function SearchForm({ ctx }: { ctx: Ctx }) {
  return (
    <form className="search" role="search" data-search action={ctx.href(ctx.listing.path)} method="get">
      <label className="sr" htmlFor="q-global">Search products</label>
      <input id="q-global" name="q" type="search" placeholder="Search products" autoComplete="off" maxLength={80} />
      <button className="icon-btn" type="submit" aria-label="Search"><Icon name="search" /></button>
    </form>
  );
}

export function CartButton({ ctx }: { ctx: Ctx }) {
  return (
    <a className="icon-btn cart-btn" href={ctx.href('/cart/')} data-cart-open aria-label="Open cart">
      <Icon name="cart" /><span className="cart-count" data-cart-count hidden>0</span>
    </a>
  );
}

export const safeLogo = (logo: string | null | undefined): string | null =>
  logo && /^(https?:\/\/|\/(?!\/))/i.test(logo) ? logo : null;

export const excerpt = (s: string | null, n = 155) => cleanText(s, n);
export { effectivePrice };
