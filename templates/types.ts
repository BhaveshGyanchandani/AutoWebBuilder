import type { TemplateDefinition, WebsiteConfig } from '@website-platform/template-contract';
import type { SystemDesignConfig } from './System_design_and_optimization/config';

/** Public, read-only product data baked into a published site (no stock counts, no cost data). */
export interface PublicProduct {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  sku: string;
  price: string;
  discountPrice: string | null;
  /** First image (kept for simple templates). */
  image: { url: string; alt?: string } | null;
  images: Array<{ url: string; alt?: string }>;
  category: { id: string; name: string; slug: string } | null;
  attributes: Record<string, string | number | boolean> | null;
  inStock: boolean;
  /** Coarse availability only: exact stock numbers are private. */
  stock: 'in' | 'low' | 'out';
  createdAt: string;
}

export interface PublicCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  count: number;
}

/** Everything a render needs. Contains public information only (docs/SECURITY.md "Deployment Security"). */
export interface SiteData {
  websiteId: string;
  config: WebsiteConfig;
  products: PublicProduct[];
  categories: PublicCategory[];
  /** Public API base used by the storefront script for checkout, e.g. https://api.example.com */
  apiUrl: string;
}

/** Kept for the single-page legacy renderer. */
export interface RenderOptions {
  pageSlug?: string;
  /** Preview pages are marked noindex and show a banner. */
  preview?: boolean;
}

// ---------------------------------------------------------------------------------------------
// Template module contract: what a template folder must provide. Everything else (CDN, caching,
// security headers, SEO, minification, pagination helpers, rate limiting, ...) is applied
// automatically by System_design_and_optimization when you call `buildSite`.
// ---------------------------------------------------------------------------------------------

export interface PageMeta {
  title: string;
  description?: string;
  /** Absolute-or-root-relative image for social cards. */
  image?: string;
  type?: 'website' | 'product';
  /** Page is excluded from the sitemap and gets `noindex` (cart, checkout, ...). */
  noindex?: boolean;
  /** schema.org objects, serialised as JSON-LD. */
  jsonLd?: Array<Record<string, unknown>>;
  /** Sitemap priority 0..1. */
  priority?: number;
  /** ISO date for <lastmod>. */
  lastmod?: string;
}

/** A file a template produces. `page` files are HTML documents; they flow through the whole pipeline. */
export interface TemplateFile {
  /** Relative POSIX path, e.g. "index.html", "shop/page/2/index.html", "assets/catalog.json". */
  path: string;
  content: string;
  kind: 'page' | 'data';
  meta?: PageMeta;
}

/** What the template receives when building. */
export interface BuildContext {
  mode: 'preview' | 'production';
  /** URL prefix for every internal link/asset: '' in production, '/preview/<id>/<token>' in preview. */
  basePath: string;
  /** Absolute site origin (production only), used for canonical URLs and the sitemap. */
  siteUrl?: string;
  sd: SystemDesignConfig;
}

export interface TemplateModule {
  definition: TemplateDefinition;
  /** Present when the home page can be edited in the drag-and-drop page builder. */
  builder?: import('./builder/server').BuilderSupport;
  /** Returns every file of the site (pages as HTML, plus optional data files). Must be deterministic. */
  build(site: SiteData, ctx: BuildContext): TemplateFile[];
}

/** A finished file, ready to deploy or to serve in preview. */
export interface SiteFile {
  path: string;
  content: string;
  contentType: string;
}

export interface BuildOptions {
  mode?: 'preview' | 'production';
  basePath?: string;
  siteUrl?: string;
  /** Overrides for System_design_and_optimization (cdn base URL, image transform, page size, ...). */
  systemDesign?: import('./System_design_and_optimization/config').SystemDesignOverrides;
}
