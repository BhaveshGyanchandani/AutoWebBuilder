/**
 * One place that controls every cross-cutting optimisation. Templates never read this directly
 * (except for `pagination.pageSize`, which the build context hands them); the pipeline applies
 * the rest to every template automatically.
 *
 * Override per deployment via `buildSite(site, { systemDesign: { ... } })`; the API maps the
 * CDN_BASE_URL / IMAGE_TRANSFORM environment variables onto it.
 */
export interface SystemDesignConfig {
  cdn: {
    /** e.g. "https://cdn.example.com". When set, fingerprinted assets are referenced from there. */
    baseUrl: string | null;
    /** Resize/convert images at the CDN edge. "none" leaves image URLs untouched. */
    imageTransform: 'none' | 'cloudflare' | 'vercel';
    /** Widths used for `srcset` when an image transform is enabled. */
    imageWidths: number[];
  };
  caching: {
    /** Browsers always revalidate HTML so a redeploy shows immediately... */
    htmlBrowserMaxAge: number;
    /** ...while the CDN/edge may serve it for this long (seconds)... */
    htmlEdgeMaxAge: number;
    /** ...and keep serving a stale copy while refreshing in the background. */
    htmlStaleWhileRevalidate: number;
    /** Fingerprinted CSS/JS never change: cache for a year, immutable. */
    assetMaxAge: number;
    dataEdgeMaxAge: number;
    dataStaleWhileRevalidate: number;
  };
  security: {
    csp: boolean;
    hsts: boolean;
  };
  performance: {
    minifyHtml: boolean;
    minifyCss: boolean;
    minifyJs: boolean;
    /** Move inline <style>/<script> into fingerprinted files so they cache across pages. */
    extractInlineAssets: boolean;
    lazyImages: boolean;
    /** Extra origins to preconnect to (the API origin and CDN are added automatically). */
    preconnect: string[];
  };
  seo: {
    sitemap: boolean;
    robots: boolean;
    openGraph: boolean;
    jsonLd: boolean;
  };
  pagination: {
    /** Default page size for static (crawlable) listing pages and the client-side grid. */
    pageSize: number;
    /** Hard ceiling for any page size a client may request. */
    maxPageSize: number;
  };
  rateLimit: {
    client: {
      /** Cart actions (add/remove/qty) allowed per window per browser. */
      cartActions: number;
      windowMs: number;
      /** Minimum gap between checkout submissions. */
      checkoutCooldownMs: number;
    };
  };
  resilience: {
    fetchTimeoutMs: number;
    fetchRetries: number;
    backoffBaseMs: number;
    /** After this many consecutive failures, stop calling the API for `breakerCooldownMs`. */
    breakerThreshold: number;
    breakerCooldownMs: number;
  };
}

export type DeepPartial<T> = { [K in keyof T]?: T[K] extends object ? (T[K] extends unknown[] ? T[K] : DeepPartial<T[K]>) : T[K] };
export type SystemDesignOverrides = DeepPartial<SystemDesignConfig>;

export const DEFAULT_SYSTEM_DESIGN: SystemDesignConfig = {
  cdn: { baseUrl: null, imageTransform: 'none', imageWidths: [320, 640, 960, 1280] },
  caching: {
    htmlBrowserMaxAge: 0,
    htmlEdgeMaxAge: 300,
    htmlStaleWhileRevalidate: 86_400,
    assetMaxAge: 31_536_000,
    dataEdgeMaxAge: 60,
    dataStaleWhileRevalidate: 600,
  },
  security: { csp: true, hsts: true },
  performance: {
    minifyHtml: true,
    minifyCss: true,
    minifyJs: true,
    extractInlineAssets: true,
    lazyImages: true,
    preconnect: [],
  },
  seo: { sitemap: true, robots: true, openGraph: true, jsonLd: true },
  pagination: { pageSize: 12, maxPageSize: 48 },
  rateLimit: { client: { cartActions: 40, windowMs: 10_000, checkoutCooldownMs: 3_000 } },
  resilience: { fetchTimeoutMs: 8_000, fetchRetries: 2, backoffBaseMs: 300, breakerThreshold: 4, breakerCooldownMs: 15_000 },
};

function merge<T>(base: T, over: unknown): T {
  if (over === undefined || over === null) return base;
  if (typeof base !== 'object' || base === null || Array.isArray(base)) return over as T;
  const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const [k, v] of Object.entries(over as Record<string, unknown>)) {
    if (v !== undefined) out[k] = merge((base as Record<string, unknown>)[k], v);
  }
  return out as T;
}

export function resolveSystemDesign(overrides?: SystemDesignOverrides): SystemDesignConfig {
  const cfg = merge(DEFAULT_SYSTEM_DESIGN, overrides);
  // Guard rails: bad overrides must never produce an unsafe or broken site.
  cfg.pagination.pageSize = Math.min(Math.max(1, Math.floor(cfg.pagination.pageSize)), cfg.pagination.maxPageSize);
  if (cfg.cdn.baseUrl) cfg.cdn.baseUrl = cfg.cdn.baseUrl.replace(/\/+$/, '');
  return cfg;
}
