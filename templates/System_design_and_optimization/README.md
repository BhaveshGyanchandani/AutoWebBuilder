# System_design_and_optimization

**One folder, every template.** Everything that is about *how a site is delivered* — CDN, caching, rate limiting,
pagination, security headers, SEO, minification, resilience — lives here **once**. A template never imports,
copies or re-implements any of it: when a site is built, its output flows through this folder automatically.

```
                         ┌────────────────────────── templates/ ──────────────────────────┐
 SiteData (public)  ───► │  ecommerce-01/  business-01/  portfolio-01/  your-next-one/    │ ──► raw pages + data
 (config, content,       │  (only design + content: HTML pages, CSS, a little JS)         │
  products)              └────────────────────────────────────────────────────────────────┘
                                                      │
                                                      ▼
                         ┌──────────────── System_design_and_optimization/ ───────────────┐
                         │ SEO → images → assets → runtime → hints → CSP → minify → files │ ──► deployable site
                         └────────────────────────────────────────────────────────────────┘
```

Entry point: `buildSite(site, options)` in `templates/build-site.ts`. Both the dashboard preview and every
deployment call it, so "what you preview is what you publish", and a **new template inherits all of this for free**.

## What each file does

| File | Concern | What every template gets |
|---|---|---|
| `config.ts` | Settings | One typed config (`DEFAULT_SYSTEM_DESIGN`) with guard rails; override per deployment. |
| `pipeline.ts` | Orchestration | `applySystemDesign()` runs the stages below in a fixed order. |
| `assets.ts` | **CDN-ready assets** | Inline `<style>`/`<script>` → minified (esbuild), **content-hashed** files (`assets/site.<hash>.css`). Identical CSS on 200 pages = one download. |
| `cdn.ts` | **CDN** | `CDN_BASE_URL` makes all asset URLs point at your CDN (origin-pull); `IMAGE_TRANSFORM=cloudflare\|vercel` adds responsive `srcset` so phones get small images; `preconnect` hints. |
| `caching.ts` | **Caching** | HTML: browser revalidates, edge caches 5 min + `stale-while-revalidate`. Hashed assets: **1 year, immutable**. JSON: 60 s + SWR. ETag/304. Emits `_headers` (Netlify/Cloudflare Pages) and `vercel.json`; the API's local host applies the same policy. |
| `security.ts` | **Security** | Strict CSP computed from the *final* page (no `unsafe-inline` unless a page truly needs it), HSTS, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, COOP. |
| `rate-limiting.ts` | **Rate limiting** | (1) `RATE_LIMIT_PRESETS`: the API's per-IP limits come from here; (2) `createRateLimiter`: sliding-window limiter for non-API servers (the preview route uses it); (3) `createTokenBucket`: client-side limiter in the shared browser runtime. |
| `pagination.ts` | **Pagination** | `paginate` (clamps hostile input), `pageNumbers`, cursor helpers. Used at build time for static, crawlable pages (`/shop/page/2/`) **and** shipped to the browser, so both agree. |
| `client-runtime.ts` | **Resilience** | `window.SD` in the browser: `fetchJson` (timeout, exponential backoff + jitter, GET-only retries, **circuit breaker**), safe `localStorage`, debounce, the limiter and pagination above. Injected only on pages that run JS. |
| `performance.ts` | **Speed** | `loading="lazy"` / `decoding="async"` everywhere, `fetchpriority="high"` for the hero (`data-lcp`), safe HTML minification. |
| `seo.ts` | **SEO** | `<title>`, description, canonical, Open Graph/Twitter, JSON-LD, `sitemap.xml`, `robots.txt`, `noindex` for previews/cart/checkout. |

## How it is applied

```ts
import { buildSite } from '@website-platform/templates';

// production (deployment) – CDN + image resizing + canonical URLs
buildSite(siteData, {
  mode: 'production',
  siteUrl: 'https://acme.yourplatform.app',
  systemDesign: { cdn: { baseUrl: 'https://cdn.example.com', imageTransform: 'cloudflare' } },
});

// preview (dashboard) – same pipeline, links prefixed, noindex, no sitemap/headers
buildSite(siteData, { mode: 'preview', basePath: '/preview/<websiteId>/<token>' });
```

Environment variables (API): `CDN_BASE_URL`, `IMAGE_TRANSFORM` (`none|cloudflare|vercel`). Everything else is tuned
in `config.ts` — e.g. `pagination.pageSize`, `caching.*`, `rateLimit.client.*`, `resilience.*`.

## Where the other half lives (server side)

These pieces are consumed by the API so there is still a single source of truth:

* `RATE_LIMIT_PRESETS` → every `@Throttle` default and the env defaults in `apps/api/src/config/env.ts`.
* `cacheControlFor`, `etagFor`, `securityHeaders` → `apps/api/src/deployments/site-host.middleware.ts`
  (locally hosted sites get production-like caching, 304s, gzip and security headers).
* `createRateLimiter` → `apps/website-runtime` preview route.

## Using a CDN (30 seconds)

1. Deploy as usual (Vercel/Netlify/Cloudflare Pages already serve from an edge CDN with the generated headers).
2. For your own CDN (Cloudflare, Bunny, CloudFront…): create an **origin-pull** zone whose origin is the site, then set
   `CDN_BASE_URL=https://cdn.yourdomain.com` and redeploy. HTML stays on the site; every CSS/JS file is served from the CDN
   with `immutable` 1-year caching, and the CSP is updated to allow only that origin.
3. Optional image resizing at the edge: `IMAGE_TRANSFORM=cloudflare` (Cloudflare Images/"Polish") or `vercel`.

## Adding a template? You do nothing here

```ts
// templates/my-template/index.ts
export const myTemplate: TemplateModule = { definition, build(site, ctx) { return [/* TemplateFile[] */]; } };
```
Register it in `templates/modules.ts` + `templates/registry.ts`. Rules that make the pipeline work best:

* Write plain HTML with inline `<style>` / `<script>` — the pipeline extracts and fingerprints them.
* Prefix every internal link with `ctx.basePath` (preview support).
* Mark the hero image `data-lcp`; describe each page with `meta` (`title`, `description`, `image`, `jsonLd`, `noindex`).
* Never output secrets or tenant ids. Everything in `SiteData` is public by contract.

## Tests

`pnpm --filter @website-platform/templates test` — pagination edge cases, limiter behaviour, cache policy, CSP
computation, CDN/image rules, minifier safety, the browser runtime (retry/backoff/breaker executed in a VM), and a
parametrised test proving **every registered template** gets assets, CSP, SEO, sitemap and headers.

## Known limits (honest list)

* The Vercel `vercel.json` header rules and the CDN/image-transform URL formats follow the providers' documented
  formats but have not been exercised against live accounts.
* Server-side rate limiting is in-memory (per process). Use a shared store (Redis) when running several instances.
* No Brotli pre-compression yet (gzip is applied by the local host; real CDNs compress at the edge).
