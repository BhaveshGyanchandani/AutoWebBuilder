import type { PageMeta, TemplateFile } from '../types';
import type { SystemDesignConfig } from './config';

/**
 * SEO for every template: <title>/description, canonical URL, Open Graph + Twitter cards, JSON-LD
 * structured data, sitemap.xml and robots.txt. Templates only describe each page with `PageMeta`.
 */

export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** "index.html" -> "/", "shop/index.html" -> "/shop/", "x.xml" -> "/x.xml" */
export function pathToUrl(path: string): string {
  if (path === 'index.html') return '/';
  if (path.endsWith('/index.html')) return `/${path.slice(0, -'index.html'.length)}`;
  return `/${path}`;
}

const absolute = (siteUrl: string | undefined, u: string | undefined) =>
  !u ? undefined : /^https?:\/\//i.test(u) ? u : siteUrl && u.startsWith('/') ? `${siteUrl}${u}` : undefined;

/** JSON that is safe inside a <script> block. */
export const safeJson = (v: unknown) =>
  JSON.stringify(v).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026').replace(/\u2028|\u2029/g, '');

export function injectSeo(
  html: string,
  file: TemplateFile,
  ctx: { mode: 'preview' | 'production'; siteUrl?: string },
  cfg: SystemDesignConfig,
  siteName: string,
): string {
  const meta: PageMeta | undefined = file.meta;
  const tags: string[] = [];
  const noindex = ctx.mode === 'preview' || meta?.noindex;
  if (!/<title[\s>]/i.test(html) && meta?.title) tags.push(`<title>${esc(meta.title)}</title>`);
  if (!/<meta[^>]+name=["']description["']/i.test(html) && meta?.description) {
    tags.push(`<meta name="description" content="${esc(meta.description.slice(0, 200))}">`);
  }
  if (noindex && !/<meta[^>]+name=["']robots["']/i.test(html)) tags.push('<meta name="robots" content="noindex,nofollow">');

  if (ctx.mode === 'production' && ctx.siteUrl) {
    const url = `${ctx.siteUrl}${pathToUrl(file.path)}`;
    tags.push(`<link rel="canonical" href="${esc(url)}">`);
    if (cfg.seo.openGraph && meta) {
      const image = absolute(ctx.siteUrl, meta.image);
      tags.push(
        `<meta property="og:site_name" content="${esc(siteName)}">`,
        `<meta property="og:type" content="${meta.type === 'product' ? 'product' : 'website'}">`,
        `<meta property="og:title" content="${esc(meta.title)}">`,
        `<meta property="og:url" content="${esc(url)}">`,
        ...(meta.description ? [`<meta property="og:description" content="${esc(meta.description.slice(0, 200))}">`] : []),
        ...(image ? [`<meta property="og:image" content="${esc(image)}">`] : []),
        `<meta name="twitter:card" content="${image ? 'summary_large_image' : 'summary'}">`,
      );
    }
  }
  if (cfg.seo.jsonLd && meta?.jsonLd?.length) {
    for (const obj of meta.jsonLd) tags.push(`<script type="application/ld+json">${safeJson({ '@context': 'https://schema.org', ...obj })}</script>`);
  }
  return tags.length ? html.replace(/<\/head>/i, `${tags.join('')}</head>`) : html;
}

export function buildSitemap(files: TemplateFile[], siteUrl: string): string {
  const urls = files
    .filter((f) => f.kind === 'page' && !f.meta?.noindex && f.path !== '404.html')
    .map((f) => {
      const loc = `${siteUrl}${pathToUrl(f.path)}`;
      const priority = f.meta?.priority !== undefined ? `<priority>${f.meta.priority.toFixed(1)}</priority>` : '';
      const lastmod = f.meta?.lastmod ? `<lastmod>${esc(f.meta.lastmod.slice(0, 10))}</lastmod>` : '';
      return `<url><loc>${esc(loc)}</loc>${lastmod}${priority}</url>`;
    });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
}

export function buildRobots(siteUrl: string | undefined): string {
  return `User-agent: *\nAllow: /\nDisallow: /cart/\nDisallow: /checkout/\n${siteUrl ? `Sitemap: ${siteUrl}/sitemap.xml\n` : ''}`;
}
