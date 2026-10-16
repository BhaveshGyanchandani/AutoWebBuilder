import type { BuildContext, SiteData, SiteFile, TemplateFile } from '../types';
import { addAsset, extractInlineAssets, minifyJs, type AssetStore } from './assets';
import { cdnOrigin, assetUrl, preconnectTags } from './cdn';
import { headersFile, vercelConfig } from './caching';
import { buildClientRuntime } from './client-runtime';
import { minifyHtml, optimizeImages } from './performance';
import { injectCsp } from './security';
import { buildRobots, buildSitemap, injectSeo } from './seo';

const CONTENT_TYPES: Record<string, string> = {
  html: 'text/html; charset=utf-8',
  css: 'text/css; charset=utf-8',
  js: 'text/javascript; charset=utf-8',
  json: 'application/json; charset=utf-8',
  txt: 'text/plain; charset=utf-8',
  xml: 'application/xml; charset=utf-8',
};
export const contentTypeOf = (path: string) => CONTENT_TYPES[path.split('.').pop() ?? ''] ?? 'application/octet-stream';

const origin = (u: string) => {
  try {
    return new URL(u).origin;
  } catch {
    return undefined;
  }
};

/**
 * THE PIPELINE. Every template's raw output goes through here, in this order:
 *
 *   1. SEO            title/description, canonical, Open Graph, JSON-LD, noindex for previews
 *   2. images         lazy loading, LCP priority, CDN `srcset`
 *   3. assets         inline CSS/JS -> minified, content-hashed, CDN-able files shared across pages
 *   4. runtime        the shared browser runtime (retry/backoff, rate limit, pagination, safe storage)
 *   5. hints          <link rel=preconnect> to the API / CDN
 *   6. CSP            strict policy computed from the page's real content
 *   7. minify HTML
 *   plus sitemap.xml, robots.txt, and `_headers` + `vercel.json` (cache + security headers) for production
 *
 * A new template needs none of this: implement `TemplateModule.build` and it all happens for you.
 */
export function applySystemDesign(files: TemplateFile[], site: SiteData, ctx: BuildContext): SiteFile[] {
  const cfg = ctx.sd;
  const store: AssetStore = { files: new Map() };
  const preview = ctx.mode === 'preview';
  const apiOrigin = origin(site.apiUrl);
  const cdn = cdnOrigin(cfg);

  // Build the shared runtime up-front so every script-bearing page can reference the same file.
  const runtimePath = addAsset(store, 'js', 'sd-runtime', minifyJs(buildClientRuntime(cfg), cfg.performance.minifyJs));
  const runtimeTag = `<script src="${assetUrl(runtimePath, ctx, cfg)}" defer></script>`;
  let runtimeUsed = false;

  const out: SiteFile[] = [];

  for (const file of files) {
    if (file.kind !== 'page') {
      out.push({ path: file.path, content: file.content, contentType: contentTypeOf(file.path) });
      continue;
    }
    let html = file.content;
    html = injectSeo(html, file, ctx, cfg, site.config.companyName);
    html = optimizeImages(html, cfg);
    if (preview && !/preview-banner|sd-preview/.test(html)) {
      // Every template's preview says so (the CSS is extracted/fingerprinted like any other).
      html = html
        .replace(/<\/head>/i, '<style>.sd-preview{background:#fde68a;color:#78350f;text-align:center;padding:6px 12px;font:600 13px system-ui,sans-serif}</style></head>')
        .replace(/<body([^>]*)>/i, '<body$1><div class="sd-preview" role="note">Preview: this site is not published yet</div>');
    }
    if (cfg.performance.extractInlineAssets) html = extractInlineAssets(html, store, ctx, cfg);

    // Scripts that rely on the runtime must run after it: `defer` preserves document order.
    const hasScript = /<script\b[^>]*\bsrc=/i.test(html);
    if (hasScript) {
      html = html.replace(/<script\b[^>]*\bsrc=/i, (m) => `${runtimeTag}${m}`);
      runtimeUsed = true;
    }

    // Only pages that run JavaScript may talk to the API (preconnect + CSP connect-src).
    const hints = preconnectTags([cdn, hasScript ? apiOrigin : undefined, ...cfg.performance.preconnect]);
    if (hints) html = html.replace(/<\/head>/i, `${hints}</head>`);

    if (cfg.security.csp) html = injectCsp(html, { cdnOrigin: cdn, apiOrigin: hasScript ? apiOrigin : undefined });
    if (cfg.performance.minifyHtml) html = minifyHtml(html);
    out.push({ path: file.path, content: html, contentType: contentTypeOf(file.path) });
  }

  if (!runtimeUsed) store.files.delete(runtimePath); // no page needed it: don't ship it

  for (const [path, content] of store.files) out.push({ path, content, contentType: contentTypeOf(path) });

  if (!preview) {
    const has = (p: string) => out.some((f) => f.path === p);
    if (cfg.seo.sitemap && ctx.siteUrl && !has('sitemap.xml')) {
      out.push({ path: 'sitemap.xml', content: buildSitemap(files, ctx.siteUrl), contentType: contentTypeOf('x.xml') });
    }
    if (cfg.seo.robots && !has('robots.txt')) {
      out.push({ path: 'robots.txt', content: buildRobots(ctx.siteUrl), contentType: contentTypeOf('x.txt') });
    }
    out.push({ path: '_headers', content: headersFile(cfg), contentType: contentTypeOf('x.txt') });
    out.push({ path: 'vercel.json', content: vercelConfig(cfg), contentType: contentTypeOf('x.json') });
  }
  return out;
}
