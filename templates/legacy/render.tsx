import { renderToStaticMarkup } from 'react-dom/server';
import { getTemplateDefinition } from '../registry';
import { Cart, Section } from './sections';
import { STORE_SCRIPT } from './storefront-script';
import { buildCss, resolveStyle } from './styles';
import type { RenderOptions, SiteData } from '../types';

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
/** Safe to embed in a <script type="application/json"> block. */
const jsonForScript = (v: unknown) => JSON.stringify(v).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026').replace(/\u2028|\u2029/g, '');

const anchor = (k: string) => (k === 'featuredProducts' ? 'products' : k);

function Page({ site, pageSlug, canBuy }: { site: SiteData; pageSlug: string; canBuy: boolean }) {
  const { config } = site;
  const def = getTemplateDefinition(config.templateId);
  const page = def?.pages.find((p) => p.pageType === pageSlug);
  const content = config.content[pageSlug] ?? {};
  const currency = config.currency ?? 'USD';
  const logo = config.logo && /^(https?:\/\/|\/(?!\/))/i.test(config.logo) ? config.logo : null;

  // Sections come from the template's schema order; anything the customer left empty is skipped.
  const keys = page ? Object.keys(page.schema.sections) : Object.keys(content);
  const visible = keys.filter((k) => content[k] && Object.keys(content[k]!).length > 0);

  const links = visible.filter((k) => k !== 'hero').map((k) => ({ href: `#${anchor(k)}`, label: k.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase()) }));
  const details = Object.values(content.contact ?? {}).length ? (content.contact as Record<string, unknown>) : {};
  const reach = ['email', 'phone', 'address'].map((k) => details[k]).filter((v): v is string => typeof v === 'string' && v !== '');

  return (
    <>
      <header className="site-header">
        <div className="container">
          <a className="brand" href="#top">
            {logo && <img src={logo} alt="" />}
            <span>{config.companyName}</span>
          </a>
          <nav aria-label="Primary">{links.map((l) => <a key={l.href} href={l.href}>{l.label}</a>)}</nav>
        </div>
      </header>
      <main id="top">
        {visible.map((k, i) => (
          <Section key={k} k={k} f={content[k]!} products={site.products} currency={currency} canBuy={canBuy} next={anchor(visible[i + 1] ?? 'top')} />
        ))}
        {canBuy && <Cart />}
      </main>
      <footer>
        <div className="container">
          <div className="foot-row">
            <p className="foot-name">{config.companyName}</p>
            <nav aria-label="Footer">{links.map((l) => <a key={l.href} href={l.href}>{l.label}</a>)}</nav>
          </div>
          {reach.length > 0 && <p>{reach.join(' · ')}</p>}
          <p>© {new Date().getFullYear()} {config.companyName}. All rights reserved. <a href="#top">Back to top</a></p>
        </div>
      </footer>
    </>
  );
}

/**
 * Renders one page of a site to a complete, self-contained HTML document (inline CSS, no external
 * requests, strict CSP). The same function backs the dashboard preview and static deployments, so
 * "what you preview is what you publish".
 */
export function renderPageToHtml(site: SiteData, options: RenderOptions = {}): string {
  const pageSlug = options.pageSlug ?? 'home';
  const { config } = site;
  const style = resolveStyle(config.templateId, config.theme ?? {});
  const category = getTemplateDefinition(config.templateId)?.metadata.category;
  const canBuy = category === 'ecommerce' && !options.preview && site.products.length > 0;

  const body = renderToStaticMarkup(<Page site={site} pageSlug={pageSlug} canBuy={canBuy} />);
  const hero = (config.content[pageSlug]?.hero ?? {}) as { description?: unknown };
  const description = typeof hero.description === 'string' ? hero.description.slice(0, 160) : config.companyName;

  const script = canBuy
    ? `<script type="application/json" id="site-data">${jsonForScript({
        websiteId: site.websiteId,
        apiUrl: site.apiUrl,
        currency: config.currency ?? 'USD',
        products: site.products.map((p) => ({ id: p.id, name: p.name, price: p.price, discountPrice: p.discountPrice })),
      })}</script><script>${STORE_SCRIPT}</script>`
    : '';

  // The storefront script is inline, so allow inline scripts; the page makes requests only to its API.
  const connect = canBuy ? new URL(site.apiUrl).origin : "'none'";
  const csp = `default-src 'none'; img-src https: http: data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src ${connect}; form-action 'none'; base-uri 'none'`;

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${esc(csp)}">
<title>${esc(config.companyName)}</title>
<meta name="description" content="${esc(description)}">
${options.preview ? '<meta name="robots" content="noindex,nofollow">' : ''}
<style>${buildCss(style)}</style>
</head>
<body>
${options.preview ? '<div class="preview-banner">Preview — not published</div>' : ''}
${body}
${script}
</body>
</html>
`;
}
