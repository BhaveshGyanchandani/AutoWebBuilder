import type * as Templates from '@website-platform/templates';
import type { SiteData, SiteFile } from '@website-platform/templates';

// The templates package pulls in esbuild (a native binary), so it is loaded by Node at runtime instead of being
// bundled by webpack (`webpackIgnore`). Types above are erased at build time.
let loaded: Promise<typeof Templates> | undefined;
const templates = () =>
  (loaded ??= import(/* webpackIgnore: true */ '@website-platform/templates').then((m) => ((m as { default?: typeof Templates }).default ?? m) as typeof Templates));

export const dynamic = 'force-dynamic';

const API_URL = (process.env.API_INTERNAL_URL ?? process.env.API_URL ?? 'http://localhost:4000').replace(/\/$/, '');
const PLATFORM_APP_URL = process.env.PLATFORM_APP_URL ?? 'http://localhost:3100';

// Previews are not behind the API's throttler, so they use the shared limiter from System_design_and_optimization.
let limiter: ReturnType<typeof Templates.createRateLimiter> | undefined;

/** Building a whole site per asset request would be wasteful: keep each preview's files briefly. */
const CACHE_MS = 30_000;
const MAX_CACHE = 50;
const cache = new Map<string, { at: number; files: Map<string, SiteFile> }>();

const headers = (contentType: string) => ({
  'Content-Type': contentType,
  'Cache-Control': 'no-store',
  'X-Robots-Tag': 'noindex, nofollow',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  // Only the dashboard may embed previews.
  'Content-Security-Policy': `frame-ancestors ${PLATFORM_APP_URL}`,
});

const page = (status: number, title: string, text: string) =>
  new Response(
    `<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex"><title>${title}</title><body style="font-family:system-ui;max-width:480px;margin:15vh auto;padding:0 20px"><h1>${title}</h1><p>${text}</p></body>`,
    { status, headers: headers('text/html; charset=utf-8') },
  );

async function filesFor(websiteId: string, token: string): Promise<Map<string, SiteFile> | 'expired' | 'unavailable'> {
  const key = `${websiteId}:${token}`;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.files;

  let res: Response;
  try {
    res = await fetch(`${API_URL}/api/public/preview/${websiteId}?token=${encodeURIComponent(token)}`, { cache: 'no-store' });
  } catch {
    return 'unavailable';
  }
  if (res.status === 401) return 'expired';
  if (!res.ok) return 'unavailable';

  const site = (await res.json()) as SiteData;
  const { buildSite } = await templates();
  const files = new Map(
    buildSite(site, { mode: 'preview', basePath: `/preview/${websiteId}/${token}` }).map((f) => [f.path, f] as const),
  );
  if (cache.size >= MAX_CACHE) cache.delete(cache.keys().next().value as string);
  cache.set(key, { at: Date.now(), files });
  return files;
}

export async function GET(req: Request, ctx: { params: Promise<{ websiteId: string; token: string; path?: string[] }> }) {
  const { websiteId, token, path = [] } = await ctx.params;
  if (!/^[A-Za-z0-9]{1,40}$/.test(websiteId) || !/^[\w.~-]{20,2000}$/.test(token) || path.some((s) => !/^[\w.~-]{1,120}$/.test(s))) {
    return page(400, 'Invalid preview link', 'Open the preview from your dashboard.');
  }

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local';
  const t = await templates();
  limiter ??= t.createRateLimiter({ limit: t.RATE_LIMIT_PRESETS.preview, windowMs: 60_000 });
  const verdict = limiter.check(ip);
  if (!verdict.allowed) {
    return new Response('Too many requests', { status: 429, headers: { ...headers('text/plain'), 'Retry-After': String(Math.ceil(verdict.retryAfterMs / 1000)) } });
  }

  const files = await filesFor(websiteId, token);
  if (files === 'expired') return page(401, 'Preview link expired', 'Go back to your dashboard and open the preview again.');
  if (files === 'unavailable') return page(502, 'Preview unavailable', 'The platform API could not be reached or the website could not be loaded.');

  const requested = path.join('/');
  const url = new URL(req.url);
  const candidates = requested === '' ? ['index.html'] : url.pathname.endsWith('/') ? [`${requested}/index.html`] : [requested, `${requested}/index.html`];
  for (const c of candidates) {
    const file = files.get(c);
    if (file) return new Response(file.content, { status: 200, headers: headers(file.contentType) });
  }
  const notFound = files.get('404.html');
  return notFound ? new Response(notFound.content, { status: 404, headers: headers(notFound.contentType) }) : page(404, 'Not found', 'This page does not exist in the preview.');
}
