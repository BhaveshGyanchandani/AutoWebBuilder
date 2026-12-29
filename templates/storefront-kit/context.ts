import type { PageContentMap, TemplateDefinition } from '@website-platform/template-contract';
import type { BuildContext, PublicCategory, PublicProduct, SiteData } from '../types';

/** Where a template lists its products: e.g. '/shop/' or '/product/'. `page` is the content page that titles it. */
export interface Listing {
  path: string;
  page: string;
  label: string;
}

/** Stable 0-7 index for a string: picks placeholder artwork. Names of bakes get the matching drawing
 *  (0 loaf/guitar, 1 croissant/keys, 2 cupcake/drum, 3 cake/mic, 4 doughnut/amp, 5 cookie/violin,
 *  6 roll/headphones, 7 pie/horn); anything else is hashed.
 *  Stringified into the browser script too, so it must stay self-contained. */
export function phIndex(s: string): number {
  const words = [/loa[fv]|bread|sourdough|rye|brioche|focaccia|guitar|\bbass\b|ukulele/i, /croissant|pastr|keyboard|piano|synth/i, /cupcake|muffin|drum|cymbal|percussion|cajon|tabla/i, /cake|\bmic\b|microphone|vocal/i, /dough?nut|\bamps?\b|amplifier|speaker|studio monitor/i, /cookie|biscuit|brownie|treat|violin|viola|cello/i, /pretzel|cinnamon|bun\b|roll|headphone|mixer|interface/i, /\bpie|tart|danish|flute|\bsax|trumpet|clarinet|brass/i];
  for (let w = 0; w < words.length; w++) if (words[w]!.test(s)) return w;
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h % 8;
}

export interface Ctx {
  site: SiteData;
  build: BuildContext;
  currency: string;
  companyName: string;
  listing: Listing;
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

export function makeCtx(site: SiteData, build: BuildContext, definition: TemplateDefinition, listing: Listing): Ctx {
  const { config } = site;
  const defaults: Record<string, PageContentMap> = Object.fromEntries(definition.pages.map((p) => [p.pageType, p.defaultContent]));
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
    listing,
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
