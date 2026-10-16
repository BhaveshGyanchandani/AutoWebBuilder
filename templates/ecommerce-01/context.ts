import type { PageContentMap } from '@website-platform/template-contract';
import type { BuildContext, PublicCategory, PublicProduct, SiteData } from '../types';
import { ecommerce01Definition } from './definition';

const defaults: Record<string, PageContentMap> = Object.fromEntries(
  ecommerce01Definition.pages.map((p) => [p.pageType, p.defaultContent]),
);

/** Stable 0-7 index for a string: picks a placeholder palette. Stringified into the browser script too. */
export function phIndex(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h % 8;
}

export interface Ctx {
  site: SiteData;
  build: BuildContext;
  currency: string;
  companyName: string;
  /** Raw value: customer content, else the template default. */
  get(page: string, section: string, field: string): unknown;
  text(page: string, section: string, field: string): string;
  list(page: string, section: string, field: string): Array<Record<string, unknown>>;
  media(page: string, section: string, field: string): { url: string; alt: string } | null;
  href(path: string): string;
  productHref(p: PublicProduct): string;
  categoryHref(c: PublicCategory): string;
  money(amount: string | number): string;
}

const safeUrl = (u: unknown): string | null => (typeof u === 'string' && /^(https?:\/\/|\/(?!\/))/i.test(u) ? u : null);

export function makeCtx(site: SiteData, build: BuildContext): Ctx {
  const { config } = site;
  const currency = config.currency ?? 'USD';
  const fmt = (() => {
    try {
      return new Intl.NumberFormat('en', { style: 'currency', currency });
    } catch {
      return new Intl.NumberFormat('en', { style: 'currency', currency: 'USD' });
    }
  })();

  const get: Ctx['get'] = (page, section, field) => {
    const own = config.content[page]?.[section]?.[field];
    return own !== undefined ? own : defaults[page]?.[section]?.[field];
  };
  const sub = (s: string) => s.replace(/\{\{company\}\}/g, config.companyName);

  return {
    site,
    build,
    currency,
    companyName: config.companyName,
    get,
    text: (page, section, field) => {
      const v = get(page, section, field);
      return typeof v === 'string' ? sub(v) : '';
    },
    list: (page, section, field) => {
      const v = get(page, section, field);
      return Array.isArray(v) ? v.filter((i): i is Record<string, unknown> => !!i && typeof i === 'object') : [];
    },
    media: (page, section, field) => {
      const v = get(page, section, field) as { url?: unknown; alt?: unknown } | undefined;
      const url = safeUrl(v?.url);
      return url ? { url, alt: typeof v?.alt === 'string' ? v.alt : '' } : null;
    },
    href: (path) => `${build.basePath}${path.startsWith('/') ? path : `/${path}`}`,
    productHref: (p) => `${build.basePath}/product/${p.slug}/`,
    categoryHref: (c) => `${build.basePath}/category/${c.slug}/`,
    money: (a) => fmt.format(Number(a)),
  };
}

export const discountPercent = (p: PublicProduct): number | null =>
  p.discountPrice && Number(p.price) > 0 ? Math.round((1 - Number(p.discountPrice) / Number(p.price)) * 100) : null;

export const effectivePrice = (p: PublicProduct): string => p.discountPrice ?? p.price;

export const monogram = (name: string) => (name.trim()[0] ?? '·').toUpperCase();

export const cleanText = (s: string | null | undefined, max: number) =>
  (s ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
