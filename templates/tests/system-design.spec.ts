import vm from 'node:vm';
import {
  DEFAULT_SYSTEM_DESIGN, RATE_LIMIT_PRESETS, applySystemDesign, buildClientRuntime, buildCsp, cacheControlFor, createRateLimiter,
  createTokenBucket, decodeCursor, encodeCursor, etagFor, headersFile, imageSrcSet, injectCsp, isFingerprinted, minifyHtml,
  optimizeImages, pageNumbers, paginate, resolveSystemDesign, vercelConfig,
} from '../index';
import type { BuildContext, SiteData, TemplateFile } from '../types';

const cfg = resolveSystemDesign();
const site: SiteData = {
  websiteId: 'w1', apiUrl: 'https://api.example.com', products: [], categories: [],
  config: { templateId: 'x', companyName: 'Acme', businessType: 'x', theme: {}, content: {} },
};
const ctx = (over: Partial<BuildContext> = {}): BuildContext => ({ mode: 'production', basePath: '', siteUrl: 'https://acme.example.com', sd: cfg, ...over });
const page = (path: string, html: string, meta: TemplateFile['meta'] = { title: 'T' }): TemplateFile => ({ path, kind: 'page', content: html, meta });

describe('pagination', () => {
  const items = Array.from({ length: 25 }, (_, i) => i + 1);

  it('slices and reports navigation state', () => {
    expect(paginate(items, 2, 10)).toMatchObject({ items: [11, 12, 13, 14, 15, 16, 17, 18, 19, 20], page: 2, totalPages: 3, total: 25, hasPrev: true, hasNext: true });
    expect(paginate(items, 3, 10)).toMatchObject({ items: [21, 22, 23, 24, 25], hasNext: false });
  });

  it('survives hostile input: 0, negative, NaN, huge pages and sizes', () => {
    expect(paginate(items, 0, 10).page).toBe(1);
    expect(paginate(items, -5, 10).page).toBe(1);
    expect(paginate(items, NaN, 10).page).toBe(1);
    expect(paginate(items, 999, 10).page).toBe(3);
    expect(paginate(items, 1, 99999, 12).pageSize).toBe(12); // ceiling
    expect(paginate(items, 1, 0).pageSize).toBe(1);
    expect(paginate([], 3, 10)).toMatchObject({ items: [], page: 1, totalPages: 1, hasNext: false });
  });

  it('builds compact page lists with ellipses', () => {
    expect(pageNumbers(1, 3)).toEqual([1, 2, 3]);
    expect(pageNumbers(10, 20)).toEqual([1, '…', 9, 10, 11, '…', 20]);
    expect(pageNumbers(1, 20)).toEqual([1, 2, '…', 20]);
  });

  it('round-trips opaque cursors and rejects garbage', () => {
    const c = encodeCursor({ id: 'abc', t: 5 });
    expect(decodeCursor(c)).toEqual({ id: 'abc', t: 5 });
    expect(decodeCursor('not-base64-json!!')).toBeNull();
    expect(decodeCursor(undefined)).toBeNull();
    expect(decodeCursor('a'.repeat(600))).toBeNull();
    expect(decodeCursor(Buffer.from('[1,2]').toString('base64url'))).toBeNull();
  });
});

describe('rate limiting', () => {
  it('has sane server presets', () => {
    expect(RATE_LIMIT_PRESETS.auth).toBeLessThan(RATE_LIMIT_PRESETS.global);
    expect(RATE_LIMIT_PRESETS.checkout).toBeLessThanOrEqual(20);
  });

  it('server limiter: allows N, blocks the rest, recovers as the window slides, isolates keys', () => {
    const l = createRateLimiter({ limit: 3, windowMs: 1000 });
    const t0 = 10_000;
    expect([0, 1, 2].map((i) => l.check('a', t0 + i).allowed)).toEqual([true, true, true]);
    const blocked = l.check('a', t0 + 10);
    expect(blocked).toMatchObject({ allowed: false, remaining: 0 });
    expect(blocked.retryAfterMs).toBeGreaterThan(900);
    expect(l.check('b', t0 + 10).allowed).toBe(true);
    expect(l.check('a', t0 + 1001).allowed).toBe(true); // oldest hit left the window
  });

  it('server limiter never grows past maxKeys', () => {
    const l = createRateLimiter({ limit: 1, windowMs: 60_000, maxKeys: 100 });
    for (let i = 0; i < 1000; i++) l.check(`ip-${i}`);
    expect(l.check('ip-0').allowed).toBe(true); // evicted long ago, so it is treated as new
  });

  it('client token bucket refills over time', () => {
    jest.useFakeTimers();
    jest.setSystemTime(0);
    const b = createTokenBucket(2, 1000);
    expect([b.take(), b.take(), b.take()]).toEqual([true, true, false]);
    jest.setSystemTime(600);
    expect(b.take()).toBe(true);
    jest.useRealTimers();
  });
});

describe('caching', () => {
  it('applies the right policy per file type', () => {
    expect(cacheControlFor('assets/site.0123456789.css', cfg)).toBe('public, max-age=31536000, immutable');
    expect(cacheControlFor('assets/catalog.json', cfg)).toMatch(/s-maxage=60.*stale-while-revalidate/);
    expect(cacheControlFor('shop/index.html', cfg)).toMatch(/max-age=0, s-maxage=300, stale-while-revalidate=86400/);
    expect(cacheControlFor('/', cfg)).toMatch(/s-maxage=300/);
    expect(cacheControlFor('robots.txt', cfg)).toBe('public, max-age=3600');
    expect(isFingerprinted('assets/app.abcdef1234.js')).toBe(true);
    expect(isFingerprinted('assets/app.js')).toBe(false);
  });

  it('produces stable weak ETags', () => {
    expect(etagFor('hello')).toBe(etagFor('hello'));
    expect(etagFor('hello')).not.toBe(etagFor('hellp'));
    expect(etagFor('x')).toMatch(/^W\/"/);
  });

  it('emits a _headers file and a valid vercel.json with the same policy', () => {
    const h = headersFile(cfg);
    expect(h).toContain('Strict-Transport-Security');
    expect(h).toContain('/assets/*\n  Cache-Control: public, max-age=31536000, immutable');
    const v = JSON.parse(vercelConfig(cfg));
    expect(v.trailingSlash).toBe(true);
    expect(JSON.stringify(v.headers)).toContain('immutable');
    expect(JSON.stringify(v.headers)).toContain('X-Content-Type-Options');
  });
});

describe('security headers + CSP', () => {
  it('is strict by default', () => {
    const csp = buildCsp({ inlineScript: false, inlineStyle: false, apiOrigin: 'https://api.example.com' });
    expect(csp).toContain("default-src 'none'");
    expect(csp).toContain("script-src 'self'");
    expect(csp).not.toContain('unsafe-inline');
    expect(csp).toContain("connect-src 'self' https://api.example.com");
    expect(csp).toContain("object-src 'none'");
  });

  it('loosens a directive only when the page really needs it', () => {
    const withInlineScript = injectCsp('<html><head><meta charset="utf-8"></head><body><script>alert(1)</script></body></html>', {});
    expect(withInlineScript).toMatch(/script-src 'self' 'unsafe-inline'/);
    const jsonOnly = injectCsp('<html><head><meta charset="utf-8"></head><body><script type="application/json">{}</script><script type="application/ld+json">{}</script><script src="/a.js"></script></body></html>', {});
    expect(jsonOnly).not.toContain('unsafe-inline');
    const styleAttr = injectCsp('<html><head></head><body><p style="color:red">x</p></body></html>', {});
    expect(styleAttr).toMatch(/style-src 'self' 'unsafe-inline'/);
  });

  it('keeps <meta charset> first and replaces any existing CSP', () => {
    const out = injectCsp('<html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="old"></head></html>', {});
    expect(out.indexOf('charset')).toBeLessThan(out.indexOf('Content-Security-Policy'));
    expect(out.match(/Content-Security-Policy/g)).toHaveLength(1);
    expect(out).not.toContain('content="old"');
  });
});

describe('configuration', () => {
  it('deep-merges overrides, clamps page size and normalises the CDN url', () => {
    const c = resolveSystemDesign({ cdn: { baseUrl: 'https://cdn.example.com///' }, pagination: { pageSize: 9999 }, caching: { htmlEdgeMaxAge: 10 } });
    expect(c.cdn.baseUrl).toBe('https://cdn.example.com');
    expect(c.cdn.imageTransform).toBe('none'); // untouched siblings survive
    expect(c.pagination.pageSize).toBe(DEFAULT_SYSTEM_DESIGN.pagination.maxPageSize);
    expect(c.caching.htmlEdgeMaxAge).toBe(10);
    expect(c.caching.assetMaxAge).toBe(DEFAULT_SYSTEM_DESIGN.caching.assetMaxAge);
    expect(resolveSystemDesign({ pagination: { pageSize: 0 } }).pagination.pageSize).toBe(1);
  });

  it('never mutates the shared defaults', () => {
    resolveSystemDesign({ pagination: { pageSize: 5 } });
    expect(DEFAULT_SYSTEM_DESIGN.pagination.pageSize).toBe(12);
  });
});

describe('performance helpers', () => {
  it('lazy-loads images but gives the LCP image priority', () => {
    const out = optimizeImages('<img src="/a.jpg" alt="a" data-lcp><img src="/b.jpg" alt="b"><img src="/c.jpg" alt="c" loading="eager">', cfg);
    const [a, b, c] = out.match(/<img[^>]*>/g)!;
    expect(a).toContain('fetchpriority="high"');
    expect(a).not.toContain('loading="lazy"');
    expect(b).toContain('loading="lazy"');
    expect(b).toContain('decoding="async"');
    expect(c).not.toContain('loading="lazy"'); // explicit choice respected
  });

  it('adds responsive srcset only when an image CDN is configured', () => {
    const plain = optimizeImages('<img src="https://s.example.com/p.jpg" alt="">', cfg);
    expect(plain).not.toContain('srcset');
    const cf = resolveSystemDesign({ cdn: { imageTransform: 'cloudflare' } });
    expect(optimizeImages('<img src="https://s.example.com/p.jpg" alt="">', cf)).toContain('/cdn-cgi/image/width=320');
    expect(imageSrcSet('data:image/png;base64,AAAA', cf)).toBeNull();
    const vc = resolveSystemDesign({ cdn: { imageTransform: 'vercel' } });
    expect(imageSrcSet('https://s.example.com/p.jpg', vc)).toContain('/_vercel/image?url=https%3A%2F%2Fs.example.com%2Fp.jpg&w=320');
    expect(imageSrcSet('/local.jpg', vc)).toBeNull();
  });

  it('minifies HTML without touching pre/script/style or inline spacing', () => {
    const html = '<div>\n  <!-- gone -->\n  <b>bold</b>   <i>italic</i>\n</div>\n<pre>  keep\n   this  </pre>\n<script>var a  =  1;\n// c\n</script>';
    const out = minifyHtml(html);
    expect(out).not.toContain('gone');
    expect(out).toContain('<b>bold</b> <i>italic</i>'); // the space between inline elements survives
    expect(out).toContain('<pre>  keep\n   this  </pre>');
    expect(out).toContain('var a  =  1;\n// c\n');
    expect(out.length).toBeLessThan(html.length);
  });
});

describe('applySystemDesign (what EVERY template gets automatically)', () => {
  const raw = (): TemplateFile[] => [
    page('index.html', '<!doctype html><html><head><meta charset="utf-8"><style>body{margin:0}  .a{color:red}</style></head><body><h1>Hi</h1><img src="/x.jpg" alt=""><script>var shop = 1;\nwindow.x = shop;</script></body></html>', { title: 'Home', description: 'A site', priority: 1 }),
    page('about/index.html', '<!doctype html><html><head><meta charset="utf-8"><style>body{margin:0}  .a{color:red}</style></head><body><h1>About</h1></body></html>', { title: 'About' }),
    page('cart/index.html', '<!doctype html><html><head><meta charset="utf-8"></head><body></body></html>', { title: 'Cart', noindex: true }),
  ];
  const files = (c: BuildContext) => Object.fromEntries(applySystemDesign(raw(), site, c).map((f) => [f.path, f]));

  it('extracts inline CSS/JS into minified, fingerprinted files shared across pages', () => {
    const out = files(ctx());
    const css = Object.keys(out).filter((p) => /^assets\/site\.[0-9a-f]{10}\.css$/.test(p));
    expect(css).toHaveLength(1); // identical CSS on two pages = ONE file
    expect(out[css[0]!]!.content).toBe('body{margin:0}.a{color:red}');
    expect(out['index.html']!.content).toContain(`href="/${css[0]}"`);
    expect(out['about/index.html']!.content).toContain(`href="/${css[0]}"`);
    expect(out['index.html']!.content).not.toContain('<style>');
    const js = Object.keys(out).find((p) => /^assets\/app\.[0-9a-f]{10}\.js$/.test(p))!;
    expect(out[js]!.content.length).toBeLessThan('var shop = 1;\nwindow.x = shop;'.length);
  });

  it('injects the shared browser runtime only on pages that run JavaScript', () => {
    const out = files(ctx());
    expect(out['index.html']!.content).toMatch(/<script src="\/assets\/sd-runtime\.[0-9a-f]{10}\.js" defer><\/script><script src="\/assets\/app\./);
    expect(out['about/index.html']!.content).not.toContain('sd-runtime');
    expect(Object.keys(out).some((p) => p.startsWith('assets/sd-runtime'))).toBe(true);
  });

  it('computes a strict CSP for the final page and keeps sites crawlable', () => {
    const out = files(ctx());
    const csp = /Content-Security-Policy" content="([^"]+)"/.exec(out['index.html']!.content)![1]!;
    expect(csp).not.toContain('unsafe-inline');
    expect(csp).toContain('https://api.example.com');
    expect(out['about/index.html']!.content).not.toContain('api.example.com'); // no script, no API access
    expect(out['index.html']!.content).toContain('<link rel="canonical" href="https://acme.example.com/">');
    expect(out['index.html']!.content).toContain('<title>Home</title>');
    expect(out['cart/index.html']!.content).toContain('noindex');
  });

  it('adds sitemap (without noindex pages), robots, and the headers files in production', () => {
    const out = files(ctx());
    expect(out['sitemap.xml']!.content).toContain('<loc>https://acme.example.com/about/</loc>');
    expect(out['sitemap.xml']!.content).not.toContain('/cart/');
    expect(out['robots.txt']!.content).toContain('Sitemap: https://acme.example.com/sitemap.xml');
    expect(out['_headers']).toBeDefined();
    expect(out['vercel.json']).toBeDefined();
  });

  it('preview mode: noindex, prefixed URLs, no sitemap/headers, no CDN', () => {
    const out = files(ctx({ mode: 'preview', basePath: '/preview/w1/tok', siteUrl: undefined, sd: resolveSystemDesign({ cdn: { baseUrl: 'https://cdn.example.com' } }) }));
    expect(out['index.html']!.content).toContain('noindex');
    expect(out['index.html']!.content).not.toContain('canonical');
    expect(out['sitemap.xml']).toBeUndefined();
    expect(out['_headers']).toBeUndefined();
    // preview ignores nothing: with a CDN configured the CDN is still used, so a preview matches production
    expect(out['index.html']!.content).toContain('https://cdn.example.com/assets/site.');
  });

  it('routes assets through the CDN and allows it in the CSP', () => {
    const out = files(ctx({ sd: resolveSystemDesign({ cdn: { baseUrl: 'https://cdn.example.com' } }) }));
    expect(out['index.html']!.content).toMatch(/href="https:\/\/cdn\.example\.com\/assets\/site\.[0-9a-f]{10}\.css"/);
    expect(out['index.html']!.content).toContain("script-src 'self' https://cdn.example.com");
    expect(out['index.html']!.content).toContain('<link rel="preconnect" href="https://cdn.example.com" crossorigin>');
  });

  it('can be switched off per concern', () => {
    const out = files(ctx({ sd: resolveSystemDesign({ performance: { extractInlineAssets: false, minifyHtml: false }, security: { csp: false }, seo: { sitemap: false } }) }));
    expect(out['index.html']!.content).toContain('<style>');
    expect(out['index.html']!.content).not.toContain('Content-Security-Policy');
    expect(out['sitemap.xml']).toBeUndefined();
  });
});

describe('browser runtime (window.SD)', () => {
  function load(over: { fetch: (url: string, init?: RequestInit) => Promise<unknown>; store?: Record<string, string>; throwStorage?: boolean }) {
    const store = over.store ?? {};
    const win: Record<string, unknown> = {};
    const localStorage = over.throwStorage
      ? { getItem: () => { throw new Error('denied'); }, setItem: () => { throw new Error('quota'); } }
      : { getItem: (k: string) => (k in store ? store[k] : null), setItem: (k: string, v: string) => { store[k] = v; } };
    const code = buildClientRuntime(resolveSystemDesign({ resilience: { backoffBaseMs: 1, fetchRetries: 2, breakerThreshold: 3, breakerCooldownMs: 50, fetchTimeoutMs: 500 } }));
    vm.runInNewContext(code, { window: win, localStorage, fetch: over.fetch, AbortController, setTimeout, clearTimeout, Date, Math, JSON, Promise, Error, Object, Number, Array, document: {} });
    return win.SD as any;
  }
  const res = (status: number, body: unknown = {}, headers: Record<string, string> = {}) => ({ status, ok: status < 400, headers: { get: (k: string) => headers[k.toLowerCase()] ?? null }, json: async () => body });

  it('retries GET on 5xx with backoff, then succeeds', async () => {
    const calls: number[] = [];
    const SD = load({ fetch: async () => { calls.push(1); return calls.length < 3 ? res(503) : res(200, { ok: 1 }); } });
    const r = await SD.fetchJson('/x');
    expect(r).toMatchObject({ ok: true, status: 200, data: { ok: 1 } });
    expect(calls).toHaveLength(3);
  });

  it('never retries writes and returns 4xx without retrying', async () => {
    let n = 0;
    const SD = load({ fetch: async () => { n++; return res(500); } });
    await expect(SD.fetchJson('/x', { method: 'POST' })).rejects.toThrow();
    expect(n).toBe(1);
    let m = 0;
    const SD2 = load({ fetch: async () => { m++; return res(409, { message: 'no stock' }); } });
    expect(await SD2.fetchJson('/x', { method: 'POST' })).toMatchObject({ ok: false, status: 409, data: { message: 'no stock' } });
    expect(m).toBe(1);
  });

  it('opens a circuit breaker after repeated failures, then closes again', async () => {
    let n = 0;
    const SD = load({ fetch: async () => { n++; throw new Error('down'); } });
    for (let i = 0; i < 3; i++) await SD.fetchJson('/x', { retries: 0 }).catch(() => undefined);
    const before = n;
    await expect(SD.fetchJson('/x')).rejects.toMatchObject({ code: 'breaker' });
    expect(n).toBe(before); // failed fast: no network call
    await new Promise((r) => setTimeout(r, 70));
    await SD.fetchJson('/x', { retries: 0 }).catch(() => undefined);
    expect(n).toBe(before + 1); // cooldown over: calls resume
  });

  it('storage helper never throws', () => {
    const SD = load({ fetch: async () => res(200), throwStorage: true });
    expect(SD.storage.get('k', 'fallback')).toBe('fallback');
    expect(SD.storage.set('k', 1)).toBe(false);
    const ok = load({ fetch: async () => res(200) });
    expect(ok.storage.set('k', { a: 1 })).toBe(true);
    expect(ok.storage.get('k', null)).toEqual({ a: 1 });
  });

  it('ships the same pagination maths as the build', () => {
    const SD = load({ fetch: async () => res(200) });
    expect(SD.paginate([1, 2, 3, 4, 5], 2, 2).items).toEqual([3, 4]);
    expect(SD.pageNumbers(10, 20)).toEqual([1, '…', 9, 10, 11, '…', 20]);
  });
});
