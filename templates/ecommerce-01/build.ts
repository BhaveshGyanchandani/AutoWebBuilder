import { renderToStaticMarkup } from 'react-dom/server';
import type { ReactNode } from 'react';
import { pageCount, paginate } from '../System_design_and_optimization/pagination';
import { safeJson } from '../System_design_and_optimization/seo';
import type { BuildContext, PageMeta, PublicCategory, PublicProduct, SiteData, TemplateFile } from '../types';
import { Layout, excerpt } from './components';
import { STOREFRONT_JS } from './client';
import { effectivePrice, makeCtx, type Ctx } from './context';
import { AboutPage, CartPage, CheckoutPage, ContactPage, HomePage, NotFoundPage, ProductPage, ShopPage } from './pages';
import { buildCss, resolveTheme } from './theme';

interface Shell {
  page: string;
  body: ReactNode;
  head?: string;
}

/** The HTML document around a page. CSS/JS are inline here ON PURPOSE: the system-design pipeline
 *  extracts, minifies, fingerprints and CDN-routes them for every template, so this stays simple. */
function document(ctx: Ctx, css: string, themeColor: string, s: Shell, categoryNav: Array<{ name: string; href: string }>): string {
  const body = renderToStaticMarkup(Layout({ ctx, page: s.page, categoryNav, children: s.body }));
  const config = safeJson({
    websiteId: ctx.site.websiteId,
    apiUrl: ctx.site.apiUrl,
    currency: ctx.currency,
    basePath: ctx.build.basePath,
    mode: ctx.build.mode,
    catalogUrl: ctx.href('/assets/catalog.json'),
  });
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="${themeColor}"><style>${css}</style>${s.head ?? ''}</head><body data-page="${s.page}">${body}<script type="application/json" id="sf-config">${config}</script><script>${STOREFRONT_JS}</script></body></html>`;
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

export function buildEcommerce01(site: SiteData, build: BuildContext): TemplateFile[] {
  const ctx = makeCtx(site, build);
  const theme = resolveTheme(site.config.theme);
  const css = buildCss(theme);
  const pageSize = build.sd.pagination.pageSize;
  const abs = (path: string) => (build.siteUrl ? `${build.siteUrl}${path}` : undefined);

  const products = [...site.products].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  const categories: Array<PublicCategory & { cover?: string }> = site.categories
    .map((c) => ({ ...c, count: products.filter((p) => p.category?.id === c.id).length }))
    .filter((c) => c.count > 0)
    .map((c) => ({ ...c, cover: products.find((p) => p.category?.id === c.id)?.images[0]?.url }));
  const categoryNav = categories.map((c) => ({ name: c.name, href: ctx.categoryHref(c) }));
  const company = ctx.companyName;
  const safeLogo = site.config.logo && /^(https?:\/\/|\/(?!\/))/i.test(site.config.logo) ? site.config.logo : null;

  const files: TemplateFile[] = [];
  const page = (path: string, s: Shell, meta: PageMeta) =>
    files.push({ path, kind: 'page', content: document(ctx, css, theme.primary, s, categoryNav), meta });

  // ---- home ----
  const heroDescription = ctx.text('home', 'hero', 'description');
  page('index.html', { page: 'home', body: HomePage({ ctx, featured: products.slice(0, 8), categories }) }, {
    title: `${company} · ${ctx.text('home', 'hero', 'title')}`.slice(0, 70),
    description: heroDescription,
    image: products[0]?.images[0]?.url,
    priority: 1,
    jsonLd: [
      { '@type': 'Organization', name: company, ...(abs('/') ? { url: abs('/') } : {}), ...(safeLogo ? { logo: safeLogo } : {}) },
      { '@type': 'WebSite', name: company, ...(abs('/') ? { url: abs('/'), potentialAction: { '@type': 'SearchAction', target: `${abs('/shop/')}?q={search_term_string}`, 'query-input': 'required name=search_term_string' } } : {}) },
    ],
  });

  // ---- shop + category listings: static, crawlable pagination (the browser script adds search/sort/filter) ----
  const listing = (base: string, list: PublicProduct[], category: PublicCategory | null, heading: string) => {
    const total = pageCount(list.length, pageSize);
    for (let n = 1; n <= total; n++) {
      const pg = paginate(list, n, pageSize, build.sd.pagination.maxPageSize);
      const url = (k: number) => ctx.href(k === 1 ? base : `${base}page/${k}/`);
      const links = `${n > 1 ? `<link rel="prev" href="${url(n - 1)}">` : ''}${n < total ? `<link rel="next" href="${url(n + 1)}">` : ''}`;
      page(`${base.slice(1)}${n === 1 ? '' : `page/${n}/`}index.html`, {
        page: 'shop',
        head: links,
        body: ShopPage({ ctx, products: pg.items, total: list.length, page: n, totalPages: total, base, category, categories, pageSize }),
      }, {
        title: `${heading}${n > 1 ? ` · Page ${n}` : ''} · ${company}`,
        description: category ? `Shop ${category.name} at ${company}.` : ctx.text('shop', 'header', 'description'),
        priority: n === 1 ? 0.9 : 0.5,
      });
    }
  };
  listing('/shop/', products, null, ctx.text('shop', 'header', 'title') || 'Shop');
  for (const c of categories) {
    listing(`/category/${c.slug}/`, products.filter((p) => p.category?.id === c.id), c, c.name);
  }

  // ---- one static page per product ----
  for (const p of products) {
    const sameCategory = products.filter((o) => o.id !== p.id && p.category && o.category?.id === p.category.id);
    const related = [...sameCategory, ...products.filter((o) => o.id !== p.id && !sameCategory.includes(o))].slice(0, 4);
    const path = `/product/${p.slug}/`;
    const availability = p.stock === 'out' ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock';
    page(`product/${p.slug}/index.html`, { page: 'product', body: ProductPage({ ctx, p, related }) }, {
      title: `${p.name} · ${company}`,
      description: excerpt(p.description, 155) || `Buy ${p.name} at ${company}.`,
      image: p.images[0]?.url,
      type: 'product',
      priority: 0.8,
      lastmod: p.createdAt,
      jsonLd: [
        {
          '@type': 'Product', name: p.name, sku: p.sku, ...(p.description ? { description: excerpt(p.description, 300) } : {}),
          ...(p.images.length ? { image: p.images.map((i) => i.url) } : {}),
          offers: { '@type': 'Offer', priceCurrency: ctx.currency, price: effectivePrice(p), availability, ...(abs(path) ? { url: abs(path) } : {}) },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Shop', ...(abs('/shop/') ? { item: abs('/shop/') } : {}) },
            { '@type': 'ListItem', position: 2, name: p.name },
          ],
        },
      ],
    });
  }

  // ---- static content pages ----
  page('about/index.html', { page: 'about', body: AboutPage({ ctx }) }, { title: `About · ${company}`, description: ctx.text('about', 'hero', 'description'), priority: 0.6 });
  page('contact/index.html', { page: 'contact', body: ContactPage({ ctx }) }, { title: `Contact · ${company}`, description: ctx.text('contact', 'header', 'description'), priority: 0.6 });
  page('cart/index.html', { page: 'cart', body: CartPage({ ctx }) }, { title: `Your cart · ${company}`, noindex: true });
  page('checkout/index.html', { page: 'checkout', body: CheckoutPage({ ctx }) }, { title: `Checkout · ${company}`, noindex: true });
  page('404.html', { page: 'notfound', body: NotFoundPage({ ctx }) }, { title: `Page not found · ${company}`, noindex: true });

  // ---- data: one small JSON catalogue powers search, filters, cart and checkout in the browser ----
  files.push({ path: 'assets/catalog.json', kind: 'data', content: JSON.stringify(products.map(catalogEntry)) });
  return files;
}
