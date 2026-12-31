/**
 * A design's own category pages, in place of the shop listing with its filters. Only designs that ask for
 * it get these. Every fact on the page comes from content the owner can edit; a design chooses which.
 */
import type { CategoryPageProps } from '../storefront-kit/build';
import { Breadcrumbs, Pagination, excerpt } from '../storefront-kit/components';
import { enquireHref, type Ctx } from '../storefront-kit/context';
import type { PublicProduct } from '../types';
import { lines } from './pages';

/** hours, phone and address from the contact details; booking and changes from the policies. */
export type Fact = 'hours' | 'phone' | 'address' | 'booking' | 'changes';

export interface CategoryLook {
  /** ledger: a ruled list with a price on each line. plates: large pictures. */
  layout: 'ledger' | 'plates';
  /** Said before each price, such as "from". */
  from?: string;
  /** The phone number, large, above the list. */
  call?: boolean;
  /** What a visitor needs beside the list. */
  panel: {
    title: string;
    facts: Array<[Fact, string]>;
    /** Open the panel with the home page's four reasons. */
    reasons?: boolean;
    /** Other pages of this site: [words, path]. */
    links: Array<[string, string]>;
  };
}

const str = (v: unknown) => (typeof v === 'string' ? v : '');

function detail(ctx: Ctx, field: 'phone' | 'address') {
  return ctx.text('global', 'footer', field) || ctx.text('contact', 'details', field);
}

function fact(ctx: Ctx, kind: Fact): string {
  if (kind === 'hours') return ctx.text('contact', 'details', 'hours');
  if (kind === 'booking') return ctx.text('global', 'policies', 'shipping');
  if (kind === 'changes') return ctx.text('global', 'policies', 'returns');
  return detail(ctx, kind);
}

const tel = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`;

function Price({ ctx, p, from }: { ctx: Ctx; p: PublicProduct; from?: string }) {
  return (
    <p className="cg-price">
      {from && <small>{from} </small>}
      <strong>{ctx.money(p.discountPrice ?? p.price)}</strong>
      {p.discountPrice && <> <s>{ctx.money(p.price)}</s></>}
    </p>
  );
}

function Item({ ctx, p, look, first }: { ctx: Ctx; p: PublicProduct; look: CategoryLook; first: boolean }) {
  const img = look.layout === 'plates' ? p.images[0] : undefined;
  const note = excerpt(p.description, 160);
  return (
    <li className={img ? 'cg-item' : 'cg-item cg-bare'}>
      {img && (
        <a className="cg-pic" href={ctx.productHref(p)} tabIndex={-1} aria-hidden="true">
          <img src={img.url} alt="" width={900} height={1100} {...(first ? { 'data-lcp': '' } : {})} />
        </a>
      )}
      <div className="cg-what">
        <h2><a href={ctx.productHref(p)}>{p.name}</a></h2>
        {note && <p>{note}</p>}
        {p.stock === 'out' && <p className="cg-out">Not available just now</p>}
      </div>
      <Price ctx={ctx} p={p} from={look.from} />
      <a className="cg-ask" href={enquireHref(ctx, p)} aria-label={`${ctx.enquire}: ${p.name}`}>{ctx.enquire}</a>
    </li>
  );
}

export function categoryPage(look: CategoryLook) {
  return function CategoryPage({ ctx, products, page, totalPages, base, category, categories }: CategoryPageProps) {
    const own = ctx.text(ctx.listing.page, 'header', 'description');
    // With words of its own, a category leads with them, and the listing's line about prices goes below.
    const intro = category.description || own;
    const terms = category.description ? own : '';
    const phone = detail(ctx, 'phone');
    const facts = look.panel.facts.map(([kind, label]) => ({ label, value: fact(ctx, kind), kind })).filter((f) => f.value);
    const reasons = look.panel.reasons ? ctx.list('home', 'benefits', 'items') : [];

    return (
      <div className={`cg cg-${look.layout}`}>
        <section className="cg-head">
          <div className="wrap">
            <Breadcrumbs ctx={ctx} trail={[{ name: ctx.listing.label, path: ctx.listing.path }, { name: category.name }]} />
            <h1>{category.name}</h1>
            {intro && <p className="lead">{intro}</p>}
            {look.call && (
              <p className="cg-call">
                {phone && <a className="btn lg" href={tel(phone)}>Call {phone}</a>}
                <a className="btn ghost lg" href={ctx.href('/contact/')}>{ctx.enquire}</a>
              </p>
            )}
            <nav className="cg-cats" aria-label="Categories">
              <ul>
                <li><a href={ctx.href(ctx.listing.path)}>{ctx.words.all}</a></li>
                {categories.map((c) => (
                  <li key={c.id}><a href={ctx.categoryHref(c)} {...(c.id === category.id ? { 'aria-current': 'page' as const } : {})}>{c.name}</a></li>
                ))}
              </ul>
            </nav>
          </div>
        </section>
        <section className="cg-body">
          <div className="wrap cg-in">
            <div className="cg-main">
              <ul className="cg-list">
                {products.map((p, i) => <Item key={p.id} ctx={ctx} p={p} look={look} first={i === 0} />)}
              </ul>
              {terms && <p className="cg-terms">{terms}</p>}
              <Pagination ctx={ctx} base={base} page={page} totalPages={totalPages} />
            </div>
            <aside className="cg-panel" aria-labelledby="cg-panel-title">
              {/* With nothing filled in there is nothing for the heading to introduce. */}
              <h2 id="cg-panel-title" className={facts.length || reasons.length ? undefined : 'sr'}>{look.panel.title}</h2>
              <dl>
                {reasons.map((r, i) => <div key={i}><dt>{str(r.title)}</dt><dd>{str(r.description)}</dd></div>)}
                {facts.map((f) => (
                  <div key={f.label}>
                    <dt>{f.label}</dt>
                    <dd>{f.kind === 'phone' ? <a href={tel(f.value)}>{f.value}</a> : lines(f.value)}</dd>
                  </div>
                ))}
              </dl>
              <ul className="cg-links">
                {look.panel.links.map(([words, path]) => <li key={path}><a href={ctx.href(path)}>{words}</a></li>)}
              </ul>
            </aside>
          </div>
        </section>
      </div>
    );
  };
}

export const CATEGORY_CSS = `.cg{overflow-wrap:anywhere}
.cg-head{padding-top:clamp(24px,4vw,48px)}.cg-head h1{font-size:var(--fs-page,clamp(2.3rem,5.2vw,4.2rem));line-height:1.04;margin-bottom:.25em;text-wrap:balance}.cg-head .lead{max-width:56ch;margin:0}
.cg-call{display:flex;flex-wrap:wrap;gap:12px;margin:24px 0 0}
.cg-cats{margin-top:28px;border-bottom:1px solid var(--ink)}.cg-cats ul{display:flex;flex-wrap:wrap;gap:0 28px}.cg-cats li{margin:0}.cg-cats a{display:flex;align-items:center;min-height:44px;text-decoration:none;border-bottom:3px solid transparent}.cg-cats a:hover{text-decoration:underline;text-underline-offset:6px}.cg-cats a[aria-current]{font-weight:700;border-bottom-color:var(--accent)}
.cg-body{padding:clamp(20px,3vw,36px) 0 clamp(56px,7vw,96px)}.cg-in{display:grid;grid-template-columns:minmax(0,1fr);gap:40px}
.cg-list,.cg-item{margin:0}.cg-what h2{font:700 1.2rem/1.35 var(--sans);letter-spacing:0;margin:0}.cg-what h2 a{text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:5px}.cg-what h2 a:hover{text-decoration-thickness:2px}.cg-what p{margin:6px 0 0;color:var(--muted);max-width:52ch}.cg-what .cg-out{font-weight:700;color:var(--ink)}
.cg-price{margin:0;font-variant-numeric:tabular-nums}.cg-price strong{font-size:1.3rem;white-space:nowrap}.cg-price s{display:inline-block}.cg-price small,.cg-price s{color:var(--muted)}
.cg-ask{justify-self:start;align-self:start;display:inline-flex;align-items:center;min-height:44px;font-weight:700;text-decoration:underline;text-underline-offset:5px}
.cg-ledger .cg-item{display:grid;grid-template-columns:minmax(0,1fr) fit-content(42%);gap:4px 20px;align-items:start;padding:20px 0;border-bottom:1px solid var(--line)}.cg-ledger .cg-price{text-align:right}.cg-ledger .cg-ask{grid-column:1/-1;justify-self:start}
.cg-terms{color:var(--muted);margin:16px 0 0}
.cg-panel{border-top:3px solid var(--ink);padding-top:20px;align-self:start}.cg-panel h2{font-size:1.35rem;margin:0 0 8px}.cg-panel dl{margin:0}.cg-panel dl>div{padding:14px 0;border-bottom:1px solid var(--line)}.cg-panel dt{font-weight:700}.cg-panel dd{margin:4px 0 0}.cg-panel dd a{text-decoration:underline}.cg-links{margin-top:12px}.cg-links li{margin:0}.cg-links a{display:inline-flex;align-items:center;min-height:44px;text-decoration:underline;text-underline-offset:5px}
@media(min-width:960px){.cg-ledger .cg-in{grid-template-columns:minmax(0,8fr) minmax(0,4fr);gap:64px}}
.cg-plates .cg-list{display:grid;gap:56px 32px}.cg-plates .cg-pic{display:block;background:var(--alt);margin-bottom:18px}.cg-plates .cg-pic img{display:block;width:100%;aspect-ratio:4/5;object-fit:cover}.cg-plates .cg-price{margin-top:12px}.cg-plates .cg-bare{border-top:1px solid var(--ink);padding-top:18px}.cg-plates .cg-bare:first-child{border:0;padding-top:0}
@media(min-width:700px){.cg-plates .cg-list{grid-template-columns:repeat(2,minmax(0,1fr))}.cg-plates .cg-item:nth-child(3n+1){grid-column:1/-1;display:grid;grid-template-columns:minmax(0,7fr) minmax(0,5fr);grid-template-rows:auto auto 1fr;column-gap:40px;align-content:end}.cg-plates .cg-item:nth-child(3n+1) .cg-pic{grid-row:1/4;margin:0}.cg-plates .cg-item:nth-child(3n+1) .cg-pic img{aspect-ratio:5/4}.cg-plates .cg-item:nth-child(3n+1).cg-bare{display:block}}
.cg-plates .cg-panel{border-top-width:1px;margin-top:40px;padding-top:40px}@media(min-width:900px){.cg-plates .cg-panel{display:grid;grid-template-columns:5fr 7fr;gap:0 80px}.cg-plates .cg-panel h2{grid-row:span 2;font-size:clamp(1.8rem,3vw,2.6rem)}.cg-plates .cg-panel dl>div:first-child{padding-top:0}.cg-plates .cg-links{grid-column:2}}`;
