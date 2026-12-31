/**
 * Page-builder blocks. The SAME components draw the drag-and-drop editor (in the browser) and the
 * published page (rendered to static HTML), so what the owner sees is what goes live.
 *
 * Must stay browser-safe (no Node imports). The page CSP forbids style attributes, so every visual
 * choice is a class picked from a fixed list, and owner text is only ever rendered as React text.
 */
import type { ReactElement, ReactNode } from 'react';
import type { PublicCategory, PublicProduct } from '../types';
import { designClass, designCss } from './design';
import { ProductCard, ProductGrid } from '../storefront-kit/components';
import { phIndex, type Ctx } from '../storefront-kit/context';
import { Icon } from '../storefront-kit/icons';
import { SCENE_NAMES, SHOP_KINDS, Scene, type SceneName, type ShopKind } from '../storefront-kit/scenes';
import { studioBlockCss } from './studio-css';

export interface BlockData {
  type: string;
  props: Record<string, unknown>;
}
export interface LayoutDocument {
  content: BlockData[];
}
export interface BuilderEnv {
  ctx: Ctx;
  /** Newest first. */
  products: PublicProduct[];
  categories: Array<PublicCategory & { cover?: string }>;
  /** Which built-in drawings suit this shop. */
  kind?: ShopKind;
}

/** A nested drop zone: Puck passes one in the editor, `renderBlocks` passes one when publishing. */
type Slot = (() => ReactNode) | undefined;
type Props = Record<string, unknown> & { env: BuilderEnv };

const s = (v: unknown) => (typeof v === 'string' ? v : '');
const pick = <T extends string>(v: unknown, allowed: readonly T[], fallback: T): T => (allowed.includes(v as T) ? (v as T) : fallback);
const list = (v: unknown): Array<Record<string, unknown>> => (Array.isArray(v) ? v.filter((i): i is Record<string, unknown> => !!i && typeof i === 'object') : []);
const imageUrl = (v: unknown) => (/^(https?:\/\/|\/(?!\/))\S+$/i.test(s(v)) ? s(v) : '');

/** Web, mail and phone links pass through; "/page/" links stay inside the site; anything else is dropped. */
export function linkTo(ctx: Ctx, value: unknown): string | null {
  const url = s(value).trim();
  if (/^(https?:\/\/|mailto:|tel:)\S+$/i.test(url)) return url;
  return /^\/(?!\/)\S*$/.test(url) ? ctx.href(url) : null;
}

const align = (v: unknown) => `al-${pick(v, ['left', 'center', 'right'], 'left')}`;
const tone = (v: unknown) => `tone-${pick(v, ['plain', 'soft', 'brand', 'dark', 'own1', 'own2', 'own3'], 'plain')}`;

function Button({ env, label, link, variant }: { env: BuilderEnv; label: unknown; link: unknown; variant?: unknown }) {
  const href = linkTo(env.ctx, link);
  if (!s(label) || !href) return null;
  const style = pick(variant, ['solid', 'outline', 'light'], 'solid');
  return <a className={`btn lg${style === 'outline' ? ' ghost' : style === 'light' ? ' light' : ''}`} href={href}>{s(label)}</a>;
}

/** Pictures a design ships with live under /assets/, which in a preview sits below the preview's own address. */
const asset = (env: BuilderEnv, src: string) => (src.startsWith('/assets/') ? env.ctx.href(src) : src);

/** The owner's picture, else one of the built-in illustrations, else nothing. */
function Picture({ env, url, art, scene, view, alt, shape, priority }: { env?: BuilderEnv; url: unknown; art: unknown; scene: SceneName; view?: unknown; alt: string; shape?: unknown; priority?: boolean }) {
  const src = env ? asset(env, imageUrl(url)) : imageUrl(url);
  const form = `shape-${pick(shape, ['natural', 'wide', 'square', 'tall', 'circle'], 'natural')}`;
  const name = pick(view, SCENE_NAMES, scene);
  if (src) return <img className={`b-img ${form}`} src={src} alt={alt} width={960} height={720} {...(priority ? { 'data-lcp': '' } : {})} />;
  const kind = pick(art, [...SHOP_KINDS, 'none'] as const, 'none');
  if (kind === 'none') return null;
  return shape && shape !== 'natural' ? <span className={`b-art ${form}`}><Scene kind={kind} name={name} label={alt} /></span> : <Scene kind={kind} name={name} label={alt} />;
}

function Heading2({ title, subtitle, text }: { title: unknown; subtitle?: unknown; text?: unknown }) {
  return (
    <>
      {s(subtitle) && <p className="eyebrow">{s(subtitle)}</p>}
      {s(title) && <h2>{s(title)}</h2>}
      {s(text) && <p className="lead">{s(text)}</p>}
    </>
  );
}

export const HERO_LAYOUTS = ['split', 'centered', 'full', 'poster', 'editorial', 'bento', 'card', 'shelf', 'arch', 'stage', 'half', 'strip', 'finder', 'brief', 'quote', 'plate'] as const;
const lines = (v: unknown) => s(v).split('\n').map((l) => l.trim()).filter(Boolean);

/** A second, smaller picture: something from the shop, else another of the drawings. */
function Small({ env, art, n }: { env: BuilderEnv; art: unknown; n: number }) {
  const photo = env.products.map((x) => x.images[0]).filter((x) => x && imageUrl(x.url))[n];
  return <span className="hx-small" aria-hidden="true"><Picture url={photo?.url} art={art} scene={(['item2', 'item1', 'item4', 'item3', 'item5'] as const)[n % 5]!} alt="" /></span>;
}

/** The larger opening layouts. They share one set of parts, arranged by the stylesheet. */
function BigHero({ env, primary, layout, ...p }: Props & { primary?: boolean; layout: string }) {
  const Title = primary ? 'h1' : 'h2';
  const points = lines(p.points).slice(0, 4);
  const shelf = layout === 'shelf' ? env.products.slice(0, 4) : [];
  return (
    <section className={`hx hx-${layout} ${tone(p.tone)}`}>
      <div className="wrap hx-in">
        <div className="hx-copy">
          {s(p.eyebrow) && <p className="eyebrow">{s(p.eyebrow)}</p>}
          <Title>{s(p.title)}</Title>
          {s(p.text) && <p className="lead">{s(p.text)}</p>}
          {layout === 'finder' && (
            <form className="hx-find" role="search" action={env.ctx.href(env.ctx.listing.path)} method="get">
              <input name="q" type="search" aria-label={env.ctx.words.search} placeholder={env.ctx.words.search} maxLength={80} autoComplete="off" />
              <button className="btn" type="submit">Search</button>
            </form>
          )}
          <div className="cta-row">
            <Button env={env} label={p.buttonText} link={p.buttonLink} />
            <Button env={env} label={p.secondText} link={p.secondLink} variant="outline" />
          </div>
        </div>
        {shelf.length ? (
          <div className="grid hx-shelf">{shelf.map((x) => <ProductCard key={x.id} p={x} ctx={env.ctx} />)}</div>
        ) : (
          <div className="hx-art"><Picture env={env} url={p.image} art={p.art} scene="hero" view={p.scene} alt={s(p.title)} priority={primary} /></div>
        )}
        {points.length > 0 && <ul className="hx-points">{points.map((x, i) => <li key={i}>{x}</li>)}</ul>}
        {(layout === 'bento' || layout === 'arch' || layout === 'stage') && <Small env={env} art={p.art} n={0} />}
        {layout === 'stage' && <Small env={env} art={p.art} n={1} />}
        {layout === 'strip' && [0, 1, 2, 3].map((n) => <Small key={n} env={env} art={p.art} n={n} />)}
      </div>
    </section>
  );
}

/** "Label|value" lines. A line without a bar is all value. */
const facts = (v: unknown) => lines(v).map((l) => { const [a = '', ...rest] = l.split('|'); return rest.length ? [a, rest.join('|')] : ['', a]; });

/**
 * Openings that do not depend on a drawing. brief: words beside the facts people came for.
 * quote: words beside a short form that starts an enquiry. plate: one large photograph with a caption.
 */
function PlainHero({ env, primary, layout, ...p }: Props & { primary?: boolean; layout: 'brief' | 'quote' | 'plate' }) {
  const Title = primary ? 'h1' : 'h2';
  const rows = facts(p.points);
  const src = imageUrl(p.image);
  const action = linkTo(env.ctx, p.buttonLink);
  const id = `q-${s(p.id).replace(/[^\w-]/g, '')}`;
  return (
    <section className={`hy hy-${layout} ${tone(p.tone)}`}>
      <div className="wrap hy-in">
        {layout === 'plate' && src && (
          <figure className="hy-plate">
            <img src={asset(env, src)} alt={rows[0]?.[1] ?? ''} width={900} height={1125} data-lcp="" />
            {rows[0] && <figcaption>{rows[0][1]}</figcaption>}
          </figure>
        )}
        <div className="hy-copy">
          {s(p.eyebrow) && <p className="eyebrow">{s(p.eyebrow)}</p>}
          <Title>{s(p.title)}</Title>
          {s(p.text) && <p className="lead">{s(p.text)}</p>}
          {layout !== 'quote' && (
            <div className="cta-row">
              <Button env={env} label={p.buttonText} link={p.buttonLink} />
              <Button env={env} label={p.secondText} link={p.secondLink} variant="outline" />
            </div>
          )}
        </div>
        {layout === 'brief' && rows.length > 0 && (
          <dl className="hy-facts">{rows.map(([a, b], i) => <div key={i}>{a && <dt>{a}</dt>}<dd>{b}</dd></div>)}</dl>
        )}
        {layout === 'quote' && action && (
          <form className="hy-form" action={action} method="get">
            <label htmlFor={id}>{s(p.secondText) || 'What do you need?'}</label>
            <select id={id} name="about">{rows.map(([, b], i) => <option key={i}>{b}</option>)}</select>
            <button className="btn lg" type="submit">{s(p.buttonText) || 'Continue'}</button>
          </form>
        )}
      </div>
    </section>
  );
}

function Hero({ env, primary, ...p }: Props & { primary?: boolean }) {
  const Title = primary ? 'h1' : 'h2';
  const layout = pick(p.layout, HERO_LAYOUTS, 'split');
  if (layout === 'brief' || layout === 'quote' || layout === 'plate') return <PlainHero env={env} primary={primary} {...p} layout={layout} />;
  if (layout !== 'split' && layout !== 'centered') return <BigHero env={env} primary={primary} {...p} layout={layout} />;
  return (
    <section className={`hero hero-xl ${tone(p.tone)}`}>
      <div className={layout === 'split' ? 'wrap hero-grid' : 'wrap al-center b-stack'}>
        <div className="hero-copy">
          {s(p.eyebrow) && <p className="pill">{s(p.eyebrow)}</p>}
          <Title>{s(p.title)}</Title>
          {s(p.text) && <p className="lead">{s(p.text)}</p>}
          <div className="cta-row">
            <Button env={env} label={p.buttonText} link={p.buttonLink} />
            <Button env={env} label={p.secondText} link={p.secondLink} variant="outline" />
          </div>
        </div>
        <Picture env={env} url={p.image} art={p.art} scene="hero" view={p.scene} alt={s(p.title)} priority={primary} />
      </div>
    </section>
  );
}

const Heading = ({ primary, ...p }: Props & { primary?: boolean }) => {
  const size = pick(p.size, ['hero', 'large', 'medium'], 'large');
  const Tag = primary ? 'h1' : size === 'medium' ? 'h3' : 'h2';
  return (
    <div className={`b-block wrap ${align(p.align)}${size === 'hero' ? ' b-hero-title' : ''}`}>
      {s(p.subtitle) && <p className="eyebrow">{s(p.subtitle)}</p>}
      <Tag>{s(p.title)}</Tag>
    </div>
  );
};

const Text = (p: Props) => {
  const format = pick(p.format, ['paragraph', 'quote', 'list'], 'paragraph');
  const size = pick(p.size, ['normal', 'large'], 'normal') === 'large' ? 'lead' : 'b-text';
  return (
    <div className={`b-block wrap ${align(p.align)}`}>
      {format === 'list' ? (
        <ul className={`b-list ${size}`}>{s(p.text).split('\n').filter((l) => l.trim()).map((l, i) => <li key={i}>{l}</li>)}</ul>
      ) : format === 'quote' ? (
        <blockquote className="b-quote">{s(p.text)}</blockquote>
      ) : (
        s(p.text).split(/\n{2,}/).map((para, i) => <p key={i} className={size}>{para}</p>)
      )}
    </div>
  );
};

const ButtonBlock = ({ env, ...p }: Props) => (
  <div className={`b-block wrap ${align(p.align)}`}>
    <div className="cta-row">
      <Button env={env} label={p.label} link={p.link} variant={p.variant} />
      <Button env={env} label={p.secondLabel} link={p.secondLink} variant="outline" />
    </div>
  </div>
);

/** Separate buttons side by side. */
const ButtonRow = (p: Props) => {
  const Content = p.content as ((slot: { className?: string }) => ReactElement) | undefined;
  return <div className={`b-buttons wrap ${align(p.align)}`}>{Content ? <Content className="b-buttons-in" /> : null}</div>;
};

const ImageBlock = (p: Props) => (
  <figure className={`b-block wrap b-figure w-${pick(p.width, ['small', 'medium', 'full'], 'full')} ${align(p.align)}`}>
    <Picture env={p.env} url={p.image} art={p.art} scene="story" view={p.scene} alt={s(p.alt)} shape={p.shape} />
    {s(p.caption) && <figcaption className="muted small">{s(p.caption)}</figcaption>}
  </figure>
);

/** What stands for a group until it has a photo: the newest thing in it. */
const cover = (env: BuilderEnv, c: { id: string; name: string }) => env.products.find((p) => p.category?.id === c.id)?.name ?? c.name;
const counted = (env: BuilderEnv, n: number) => `${n} ${n === 1 ? env.ctx.words?.one ?? 'item' : env.ctx.words?.many ?? 'items'}`;

const ImageText = ({ env, ...p }: Props) => (
  <section className={`sec it-${pick(p.layout, ['side', 'overlap', 'wide', 'panel'], 'side')} ${tone(p.tone)}`}>
    <div className={`wrap story-grid${pick(p.imageSide, ['left', 'right'], 'left') === 'right' ? ' flip' : ''}`}>
      <div className="story-art"><Picture env={env} url={p.image} art={p.art} scene="story" view={p.scene} alt={s(p.title)} /></div>
      <div className="story-copy">
        <Heading2 title={p.title} subtitle={p.subtitle} text={s(p.text).split(/\n{2,}/)[0]} />
        {s(p.text).split(/\n{2,}/).slice(1).map((t, i) => <p className="lead" key={i}>{t}</p>)}
        <Button env={env} label={p.buttonText} link={p.buttonLink} variant="outline" />
      </div>
    </div>
  </section>
);

const Cards = (p: Props) => (
  <section className={`sec highlights cl-${pick(p.layout, ['grid', 'rows', 'bento', 'split'], 'grid')} ${tone(p.tone)}`}>
    <div className="wrap">
      {heading(p)}
      <div className="benefit-grid three">
        {list(p.items).map((c, i) => (
          <div className="benefit" key={i}>
            {s(c.icon) && <span className="benefit-ic"><Icon name={s(c.icon)} size={24} /></span>}
            <h3>{s(c.title)}</h3>
            <p>{s(c.text)}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

const Reviews = (p: Props) => (
  <section className={`sec rv-${pick(p.layout, ['grid', 'single', 'wall'], 'grid')} ${tone(p.tone)}`}>
    <div className="wrap">
      <header className="sec-head center"><Heading2 title={p.title} /></header>
      <div className="quote-grid">
        {list(p.items).map((q, i) => (
          <figure className="quote" key={i}>
            <blockquote>{s(q.quote)}</blockquote>
            <figcaption><span className="avatar" aria-hidden="true">{(s(q.name)[0] ?? '·').toUpperCase()}</span><span><strong>{s(q.name)}</strong></span></figcaption>
          </figure>
        ))}
      </div>
    </div>
  </section>
);

/** Opens and closes with no script: the browser does it. */
const Faq = (p: Props) => (
  <section className={`sec fq-${pick(p.layout, ['centre', 'split'], 'centre')} ${tone(p.tone)}`}>
    <div className="wrap">
      <header className="sec-head center"><Heading2 title={p.title} subtitle={p.subtitle} /></header>
      <div className="b-faq">
        {list(p.items).map((q, i) => (
          <details key={i}>
            <summary>{s(q.question)}</summary>
            <p>{s(q.answer)}</p>
          </details>
        ))}
      </div>
    </div>
  </section>
);

function heading(p: Props) {
  return s(p.title) || s(p.subtitle) ? <header className="sec-head center"><Heading2 title={p.title} subtitle={p.subtitle} /></header> : null;
}

const PriceList = (p: Props) => (
  <section className={`sec pl-${pick(p.layout, ['rows', 'board', 'split'], 'rows')} ${tone(p.tone)}`}>
    <div className="wrap">
      {heading(p)}
      <ul className="b-rows">
        {list(p.items).map((r, i) => (
          <li key={i}><span><strong>{s(r.name)}</strong>{s(r.note) && <small>{s(r.note)}</small>}</span><span>{s(r.price)}</span></li>
        ))}
      </ul>
    </div>
  </section>
);

const Hours = (p: Props) => (
  <section className={`sec pl-${pick(p.layout, ['rows', 'board', 'split'], 'rows')} ${tone(p.tone)}`}>
    <div className="wrap">
      {heading(p)}
      <ul className="b-rows">
        {list(p.items).map((r, i) => <li key={i}><strong>{s(r.day)}</strong><span>{s(r.time)}</span></li>)}
      </ul>
    </div>
  </section>
);

const Team = (p: Props) => (
  <section className={`sec tm-${pick(p.layout, ['circles', 'cards', 'rows'], 'circles')} ${tone(p.tone)}`}>
    <div className="wrap">
      {heading(p)}
      <div className="b-team">
        {list(p.items).map((m, i) => (
          <figure key={i}>
            {imageUrl(m.image) ? <img src={imageUrl(m.image)} alt="" width={320} height={320} /> : <span className="b-initial" aria-hidden="true">{(s(m.name).replace(/^the /i, '')[0] ?? '·').toUpperCase()}</span>}
            <figcaption><strong>{s(m.name)}</strong><small>{s(m.role)}</small></figcaption>
          </figure>
        ))}
      </div>
    </div>
  </section>
);

const Banner = ({ env, ...p }: Props) => (
  <section className={`promo bn-${pick(p.layout, ['strip', 'picture', 'ticket', 'giant'], 'strip')}`}>
    {p.layout === 'picture' && <div className="bn-art"><Picture env={env} url={p.image} art={p.art} scene="detail" view={p.scene} alt="" /></div>}
    <div className="wrap promo-in">
      <div><h2>{s(p.title)}</h2>{s(p.text) && <p>{s(p.text)}</p>}</div>
      <Button env={env} label={p.buttonText} link={p.buttonLink} variant="light" />
    </div>
  </section>
);

const Collage = (p: Props) => {
  const photos = list(p.items).map((i) => ({ src: imageUrl(i.image), alt: s(i.alt) })).filter((i) => i.src).slice(0, 12);
  // Until there are photos, the shop's own drawings keep the place.
  const kind = pick(p.art, [...SHOP_KINDS, 'none'] as const, 'none');
  if (!photos.length && kind === 'none') return <></>;
  const stand: SceneName[] = ['detail', 'item1', 'item4', 'story', 'item3', 'item6', 'item0', 'item5', 'item2'];
  const classes = [
    'b-collage',
    `lay-${pick(p.layout, ['grid', 'feature', 'strip', 'bento'], 'grid')}`,
    `n${pick(p.columns, ['2', '3', '4'], '3')}`,
    `gap-${pick(p.gap, ['none', 'small', 'medium'], 'small')}`,
    `shape-${pick(p.shape, ['square', 'wide', 'tall'], 'square')}`,
  ];
  return (
    <section className="b-block wrap">
      {s(p.title) && <h2 className="al-center">{s(p.title)}</h2>}
      <div className={classes.join(' ')}>
        {photos.length ? photos.map((photo, i) => <img key={i} src={photo.src} alt={photo.alt} width={640} height={640} />) : stand.slice(0, p.layout === 'grid' ? 6 : p.layout === 'strip' ? 7 : 9).map((name, i) => <span className="b-art" key={i}><Scene kind={kind as ShopKind} name={name} label="" /></span>)}
      </div>
    </section>
  );
};

const Products = ({ env, ...p }: Props) => {
  const count = Math.min(Math.max(Number(p.count) || 8, 1), 24);
  const items = env.products.slice(0, count);
  return (
    <section className={`sec pv-${pick(p.view, ['grid', 'slider', 'feature', 'list'], 'grid')} ${tone(p.tone)}`}>
      <div className="wrap">
        <div className="sec-row">
          <header className="sec-head"><Heading2 title={p.title} subtitle={p.subtitle} text={p.text} /></header>
          {s(p.more) && items.length > 0 && <a className="link-arrow" href={env.ctx.href(env.ctx.listing.path)}>{s(p.more)} <Icon name="arrow" size={16} /></a>}
        </div>
        {items.length ? <ProductGrid products={items} ctx={env.ctx} /> : <p className="empty-note">{env.ctx.enquire ? 'What you offer' : 'Products'} will appear here once you add {env.ctx.enquire ? 'it' : 'them'}.</p>}
      </div>
    </section>
  );
};

const Categories = ({ env, ...p }: Props) => {
  if (!env.categories.length) return <div className="b-block wrap"><p className="empty-note">Product categories will appear here.</p></div>;
  const view = pick(p.view, ['tiles', 'circles', 'menu', 'mosaic', 'index', 'strip'], 'tiles');
  const shown = env.categories.slice(0, view === 'menu' ? 4 : 6);
  return (
    <section className={`sec ${tone(p.tone)}`}>
      <div className="wrap">
        <header className="sec-head center"><Heading2 title={p.title} subtitle={p.subtitle} text={p.text} /></header>
        {view === 'index' || view === 'strip' ? (
          <ul className={`b-cat-${view}`}>{shown.map((c) => <li key={c.id}><a href={env.ctx.categoryHref(c)}><span className={`b-circle ph-${phIndex(cover(env, c), env.ctx.art)}`}>{c.cover && <img src={c.cover} alt="" width={160} height={160} />}</span><strong>{c.name}</strong><small>{counted(env, c.count)}</small></a></li>)}</ul>
        ) : view === 'menu' ? (
          <div className="b-menu">
            {shown.map((c) => (
              <div key={c.id}>
                <h3><a href={env.ctx.categoryHref(c)}>{c.name}</a></h3>
                <ul>
                  {env.products.filter((x) => x.category?.id === c.id).slice(0, 5).map((x) => (
                    <li key={x.id}><a href={env.ctx.productHref(x)}>{x.name}</a><span className="dots" /><span>{env.ctx.money(x.discountPrice ?? x.price)}</span></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ) : (
          <div className={view === 'circles' ? 'b-circles' : `cat-grid${view === 'mosaic' ? ' mosaic' : ''}`}>
            {shown.map((c) => (
              <a key={c.id} className={view === 'circles' ? undefined : `cat-tile${c.cover ? '' : ' drawn'} ph-${phIndex(cover(env, c), env.ctx.art)}`} href={env.ctx.categoryHref(c)}>
                {view === 'circles' ? <span className={`b-circle ph-${phIndex(cover(env, c), env.ctx.art)}`}>{c.cover && <img src={c.cover} alt="" width={160} height={160} />}</span> : c.cover && <img src={c.cover} alt="" width={480} height={360} />}
                {view === 'circles' ? <strong>{c.name}</strong> : (
                  <>
                    <span className="cat-shade" />
                    <span className="cat-info"><strong>{c.name}</strong><small>{counted(env, c.count)}</small></span>
                  </>
                )}
              </a>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

const Stats = (p: Props) => (
  <section className={`sec st-${pick(p.layout, ['row', 'ledger', 'giant'], 'row')} ${tone(p.tone)}`}>
    <div className="wrap">
      {s(p.title) && heading(p)}
      <ul className="b-stats">{list(p.items).map((r, i) => <li key={i}><strong>{s(r.value)}</strong><span>{s(r.label)}</span></li>)}</ul>
    </div>
  </section>
);

const Steps = (p: Props) => (
  <section className={`sec sp-${pick(p.layout, ['grid', 'path', 'cards'], 'grid')} ${tone(p.tone)}`}>
    <div className="wrap">
      {heading(p)}
      <ol className="b-steps">{list(p.items).map((r, i) => <li key={i}><h3>{s(r.title)}</h3><p>{s(r.text)}</p></li>)}</ol>
    </div>
  </section>
);

const Plans = (p: Props) => (
  <section className={`sec pn-${pick(p.layout, ['cards', 'spotlight', 'rows'], 'cards')} ${tone(p.tone)}`}>
    <div className="wrap">
      {heading(p)}
      <div className="b-plans">
        {list(p.items).map((r, i) => (
          <article key={i}>
            <h3>{s(r.name)}</h3>
            <p className="b-price">{s(r.price)}</p>
            <ul>{s(r.features).split('\n').filter((line) => line.trim()).map((line, j) => <li key={j}>{line}</li>)}</ul>
            <Button env={p.env} label={r.buttonText} link={r.buttonLink} />
          </article>
        ))}
      </div>
    </div>
  </section>
);

/** Work, rooms, courses, places: a picture and a few words each, with a link if there is one. */
const Showcase = ({ env, ...p }: Props) => {
  const kind = pick(p.art, [...SHOP_KINDS, 'none'] as const, 'none');
  return (
    <section className={`sec ${tone(p.tone)}`}>
      <div className="wrap">
        {heading({ env, ...p })}
        <div className={`b-show show-${pick(p.layout, ['grid', 'mosaic', 'rows', 'slider', 'overlay'], 'grid')}`}>
          {list(p.items).map((r, i) => {
            const href = linkTo(env.ctx, r.link);
            const inside = (
              <>
                <span className="show-pic"><Picture env={env} url={r.image} art={kind} scene={`item${i % 8}` as SceneName} view={r.scene} alt={s(r.title)} /></span>
                <span className="show-cap">{s(r.note) && <small>{s(r.note)}</small>}<strong>{s(r.title)}</strong>{s(r.text) && <span>{s(r.text)}</span>}</span>
              </>
            );
            return href ? <a className="show-item" key={i} href={href}>{inside}</a> : <div className="show-item" key={i}>{inside}</div>;
          })}
        </div>
      </div>
    </section>
  );
};

/** Where to come and when, beside a picture. */
const Visit = ({ env, ...p }: Props) => (
  <section className={`sec b-visit ${tone(p.tone)}`}>
    <div className="wrap visit-in">
      <div className="visit-copy">
        <Heading2 title={p.title} subtitle={p.subtitle} text={p.text} />
        <dl>{list(p.items).map((r, i) => <div key={i}><dt>{s(r.label)}</dt><dd>{s(r.value)}</dd></div>)}</dl>
        <Button env={env} label={p.buttonText} link={p.buttonLink} />
      </div>
      <div className="visit-art"><Picture env={env} url={p.image} art={p.art} scene="story" view={p.scene} alt={s(p.title)} /></div>
    </div>
  </section>
);

/** A moving line of short words. The list is drawn twice so that it can loop. */
const Marquee = (p: Props) => {
  const words = list(p.items).map((r) => s(r.title)).filter(Boolean);
  return (
    <div className={`b-marquee ${tone(p.tone)}`}>
      <div>{[0, 1].map((copy) => <ul key={copy} {...(copy ? { 'aria-hidden': true } : {})}>{words.map((w, i) => <li key={i}>{w}</li>)}</ul>)}</div>
    </div>
  );
};

const Section = (p: Props) => {
  const Content = p.content as Slot;
  return <section className={`b-section pad-${pick(p.padding, ['none', 'small', 'large'], 'large')} ${tone(p.tone)}`}>{Content ? <Content /> : null}</section>;
};

const Columns = (p: Props) => {
  const count = pick(p.columns, ['2', '3'], '2');
  const slots = [p.first, p.second, ...(count === '3' ? [p.third] : [])] as Slot[];
  return (
    <div className={`wrap b-cols c${count} v-${pick(p.valign, ['top', 'center'], 'top')}`}>
      {slots.map((Content, i) => <div className="b-col" key={i}>{Content ? <Content /> : null}</div>)}
    </div>
  );
};

const Spacer = (p: Props) => <div className={`b-space sp-${pick(p.size, ['small', 'medium', 'large'], 'medium')}`} aria-hidden="true" />;
const Divider = () => <div className="wrap"><hr className="b-rule" /></div>;

export const BLOCKS: Record<string, (p: Props) => ReactElement> = {
  Hero, Heading, Text, Button: ButtonBlock, ButtonRow, Image: ImageBlock, Collage, ImageText, Cards, Reviews, Faq, PriceList, Hours, Team, Banner, Stats, Steps, Plans, Marquee, Showcase, Visit, Products, Categories, Section, Columns, Spacer, Divider,
};
/** Props that hold nested blocks. */
export const SLOTS: Record<string, string[]> = { Section: ['content'], Columns: ['first', 'second', 'third'], ButtonRow: ['content'] };

const blocksIn = (v: unknown): BlockData[] => list(v).filter((b) => typeof b.type === 'string' && !!b.props && typeof b.props === 'object') as unknown as BlockData[];

/** Publishing side: a saved document to React elements. Unknown block types are skipped. */
export function renderBlocks(doc: LayoutDocument, env: BuilderEnv, heading = env.ctx.companyName): ReactNode {
  // Exactly one <h1> per page: the first banner, found up front because nested blocks draw later.
  const firstHero = (blocks: unknown, depth: number): BlockData | undefined => {
    for (const b of blocksIn(blocks)) {
      if (depth > 5) break;
      if (b.type === 'Hero' || (b.type === 'Heading' && b.props.size === 'hero')) return b;
      for (const name of SLOTS[b.type] ?? []) {
        const found = firstHero(b.props[name], depth + 1);
        if (found) return found;
      }
    }
    return undefined;
  };
  const hero = firstHero(doc.content, 0);
  const render = (blocks: unknown, depth: number): ReactNode =>
    blocksIn(blocks).map((b, i) => {
      const Block = BLOCKS[b.type];
      if (!Block || depth > 5) return null;
      const slots = Object.fromEntries((SLOTS[b.type] ?? []).map((name) => [name, () => <>{render(b.props[name], depth + 1)}</>]));
      const primary = b === hero;
      const element = <Block key={i} {...b.props} {...slots} env={env} {...(primary ? { primary } : {})} />;
      return designCss(b.props.id, b.props.design) ? <div key={i} className={designClass(b.props.id)}>{element}</div> : element;
    });
  const body = render(doc.content, 0);
  return (
    <>
      {!hero && <h1 className="sr">{heading}</h1>}
      {body}
    </>
  );
}

/** The stylesheet rules for every block of a page that has its own design. */
export function layoutCss(doc: LayoutDocument): string {
  const walk = (blocks: unknown, depth: number): string =>
    depth > 5 ? '' : blocksIn(blocks).map((b) => designCss(b.props.id, b.props.design) + (SLOTS[b.type] ?? []).map((n) => walk(b.props[n], depth + 1)).join('')).join('');
  return walk(doc.content, 0);
}

export const builderCss = `${studioBlockCss}
.b-buttons,.b-buttons-in{display:flex;flex-wrap:wrap;align-items:center;gap:12px}.b-buttons{margin-block:14px}.b-buttons-in{width:100%}
.b-buttons.al-center,.al-center .b-buttons-in{justify-content:center}.b-buttons.al-right,.al-right .b-buttons-in{justify-content:flex-end}
.b-buttons .b-block{margin:0;padding:0;max-width:none}.b-buttons .cta-row{margin:0}
.tone-brand .b-buttons .btn.ghost,.tone-dark .b-buttons .btn.ghost{background:transparent;color:#fff;border-color:#fff}
.b-stats{display:grid;gap:28px;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));text-align:center}
.b-stats strong{display:block;font:600 clamp(2.2rem,5vw,3.6rem)/1.05 var(--serif)}.b-stats span{opacity:.75}
.b-steps{list-style:none;padding:0;counter-reset:step;display:grid;gap:28px;grid-template-columns:repeat(auto-fit,minmax(220px,1fr))}
.b-steps li{counter-increment:step;border-top:2px solid currentColor;padding-top:14px}.b-steps li::before{content:counter(step,decimal-leading-zero);font:italic 1.5rem var(--serif);opacity:.55}.b-steps p{opacity:.8;margin:0}
.b-plans{display:grid;gap:20px;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));align-items:stretch}
.b-plans article{display:flex;flex-direction:column;gap:10px;background:var(--surface);color:var(--ink);border:1px solid var(--line);border-radius:var(--radius);padding:28px}
.b-plans .b-price{font:600 2.2rem/1 var(--serif);margin:0}.b-plans li{padding:8px 0;border-bottom:1px solid var(--line)}.b-plans .btn{margin-top:auto;align-self:flex-start}
.b-marquee{overflow:hidden;padding:16px 0;border-block:1px solid var(--line)}.b-marquee>div{display:flex;width:max-content;animation:b-marquee 28s linear infinite}
.b-marquee ul{display:flex}.b-marquee li{padding:0 28px;white-space:nowrap;font:600 1.25rem var(--serif)}.b-marquee li::after{content:"✦";margin-left:56px;opacity:.45}
@keyframes b-marquee{to{transform:translateX(-50%)}}
.al-left{text-align:left}.al-center{text-align:center}.al-right{text-align:right}
.al-center .cta-row{justify-content:center}.al-center .lead{margin-inline:auto}
.tone-soft{background:var(--alt)}
.tone-brand{background:var(--primary);color:#fff}.tone-dark{background:var(--dark);color:#fff}
.tone-brand .lead,.tone-dark .lead,.tone-brand .eyebrow,.tone-dark .eyebrow,.tone-brand .b-text,.tone-dark .b-text{color:inherit;opacity:.85}
.tone-brand .sec-head h2,.tone-dark .sec-head h2,.tone-brand h2,.tone-dark h2{border-color:currentColor}
.tone-brand .btn:not(.light),.tone-dark .btn:not(.light){background:#fff;color:#17140f;border-color:#fff}
.b-block{margin-block:14px}.b-text{color:var(--muted)}
.b-stack{display:grid;gap:32px;justify-items:center}.b-stack .scene,.b-stack .b-img{max-width:820px}
.b-figure{margin-inline:auto}.b-figure.w-small{max-width:380px}.b-figure.w-medium{max-width:720px}
.b-img{width:100%;height:auto;border-radius:var(--radius)}.b-img.shape-wide{aspect-ratio:16/9;object-fit:cover}.b-img.shape-square{aspect-ratio:1;object-fit:cover}.b-img.shape-tall{aspect-ratio:3/4;object-fit:cover}.b-img.shape-circle{aspect-ratio:1;object-fit:cover;border-radius:50%}
.story-grid.flip>.story-art{order:2}@media(max-width:899px){.story-grid.flip>.story-art{order:0}}
@media(min-width:900px){.story-grid{grid-template-columns:1fr 1fr}}.story-grid{display:grid;gap:44px;align-items:center}
.b-section.pad-small{padding:24px 0}.b-section.pad-large{padding:72px 0}
.b-cols{display:grid;gap:28px;grid-template-columns:1fr}@media(min-width:760px){.b-cols.c2{grid-template-columns:1fr 1fr}.b-cols.c3{grid-template-columns:repeat(3,1fr)}}
.b-cols.v-center{align-items:center}.b-col{min-width:0}.b-col .wrap{padding:0}.b-col .sec{padding:12px 0}
.b-space.sp-small{height:16px}.b-space.sp-medium{height:40px}.b-space.sp-large{height:88px}
.b-collage{display:grid;grid-template-columns:repeat(2,1fr)}.b-collage img{width:100%;height:100%;object-fit:cover;aspect-ratio:1;border-radius:var(--radius)}
.b-collage.shape-wide img{aspect-ratio:4/3}.b-collage.shape-tall img{aspect-ratio:3/4}
.b-collage.gap-none{gap:0}.b-collage.gap-none img{border-radius:0}.b-collage.gap-small{gap:8px}.b-collage.gap-medium{gap:20px}
@media(min-width:760px){.b-collage.n3{grid-template-columns:repeat(3,1fr)}.b-collage.n4{grid-template-columns:repeat(4,1fr)}}
.b-collage.lay-feature{grid-auto-flow:dense}.b-collage.lay-feature img:first-child{grid-column:span 2;grid-row:span 2}
.b-collage.lay-strip{display:flex;overflow-x:auto;scroll-snap-type:x mandatory}.b-collage.lay-strip img{flex:0 0 70%;height:auto;scroll-snap-align:start}
@media(min-width:760px){.b-collage.lay-strip.n2 img{flex-basis:48%}.b-collage.lay-strip.n3 img{flex-basis:32%}.b-collage.lay-strip.n4 img{flex-basis:24%}}
.b-hero-title h1,.b-hero-title h2{font-size:clamp(2.2rem,5.2vw,4rem)}
.b-list{list-style:disc;padding-left:1.2em;text-align:left;display:inline-block}.b-quote{margin:0;font:italic 1.35rem/1.5 var(--serif);border-left:4px solid var(--accent);padding-left:18px;text-align:left}
.b-collage.lay-bento{grid-auto-rows:140px;grid-auto-flow:dense}.b-collage.lay-bento img{aspect-ratio:auto;height:100%}.b-collage.lay-bento img:nth-child(6n+1){grid-column:span 2;grid-row:span 2}
@media(min-width:760px){.b-collage.lay-bento{grid-template-columns:repeat(4,1fr);grid-auto-rows:190px}.b-collage.lay-bento img:nth-child(6n+4){grid-column:span 2}}
.b-faq{max-width:760px;margin-inline:auto}.b-faq details{border-bottom:1px solid var(--line);padding:14px 0}.b-faq summary{cursor:pointer;font-weight:600}.b-faq p{margin:10px 0 0;white-space:pre-line;color:var(--muted)}
.tone-brand .b-faq p,.tone-dark .b-faq p{color:inherit;opacity:.85}
.b-rows{list-style:none;margin:0 auto;padding:0;max-width:680px}.b-rows li{display:flex;justify-content:space-between;gap:20px;padding:12px 0;border-bottom:1px solid var(--line)}.b-rows small{display:block;opacity:.7}
.b-team{display:grid;gap:24px;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));max-width:960px;margin-inline:auto}.b-team figure{margin:0;text-align:center}.b-team img,.b-initial{width:140px;height:140px;border-radius:50%;object-fit:cover;margin:0 auto 10px}.b-initial{display:grid;place-items:center;background:var(--alt);color:var(--ink);font-size:2.4rem}.b-team small{display:block;opacity:.7}
.b-whatsapp{position:fixed;right:16px;bottom:16px;z-index:50;padding:12px 18px;border-radius:99px;background:#1f8f4e;color:#fff;font-weight:600;text-decoration:none;box-shadow:0 8px 24px rgba(0,0,0,.25)}
@media(prefers-reduced-motion:no-preference){@keyframes b-fade{from{opacity:0}}@keyframes b-rise{from{opacity:0;transform:translateY(28px)}}@keyframes b-zoom{from{opacity:0;transform:scale(.94)}}}
.b-circles{display:flex;flex-wrap:wrap;justify-content:center;gap:30px}.b-circles a{display:flex;flex-direction:column;align-items:center;gap:10px;text-decoration:none}.b-circle{display:block;width:140px;height:140px;border-radius:50%;overflow:hidden;box-shadow:var(--shadow)}.b-circle img{width:100%;height:100%;object-fit:cover}
.b-menu{display:grid;gap:44px;grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr))}.b-menu h3 a,.b-menu li a{text-decoration:none}.b-menu ul{list-style:none;margin:0;padding:0}.b-menu li{display:flex;align-items:baseline;gap:10px;padding:7px 0}.b-menu .dots{flex:1;border-bottom:1px dotted var(--line)}
.b-rule{border:0;border-top:1px solid var(--line);margin:24px 0}
`;
