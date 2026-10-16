import { createHash } from 'node:crypto';
import type { SystemDesignConfig } from './config';
import { securityHeaders } from './security';

/**
 * CACHING — one policy, applied everywhere a site is served:
 *   - the generated `_headers` / `vercel.json` files (CDNs and Vercel/Netlify/Cloudflare Pages)
 *   - the API's built-in static host used by DEPLOY_PROVIDER=local
 *
 *   HTML                    browser: always revalidate · edge: 5 min + stale-while-revalidate
 *   fingerprinted CSS/JS    1 year, immutable (the hash in the filename is the cache-buster)
 *   JSON data (catalog)     edge: 1 min + stale-while-revalidate
 *   robots / sitemap        1 hour
 */

export const isFingerprinted = (path: string) => /\.[0-9a-f]{8,}\.(css|js|mjs)$/.test(path);

export function cacheControlFor(path: string, cfg: SystemDesignConfig): string {
  const c = cfg.caching;
  if (isFingerprinted(path)) return `public, max-age=${c.assetMaxAge}, immutable`;
  if (path.endsWith('.json') || path.endsWith('.webmanifest')) {
    return `public, max-age=0, s-maxage=${c.dataEdgeMaxAge}, stale-while-revalidate=${c.dataStaleWhileRevalidate}`;
  }
  if (path.endsWith('.html') || path === '' || path.endsWith('/')) {
    return `public, max-age=${c.htmlBrowserMaxAge}, s-maxage=${c.htmlEdgeMaxAge}, stale-while-revalidate=${c.htmlStaleWhileRevalidate}`;
  }
  return 'public, max-age=3600';
}

/** Weak validator so conditional requests (If-None-Match) get a cheap 304. */
export const etagFor = (content: string | Buffer) =>
  `W/"${createHash('sha1').update(content).digest('base64url').slice(0, 20)}"`;

const GLOBS: Array<{ source: string; path: string }> = [
  { source: '/assets/*', path: '/assets/x.0123456789.js' },
  { source: '/*.json', path: 'x.json' },
  { source: '/*.txt', path: 'x.txt' },
  { source: '/*.xml', path: 'x.xml' },
  { source: '/*', path: 'x.html' },
];

/** Netlify / Cloudflare Pages `_headers` file. More specific rules come last (they override). */
export function headersFile(cfg: SystemDesignConfig): string {
  const sec = securityHeaders(cfg);
  const lines: string[] = ['/*'];
  for (const [k, v] of Object.entries(sec)) lines.push(`  ${k}: ${v}`);
  lines.push(`  Cache-Control: ${cacheControlFor('x.html', cfg)}`);
  for (const g of GLOBS.slice(0, 4).reverse()) {
    lines.push(g.source, `  Cache-Control: ${cacheControlFor(g.path, cfg)}`);
  }
  return lines.join('\n') + '\n';
}

/** Vercel project configuration: clean trailing-slash URLs plus the same header policy. */
export function vercelConfig(cfg: SystemDesignConfig): string {
  const sec = Object.entries(securityHeaders(cfg)).map(([key, value]) => ({ key, value }));
  const rule = (source: string, path: string) => ({
    source,
    headers: [{ key: 'Cache-Control', value: cacheControlFor(path, cfg) }],
  });
  return JSON.stringify(
    {
      trailingSlash: true,
      cleanUrls: false,
      headers: [
        { source: '/(.*)', headers: [...sec, { key: 'Cache-Control', value: cacheControlFor('x.html', cfg) }] },
        rule('/assets/(.*)\\.(css|js)', GLOBS[0]!.path),
        rule('/assets/(.*)\\.json', 'x.json'),
        rule('/(.*)\\.(txt|xml)', 'x.txt'),
      ],
    },
    null,
    2,
  );
}
