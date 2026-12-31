/**
 * One finished website design: a kind of business, its words, its colours and type, and the order and
 * shape of its pages. studioTemplate() turns that into a complete template (home, listing, product or
 * service pages, about, gallery, contact, cart and checkout, builder support).
 */
import type { PageDefinition } from '@website-platform/template-contract';
import { builderCss, renderBlocks, type BlockData } from '../builder/blocks';
import { classicDefinition } from '../storefront-kit/classic-definition';
import { storeModule } from '../storefront-kit/build';
import { SHOP_WORDS, type Ctx, type Words } from '../storefront-kit/context';
import type { PublicCategory, PublicProduct } from '../types';
import { phCss, type NewArt } from '../storefront-kit/art';
import { sceneCss } from '../storefront-kit/scenes';
import { buildCss, resolveTheme, type Theme } from '../storefront-kit/theme';
import { COMMON } from '../theme/colours';
import { fontFace, fontStack, type WebFontName } from '../theme/fonts';
import type { TemplateFile, TemplateModule } from '../types';
import { CATEGORY_CSS, categoryPage, type CategoryLook } from './category';
import { composer, type Composer } from './home';
import { studioShell, type FooterStyle, type HeaderStyle } from './shell';
import { LEGAL_CSS, PLAIN_CSS, VARIANT_FOOTER_CSS, VARIANT_HEADER_CSS } from './variants';
import { aboutBlocks, ContactPage, GalleryPage, type AboutStyle, type ContactStyle, type GalleryStyle } from './pages';
import { CARD_CSS, shellCss, type CardStyle } from './css';

/** [title, words] and the like, so that a design's copy reads as copy. */
export interface DesignCopy {
  announcement: string;
  footer: string;
  hero: { eyebrow?: string; title: string; text: string; button: string; second?: string };
  categories: [string, string];
  featured: [string, string];
  /** [title, words, icon] */
  reasons: { title: string; items: Array<[string, string, string]> };
  promo: [string, string, string];
  reviews: { title: string; items: Array<[string, string]> };
  faq: { title: string; items: Array<[string, string]> };
  /** The page that lists everything. */
  listing: [string, string];
  about: [string, string];
  story: [string, string];
  values: Array<[string, string]>;
  contact: [string, string];
  hours: string;
  /** Delivery or booking, then returns or cancellations. */
  policies: [string, string];
  /** Heading, words and what each picture shows. Leave out for no gallery page. */
  gallery?: [string, string, string[]];
}

/** A page beyond the usual set: prices, questions, privacy, terms. */
export interface ExtraPage {
  slug: string;
  title: string;
  /** Shown in the header menu, under this name. */
  menu?: string;
  /** Linked from the foot of every page, beside the copyright line. */
  legal?: boolean;
  intro: string;
  /** [heading, words]: the owner can edit these in the dashboard. */
  sections?: Array<[string, string]>;
  blocks?(h: Composer, ctx: Ctx): BlockData[];
}

export interface StudioDesign {
  /** Headings inside extra pages follow the page title as h2, not h3. */
  outline?: boolean;
  /** No drawings anywhere: pictures appear only where there is a real one. */
  plain?: boolean;
  pages?: ExtraPage[];
  /** Replaces the usual About page. */
  aboutPage?(h: Composer, ctx: Ctx): BlockData[];
  /** Files shipped with the design, such as sample photographs. */
  assets?: TemplateFile[];
  id: string;
  name: string;
  description: string;
  version?: string;
  kind: NewArt;
  schemaType?: string;
  /** Menu label of the page that lists what is on offer. */
  listing: string;
  /** Service businesses: the words on the button that asks about something. */
  enquire?: string;
  words?: Partial<Words>;
  galleryLabel?: string;
  theme: Partial<Theme> & { primary: string; accent: string; bg: string; ink: string };
  /** The accent when it is used for words on the page background, if the accent itself is too pale. */
  accentInk?: string;
  /** Light words on a dark page. */
  night?: boolean;
  head: WebFontName;
  body?: WebFontName;
  header: HeaderStyle;
  footer: FooterStyle;
  card: CardStyle;
  /** How the listing page lays things out. */
  view?: 'grid' | 'wide' | 'list';
  contact: ContactStyle;
  /** Category pages of the design's own, instead of the filtered listing. */
  category?: CategoryLook;
  about: AboutStyle;
  gallery?: GalleryStyle;
  css: string;
  copy: DesignCopy;
  home(h: Composer): Array<BlockData | null>;
}

export const SERVICE_WORDS: Words = { ...SHOP_WORDS, all: 'All services', search: 'Search services', one: 'service', many: 'services', ready: 'Available', assure: ['A person replies', 'Clear price first', 'No payment online'] };

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => { const c = parseInt(hex.slice(i, i + 2), 16) / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contrast = (a: string, b: string) => { const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p) as [number, number]; return (x + 0.05) / (y + 0.05); };
/** Black or white, whichever reads better on a colour. */
export const wordsOn = (hex: string) => (contrast(hex, '#ffffff') >= contrast(hex, '#17140f') ? '#ffffff' : '#17140f');

function definitionOf(d: StudioDesign) {
  const c = d.copy;
  const pairs = (list: Array<[string, string]>) => list.map(([title, description]) => ({ title, description }));
  const definition = classicDefinition(
    { id: d.id, name: d.name, category: 'ecommerce', version: d.version ?? '1.0.0', description: d.description, features: d.enquire ? ['services', 'enquiries', 'categories', 'search', 'page builder', 'seo'] : ['products', 'categories', 'search', 'filters', 'cart', 'checkout', 'page builder', 'seo'] },
    {
      global: {
        announcement: { text: c.announcement },
        footer: { description: c.footer },
        policies: { shipping: c.policies[0], returns: c.policies[1] },
      },
      home: {
        hero: { eyebrow: c.hero.eyebrow ?? '', title: c.hero.title, description: c.hero.text, buttonText: c.hero.button, secondaryButtonText: c.hero.second ?? '' },
        categories: { title: c.categories[0], description: c.categories[1] },
        featuredProducts: { title: c.featured[0], description: c.featured[1] },
        benefits: { title: c.reasons.title, items: c.reasons.items.map(([title, description, icon]) => ({ title, description, icon })) },
        promo: { title: c.promo[0], description: c.promo[1], buttonText: c.promo[2] },
        testimonials: { title: c.reviews.title, items: c.reviews.items.map(([name, quote]) => ({ name, role: '', quote })) },
        faq: { title: c.faq.title, items: c.faq.items.map(([question, answer]) => ({ question, answer })) },
      },
      shop: { header: { title: c.listing[0], description: c.listing[1] } },
      about: { hero: { title: c.about[0], description: c.about[1] }, story: { title: c.story[0], description: c.story[1] }, values: { title: 'What we hold to', items: pairs(c.values) } },
      contact: { header: { title: c.contact[0], description: c.contact[1] }, details: { hours: c.hours } },
    },
  );
  const pages = definition.pages.map((p): PageDefinition => (p.pageType === 'shop' ? { ...p, name: d.listing } : p));
  if (c.gallery) {
    const [title, description, photos] = c.gallery;
    pages.splice(3, 0, {
      pageType: 'gallery',
      name: d.galleryLabel ?? 'Gallery',
      schema: { page: 'gallery', sections: { header: { title: 'string', description: 'string' }, photos: { items: 'array' } } },
      hints: { 'photos.items': 'Up to 9 objects: {"title"}; a short caption each. Never invent picture addresses.' },
      defaultContent: { header: { title, description }, photos: { items: photos.map((t) => ({ title: t, url: '' })) } },
    });
  }
  for (const p of d.pages ?? []) {
    pages.push({
      pageType: p.slug,
      name: p.title,
      schema: { page: p.slug, sections: { header: { title: 'string', description: 'string' }, body: { items: 'array' } } },
      hints: { 'body.items': 'Objects: {"title","text"}; plain headings and short paragraphs.' },
      defaultContent: { header: { title: p.title, description: p.intro }, body: { items: (p.sections ?? []).map(([title, text]) => ({ title, text })) } },
    });
  }
  return { ...definition, pages };
}

/** An extra page: its title, the owner's headed paragraphs, then the design's own blocks. */
function extraBlocks(p: ExtraPage, h: Composer, ctx: Ctx, outline = false): BlockData[] {
  const items = ctx.list(p.slug, 'body', 'items');
  return [
    h.b('Section', { tone: 'plain', padding: 'small', content: [
      h.b('Heading', { title: ctx.text(p.slug, 'header', 'title'), size: 'hero', align: 'left' }),
      h.b('Text', { text: ctx.text(p.slug, 'header', 'description'), format: 'paragraph', size: 'large', align: 'left' }),
      ...items.flatMap((i) => [
        h.b('Heading', { title: String(i.title ?? ''), size: outline ? 'large' : 'medium', align: 'left' }),
        h.b('Text', { text: String(i.text ?? ''), format: 'paragraph', size: 'normal', align: 'left' }),
      ]),
    ] }),
    ...(p.blocks?.(h, ctx) ?? []),
  ];
}

export function studioTemplate(d: StudioDesign): TemplateModule & { design: StudioDesign } {
  const definition = definitionOf(d);
  const path = d.enquire ? '/service/' : '/shop/';
  const gallery = d.copy.gallery;
  const extra = d.pages ?? [];
  const art = d.plain || d.assets ? 'none' : d.kind;
  const nav: Array<[string, string, string]> = [['home', '/', 'Home'], ['shop', path, d.listing], ...(gallery ? [['gallery', '/gallery/', d.galleryLabel ?? 'Gallery'] as [string, string, string]] : []), ...extra.filter((p) => p.menu).map((p): [string, string, string] => [p.slug, `/${p.slug}/`, p.menu!]), ['about', '/about/', 'About'], ['contact', '/contact/', 'Contact']];
  const legal = extra.filter((p) => p.legal).map((p): [string, string] => [`/${p.slug}/`, p.title]);
  const variantCss = [VARIANT_HEADER_CSS[d.header], VARIANT_FOOTER_CSS[d.footer], legal.length ? LEGAL_CSS : '', d.plain ? PLAIN_CSS : '', d.category ? CATEGORY_CSS : ''].filter(Boolean).join('\n');

  const module = storeModule({
    definition,
    listing: { path, page: 'shop', label: d.listing },
    schemaType: d.schemaType ?? (d.enquire ? 'LocalBusiness' : 'Store'),
    kind: d.kind,
    options: { kind: d.kind, enquire: d.enquire, words: { ...(d.enquire ? SERVICE_WORDS : {}), ...d.words }, view: d.view, tidy: !!(d.plain || d.assets) },
    assets: d.assets,
    nav,
    builderLayout: (ctx) => ({ content: d.home(composer(ctx, d.kind, art)).filter((b) => b !== null) }),
    publishLayout: true,
    style: (custom) => {
      const theme = resolveTheme(custom, { ...d.theme, heading: fontStack(d.head), ...(d.body ? { font: fontStack(d.body) } : {}) });
      const fonts = [...new Set([d.head, ...(d.body ? [d.body] : [])])].map(fontFace).join('');
      // An owner's own accent also colours small words, where the design had a darker one for them.
      const own = theme.accent !== d.theme.accent;
      const tokens = `:root{--accent-ink:${own ? 'var(--accent)' : d.accentInk ?? 'var(--accent)'};--on-accent:${wordsOn(theme.accent)};--on-primary:${wordsOn(theme.primary)};--button-text:var(--on-primary);--announcement-text:var(--on-primary);--banner-text:var(--on-primary);--own2-text:var(--on-accent)${d.night ? ';color-scheme:dark' : ''}}`;
      const drawings = phCss(d.kind, { primary: theme.primary, accent: theme.accent, dark: theme.dark ?? COMMON.dark });
      return { css: [fonts, buildCss(theme), sceneCss, drawings, builderCss, tokens, shellCss, CARD_CSS[d.card], d.night ? nightCss : '', ...(variantCss ? [variantCss] : []), d.css].join('\n'), themeColor: theme.primary };
    },
    layout: studioShell(d.header, d.footer, legal),
    home: () => null,
    ...(d.category ? { category: categoryPage(d.category) } : {}),
    contact: (ctx) => ContactPage({ ctx, kind: d.kind, look: d.contact }),
    pages: [
      { slug: 'about', title: 'About', description: (ctx) => ctx.text('about', 'hero', 'description'), render: (ctx, data) => renderBlocks({ content: d.aboutPage ? d.aboutPage(composer(ctx, d.kind, art), ctx) : aboutBlocks(ctx, d.kind, d.about) }, { ctx, products: data.products, categories: data.categories }) },
      ...extra.map((p) => ({ slug: p.slug, title: p.title, yields: true, description: (ctx: Ctx) => ctx.text(p.slug, 'header', 'description'), render: (ctx: Ctx, data: { products: PublicProduct[]; categories: PublicCategory[] }) => renderBlocks({ content: extraBlocks(p, composer(ctx, d.kind, art), ctx, d.outline) }, { ctx, products: data.products, categories: data.categories }) })),
      ...(gallery ? [{ slug: 'gallery', title: d.galleryLabel ?? 'Gallery', description: (ctx: Parameters<typeof composer>[0]) => ctx.text('gallery', 'header', 'description'), render: (ctx: Parameters<typeof composer>[0], data: Parameters<typeof GalleryPage>[0]['data']) => GalleryPage({ ctx, data, kind: d.kind, look: d.gallery ?? 'masonry' }) }] : []),
    ],
  });
  // The design itself is kept so that another edition can be built from it.
  return Object.assign(module, { design: d });
}

/** What changes when the page itself is dark. */
const nightCss = `
.btn.light,.badge.out,.toast{color:#17140f}.badge{background:var(--surface);color:var(--ink)}.toast{background:var(--ink)}
.btn.ghost{border-color:color-mix(in srgb,var(--ink) 40%,transparent)}
.stock{color:#7fd6a2}.stock.low{color:#f0c261}.stock.out,.form-msg{color:#ff9a8d}.form-msg.ok{color:#7fd6a2}
`;
