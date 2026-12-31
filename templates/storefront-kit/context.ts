import type { PageContentMap, TemplateDefinition } from '@website-platform/template-contract';
import { artWords } from './art';
import type { BuildContext, PublicCategory, PublicProduct, SiteData } from '../types';

/** Where a template lists its products: e.g. '/shop/' or '/product/'. `page` is the content page that titles it. */
export interface Listing {
  path: string;
  page: string;
  label: string;
}

/** The few words that differ between a shop, a restaurant and a studio. */
export interface Words {
  /** All products / The whole menu / All services. */
  all: string;
  add: string;
  added: string;
  cart: string;
  search: string;
  /** One thing in the list, and several. */
  one: string;
  many: string;
  /** Said beside a thing that can be had now, and three short promises under it. */
  ready: string;
  assure: string[];
}
export const SHOP_WORDS: Words = { all: 'All products', add: 'Add to cart', added: 'Added to cart', cart: 'Your cart', search: 'Search products', one: 'product', many: 'products', ready: 'In stock and ready to ship', assure: ['Tracked delivery', 'Easy returns', 'Secure ordering'] };

/** What a design says about the business, besides its content. */
export interface CtxOptions {
  kind?: string;
  enquire?: string;
  words?: Partial<Words>;
  /** How the listing page lays things out. */
  view?: 'grid' | 'wide' | 'list';
  /** Adds the screen-reader heading between the page title and the cards. */
  tidy?: boolean;
}

/** Stable 0-7 index for a string: picks placeholder artwork. Names of bakes get the matching drawing
 *  (0 loaf/guitar, 1 croissant/keys, 2 cupcake/drum, 3 cake/mic, 4 doughnut/amp, 5 cookie/violin,
 *  6 roll/headphones, 7 pie/horn); anything else is hashed.
 *  A kind of business with its own drawings passes its own words instead.
 *  Stringified into the browser script too, so it must stay self-contained. */
export function phIndex(s: string, own?: string[]): number {
  if (own) for (let o = 0; o < own.length; o++) if (new RegExp('\\b(?:' + own[o]! + ')', 'i').test(s)) return o;
  const words = [/loa[fv]|bread|sourdough|rye|brioche|focaccia|guitar|\bbass\b|ukulele/i, /croissant|pastr|keyboard|piano|synth/i, /cupcake|muffin|drum|cymbal|percussion|cajon|tabla/i, /cake|\bmic\b|microphone|vocal/i, /dough?nut|\bamps?\b|amplifier|speaker|studio monitor/i, /cookie|biscuit|brownie|treat|violin|viola|cello/i, /pretzel|cinnamon|bun\b|roll|headphone|mixer|interface/i, /\bpie|tart|danish|flute|\bsax|trumpet|clarinet|brass/i];
  for (let w = 0; !own && w < words.length; w++) if (words[w]!.test(s)) return w;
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
  /** Picks the drawing for a name without a photo; unset for designs with the older drawings. */
  art?: string[];
  /** Set for service businesses: what they list is asked about, not put in a cart. The words on the button. */
  enquire?: string;
  words: Words;
  view: NonNullable<CtxOptions['view']>;
  tidy?: boolean;
  /** Raw value: customer content, else the template default. */
  get(page: string, section: string, field: string): unknown;
  text(page: string, section: string, field: string): string;
  list(page: string, section: string, field: string): Array<Record<string, unknown>>;
  /** The design's own list, whatever the owner has written since. */
  samples(page: string, section: string, field: string): Array<Record<string, unknown>>;
  media(page: string, section: string, field: string): { url: string; alt: string } | null;
  href(path: string): string;
  productHref(p: PublicProduct): string;
  categoryHref(c: PublicCategory): string;
  money(amount: string | number): string;
}

const safeUrl = (u: unknown): string | null => (typeof u === 'string' && /^(https?:\/\/|\/(?!\/))/i.test(u) ? u : null);

export function makeCtx(site: SiteData, build: BuildContext, definition: TemplateDefinition, listing: Listing, options: CtxOptions = {}): Ctx {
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
  // Rupees are written the way they are read: ₹1,80,000. Keep in step with money() in client.ts.
  const rupees = currency === 'INR' ? new Intl.NumberFormat('en-IN', { style: 'currency', currency, minimumFractionDigits: 0 }) : null;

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
    art: artWords(options.kind),
    enquire: options.enquire,
    words: { ...SHOP_WORDS, ...options.words },
    view: options.view ?? 'grid',
    tidy: options.tidy,
    get,
    text: (page, section, field) => {
      const v = get(page, section, field);
      return typeof v === 'string' ? sub(v) : '';
    },
    list: (page, section, field) => {
      const v = get(page, section, field);
      return Array.isArray(v) ? v.filter((i): i is Record<string, unknown> => !!i && typeof i === 'object') : [];
    },
    samples: (page, section, field) => {
      const v = defaults[page]?.[section]?.[field];
      return Array.isArray(v) ? (v as Array<Record<string, unknown>>) : [];
    },
    media: (page, section, field) => {
      const v = get(page, section, field) as { url?: unknown; alt?: unknown } | undefined;
      const url = safeUrl(v?.url);
      return url ? { url, alt: typeof v?.alt === 'string' ? v.alt : '' } : null;
    },
    href: (path) => `${build.basePath}${path.startsWith('/') ? path : `/${path}`}`,
    productHref: (p) => `${build.basePath}/product/${p.slug}/`,
    categoryHref: (c) => `${build.basePath}/category/${c.slug}/`,
    money: (a) => (rupees && Number.isInteger(Number(a)) ? rupees : fmt).format(Number(a)),
  };
}

/** Service businesses: the contact page, with the subject already filled in. */
export const enquireHref = (ctx: Ctx, p: { name: string }) => ctx.href(`/contact/?about=${encodeURIComponent(p.name)}`);

export const discountPercent = (p: PublicProduct): number | null =>
  p.discountPrice && Number(p.price) > 0 ? Math.round((1 - Number(p.discountPrice) / Number(p.price)) * 100) : null;

export const effectivePrice = (p: PublicProduct): string => p.discountPrice ?? p.price;

export const monogram = (name: string) => (name.trim()[0] ?? '·').toUpperCase();

export const cleanText = (s: string | null | undefined, max: number) =>
  (s ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
