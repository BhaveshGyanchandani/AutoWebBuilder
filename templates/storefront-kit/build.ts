import { renderToStaticMarkup } from 'react-dom/server';
import type { ReactElement, ReactNode } from 'react';
import type { TemplateDefinition, ThemeConfig } from '@website-platform/template-contract';
import { layoutCss, renderBlocks, type LayoutDocument } from '../builder/blocks';
import { customPages, menuFor, starterPage } from '../builder/site';
import { styleCss } from '../builder/style';
import { pageCount, paginate } from '../System_design_and_optimization/pagination';
import { safeJson } from '../System_design_and_optimization/seo';
import type { BuildContext, PageMeta, PublicCategory, PublicProduct, SiteData, TemplateFile, TemplateModule } from '../types';
import { STOREFRONT_JS } from './client';
import type { ShopKind } from './scenes';
import { excerpt, safeLogo } from './components';
import { effectivePrice, makeCtx, type Ctx, type CtxOptions, type Listing } from './context';
import { CartPage, CheckoutPage, ContactPage, NotFoundPage, ProductPage, ShopPage } from './pages';

export type CategoryWithCover = PublicCategory & { cover?: string };

export interface StoreData {
  /** Newest first. */
  products: PublicProduct[];
  featured: PublicProduct[];
  categories: CategoryWithCover[];
}

export interface LayoutProps {
  ctx: Ctx;
  page: string;
  categoryNav: Array<{ name: string; href: string }>;
  /** The header and footer menu, in the owner's order and names. */
  nav: Array<{ key: string; href: string; label: string }>;
  children: ReactNode;
}

export interface CategoryPageProps {
  ctx: Ctx;
  products: PublicProduct[];
  page: number;
  totalPages: number;
  base: string;
  category: PublicCategory;
  categories: PublicCategory[];
}

/** What makes one store template different from another. Everything else (listing, product, cart,
 *  checkout, contact, 404, catalogue JSON, SEO data) is built here, once. */
export interface StoreSpec {
  definition: TemplateDefinition;
  listing: Listing;
  /** schema.org type of the business on the home page. */
  schemaType?: string;
  /** Words, drawings and whether things are bought or asked about. */
  options?: CtxOptions;
  /** This design's own contact page. */
  contact?(ctx: Ctx): ReactNode;
  /** This design's own category pages, in place of the filtered listing. */
  category?(props: CategoryPageProps): ReactNode;
  featuredCount?: number;
  style(theme: ThemeConfig | undefined): { css: string; themeColor: string };
  layout(props: LayoutProps): ReactElement;
  home(ctx: Ctx, data: StoreData): ReactNode;
  /** Lets owners redesign the home page in the page builder, starting from this document. */
  builderLayout?(ctx: Ctx): LayoutDocument;
  /** Publish builderLayout as the home page until the owner saves their own. */
  publishLayout?: boolean;
  /** Which built-in drawings suit this shop. */
  kind?: ShopKind;
  /** The design's own menu: [page key, path, label]. */
  nav?: Array<[string, string, string]>;
  /** Template-specific content pages, e.g. About, Service, Gallery. */
  pages: Array<{ slug: string; title: string; description(ctx: Ctx): string; render(ctx: Ctx, data: StoreData): ReactNode; yields?: boolean }>;
  /** Files the design ships with, such as its sample photographs. */
  assets?: TemplateFile[];
}

interface Shell {
  page: string;
  body: ReactNode;
  head?: string;
  /** Rules for this page's own block designs. */
  css?: string;
}

function catalogEntry(p: PublicProduct) {
  return {
    i: p.id,
    s: p.slug,
    n: p.name,
    p: p.price,
    d: p.discountPrice,
    m: p.images[0]?.url ?? '',
    a: p.images[0]?.alt ?? '',
    c: p.category?.name ?? '',
    cs: p.category?.slug ?? '',
    st: p.stock,
    t: p.createdAt,
    k: `${p.sku} ${(p.description ?? '').slice(0, 120)}`.toLowerCase(),
  };
}

function buildStore(spec: StoreSpec, site: SiteData, build: BuildContext): TemplateFile[] {
  const ctx = makeCtx(site, build, spec.definition, spec.listing, spec.options);
  const design = spec.style(site.config.theme);
  const themeColor = design.themeColor;
  const css = design.css + (spec.builderLayout ? styleCss(site.config.content.home?._layout?.style) : '');
  const pageSize = build.sd.pagination.pageSize;
  const abs = (path: string) => (build.siteUrl ? `${build.siteUrl}${path}` : undefined);
  const company = ctx.companyName;
  const logo = safeLogo(site.config.logo);

  // Pictures shipped under /assets/ sit below the preview's own address while previewing.
  const shipped = (i: { url: string; alt?: string }) => (i.url.startsWith('/assets/') ? { ...i, url: ctx.href(i.url) } : i);
  const products = site.products
    .map((p) => (p.images.some((i) => i.url.startsWith('/assets/')) ? { ...p, images: p.images.map(shipped), image: p.image && shipped(p.image) } : p))
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  const categories: CategoryWithCover[] = site.categories
    .map((c) => ({ ...c, count: products.filter((p) => p.category?.id === c.id).length }))
    .filter((c) => c.count > 0)
    .map((c) => ({ ...c, cover: products.find((p) => p.category?.id === c.id)?.images[0]?.url }));
  const categoryNav = categories.map((c) => ({ name: c.name, href: ctx.categoryHref(c) }));
  const data: StoreData = { products, categories, featured: products.slice(0, spec.featuredCount ?? 8) };

  const builderData = spec.builderLayout ? site.config.content.home?._layout : undefined;
  const extraPages = customPages(builderData?.pages);
  const nav = menuFor(spec.nav ?? [], extraPages, builderData?.menu)
    .filter((m) => !m.hidden)
    .map((m) => ({ key: m.key, href: ctx.href(m.path), label: m.label }));

  const settings = (builderData?.settings ?? {}) as { whatsapp?: unknown; seo?: Record<string, { title?: unknown; description?: unknown }> };
  const whatsapp = typeof settings.whatsapp === 'string' && /^\d{8,15}$/.test(settings.whatsapp) ? settings.whatsapp : '';
  const chat = whatsapp ? `<a class="b-whatsapp" href="https://wa.me/${whatsapp}" target="_blank" rel="noopener">Chat on WhatsApp</a>` : '';
  /** The owner's own search title and description, where they wrote them. */
  const described = (key: string, meta: PageMeta): PageMeta => {
    const own = settings.seo?.[key];
    const title = typeof own?.title === 'string' && own.title ? own.title : meta.title;
    const description = typeof own?.description === 'string' && own.description ? own.description : meta.description;
    return { ...meta, title, description };
  };

  // CSS/JS are inline ON PURPOSE: the system-design pipeline extracts, minifies, fingerprints and CDN-routes them.
  const document = (s: Shell): string => {
    const body = renderToStaticMarkup(spec.layout({ ctx, page: s.page, categoryNav, nav, children: s.body }));
    const config = safeJson({
      websiteId: site.websiteId,
      apiUrl: site.apiUrl,
      currency: ctx.currency,
      basePath: build.basePath,
      mode: build.mode,
      catalogUrl: ctx.href('/assets/catalog.json'),
      ...(ctx.art ? { art: ctx.art } : {}),
      ...(ctx.enquire ? { enquire: ctx.enquire } : { add: ctx.words.add, added: ctx.words.added }),
    });
    return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="${themeColor}"><style>${css}</style>${s.css ? `<style>${s.css}</style>` : ''}${s.head ?? ''}</head><body data-page="${s.page}">${body}${chat}<script type="application/json" id="sf-config">${config}</script><script>${STOREFRONT_JS}</script></body></html>`;
  };

  const files: TemplateFile[] = [];
  const page = (path: string, s: Shell, meta: PageMeta) => files.push({ path, kind: 'page', content: document(s), meta });

  // ---- home ----
  const listingPath = spec.listing.path;
  // A saved page-builder layout replaces the design's own home page.
  const saved = site.config.content.home?._layout?.document as LayoutDocument | undefined;
  const layout = spec.builderLayout && saved && Array.isArray(saved.content) ? saved : spec.publishLayout ? spec.builderLayout!(ctx) : null;
  const hero = layout?.content.find((b) => b?.type === 'Hero')?.props;
  const heading = typeof hero?.title === 'string' ? hero.title : ctx.text('home', 'hero', 'title');
  const summary = typeof hero?.text === 'string' ? hero.text : ctx.text('home', 'hero', 'description');
  page('index.html', { page: 'home', css: layout ? layoutCss(layout) : '', body: layout ? renderBlocks(layout, { ctx, products, categories }) : spec.home(ctx, data) }, described('home', {
    title: `${company} · ${heading}`.slice(0, 70),
    description: summary,
    image: products[0]?.images[0]?.url,
    priority: 1,
    jsonLd: [
      { '@type': spec.schemaType ?? 'Organization', name: company, ...(abs('/') ? { url: abs('/') } : {}), ...(logo ? { logo } : {}) },
      { '@type': 'WebSite', name: company, ...(abs('/') ? { url: abs('/'), potentialAction: { '@type': 'SearchAction', target: `${abs(listingPath)}?q={search_term_string}`, 'query-input': 'required name=search_term_string' } } : {}) },
    ],
  }));

  // ---- product + category listings: static, crawlable pagination (the browser script adds search/sort/filter) ----
  const listing = (base: string, list: PublicProduct[], category: PublicCategory | null, heading: string) => {
    const total = pageCount(list.length, pageSize);
    for (let n = 1; n <= total; n++) {
      const pg = paginate(list, n, pageSize, build.sd.pagination.maxPageSize);
      const url = (k: number) => ctx.href(k === 1 ? base : `${base}page/${k}/`);
      const links = `${n > 1 ? `<link rel="prev" href="${url(n - 1)}">` : ''}${n < total ? `<link rel="next" href="${url(n + 1)}">` : ''}`;
      page(`${base.slice(1)}${n === 1 ? '' : `page/${n}/`}index.html`, {
        page: spec.listing.page,
        head: links,
        body: category && spec.category
          ? spec.category({ ctx, products: pg.items, page: n, totalPages: total, base, category, categories })
          : ShopPage({ ctx, products: pg.items, total: list.length, page: n, totalPages: total, base, category, categories, pageSize }),
      }, {
        title: `${heading}${n > 1 ? ` · Page ${n}` : ''} · ${company}`,
        description: category ? spec.category && category.description ? excerpt(category.description, 155) : ctx.enquire ? `${category.name} at ${company}.` : `Shop ${category.name} at ${company}.` : ctx.text(spec.listing.page, 'header', 'description'),
        priority: n === 1 ? 0.9 : 0.5,
      });
    }
  };
  listing(listingPath, products, null, ctx.text(spec.listing.page, 'header', 'title') || spec.listing.label);
  for (const c of categories) {
    listing(`/category/${c.slug}/`, products.filter((p) => p.category?.id === c.id), c, c.name);
  }

  // ---- one static page per product: /product/<slug>/ ----
  for (const p of products) {
    const sameCategory = products.filter((o) => o.id !== p.id && p.category && o.category?.id === p.category.id);
    const related = [...sameCategory, ...products.filter((o) => o.id !== p.id && !sameCategory.includes(o))].slice(0, 4);
    const path = `/product/${p.slug}/`;
    const availability = p.stock === 'out' ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock';
    page(`product/${p.slug}/index.html`, { page: 'product-detail', body: ProductPage({ ctx, p, related }) }, {
      title: `${p.name} · ${company}`,
      description: excerpt(p.description, 155) || (ctx.enquire ? `${p.name} at ${company}.` : `Buy ${p.name} at ${company}.`),
      image: p.images[0]?.url,
      type: 'product',
      priority: 0.8,
      lastmod: p.createdAt,
      jsonLd: [
        {
          '@type': ctx.enquire ? 'Service' : 'Product', name: p.name, ...(ctx.enquire ? {} : { sku: p.sku }), ...(p.description ? { description: excerpt(p.description, 300) } : {}),
          ...(p.images.length ? { image: p.images.map((i) => i.url) } : {}),
          offers: { '@type': 'Offer', priceCurrency: ctx.currency, price: effectivePrice(p), ...(ctx.enquire ? {} : { availability }), ...(abs(path) ? { url: abs(path) } : {}) },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: spec.listing.label, ...(abs(listingPath) ? { item: abs(listingPath) } : {}) },
            { '@type': 'ListItem', position: 2, name: p.name },
          ],
        },
      ],
    });
  }

  // ---- content pages ----
  for (const p of spec.pages) {
    // A page the owner added at the same address wins over an optional built-in one.
    if (p.yields && extraPages.some((e) => e.slug === p.slug)) continue;
    page(`${p.slug}/index.html`, { page: p.slug, body: p.render(ctx, data) }, { title: `${p.title} · ${company}`, description: p.description(ctx), priority: 0.6 });
  }
  page('contact/index.html', { page: 'contact', body: spec.contact ? spec.contact(ctx) : ContactPage({ ctx }) }, { title: `Contact · ${company}`, description: ctx.text('contact', 'header', 'description'), priority: 0.6 });
  if (!ctx.enquire) page('cart/index.html', { page: 'cart', body: CartPage({ ctx }) }, { title: `${ctx.words.cart} · ${company}`, noindex: true });
  if (!ctx.enquire) page('checkout/index.html', { page: 'checkout', body: CheckoutPage({ ctx }) }, { title: `Checkout · ${company}`, noindex: true });
  page('404.html', { page: 'notfound', body: NotFoundPage({ ctx }) }, { title: `Page not found · ${company}`, noindex: true });

  // ---- pages the owner added in the page builder ----
  for (const extra of extraPages) {
    const path = `${extra.slug}/index.html`;
    if (files.some((f) => f.path === path)) continue; // never replace a built-in page
    const doc = builderData?.[`page-${extra.slug}`] as LayoutDocument | undefined;
    const document = doc && Array.isArray(doc.content) ? doc : starterPage(extra.title);
    const words = document.content.find((b) => typeof b?.props?.text === 'string' && b.props.text)?.props.text;
    page(path, { page: extra.slug, css: layoutCss(document), body: renderBlocks(document, { ctx, products, categories }, extra.title) }, described(extra.slug, {
      title: `${extra.title} · ${company}`.slice(0, 70),
      description: typeof words === 'string' ? excerpt(words, 155) : `${extra.title} at ${company}.`,
      priority: 0.6,
    }));
  }

  files.push(...(spec.assets ?? []));

  // ---- data: one small JSON catalogue powers search, filters, cart and checkout in the browser ----
  files.push({ path: 'assets/catalog.json', kind: 'data', content: JSON.stringify(products.map(catalogEntry)) });
  return files;
}

export function storeModule(spec: StoreSpec): TemplateModule {
  const defaultLayout = spec.builderLayout;
  return {
    definition: spec.definition,
    build: (site, build) => buildStore(spec, site, build),
    ...(defaultLayout ? { builder: { css: (site: SiteData) => spec.style(site.config.theme).css, defaultLayout, nav: spec.nav ?? [], listing: spec.listing, kind: spec.kind ?? 'general', options: spec.options ?? {} } } : {}),
  };
}
