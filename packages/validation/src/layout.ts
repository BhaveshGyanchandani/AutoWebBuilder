import { z } from 'zod';

/**
 * A page-builder document. Block types and every visual choice are closed lists, text is capped and
 * links/images are restricted to safe schemes; unknown properties are dropped.
 */
const short = z.string().max(300).default('');
const long = z.string().max(3000).default('');
const link = z.string().max(2048).regex(/^$|^(https?:\/\/|mailto:|tel:)\S+$|^\/(?!\/)\S*$/i, 'Use a web, email or phone link, or a page path like /contact/').default('');
const image = z.string().max(2048).regex(/^$|^(https?:\/\/|\/(?!\/))\S+$/i, 'Use an uploaded image or an http(s) link').default('');
const tone = z.enum(['plain', 'soft', 'brand', 'dark', 'own1', 'own2', 'own3']).default('plain');
const align = z.enum(['left', 'center', 'right']).default('left');
/** Keep in step with SHOP_KINDS and SCENE_NAMES in templates/storefront-kit/scenes.tsx (a test checks this). */
const art = z.enum(['bakery', 'instrument', 'general', 'cafe', 'fashion', 'flowers', 'restaurant', 'kitchen', 'grocery', 'organic', 'sweets', 'icecream', 'spices', 'electronics', 'furniture', 'decor', 'beauty', 'salon', 'barber', 'footwear', 'gym', 'yoga', 'pets', 'toys', 'pharmacy', 'clinic', 'crafts', 'stationery', 'books', 'sports', 'hardware', 'repair', 'auto', 'optical', 'photography', 'studio', 'education', 'hotel', 'travel', 'interior', 'realestate', 'events', 'consulting', 'nursery', 'ethnic', 'jewellery', 'none']).default('none');
const sceneName = z.enum(['hero', 'story', 'detail', 'item0', 'item1', 'item2', 'item3', 'item4', 'item5', 'item6', 'item7']);
/** Which drawing of that kind. Empty: the usual one for the block. */
const scene = sceneName.or(z.literal('')).optional();
const id = z.string().max(80);
const hex = z.string().regex(/^$|^#[0-9a-fA-F]{6}$/).optional();
const lookKey = z.string().max(20).optional();
/** Keys into the style library (templates/builder/looks.ts), which ignores any it does not have. */
const LOOK_KINDS = ['button', 'heading', 'text', 'label', 'card', 'product', 'category', 'image', 'gallery', 'review', 'price', 'faq', 'stat', 'steps', 'list', 'team', 'marquee', 'divider', 'section', 'form', 'header', 'footer'] as const;
const looks = z.object(Object.fromEntries(LOOK_KINDS.map((kind) => [kind, lookKey])) as Record<(typeof LOOK_KINDS)[number], typeof lookKey>).optional();
const word = z.string().max(12).optional();
const typeValue = z.object({ font: word, size: z.number().min(11).max(140).nullish(), weight: word, italic: word, case: word, spacing: word, line: word }).optional();
/** Keys into the lists in templates/builder/type.ts, which ignores any it does not have. */
const typeSet = z.object({ title: typeValue, head: typeValue, body: typeValue, button: typeValue }).optional();
const px = (max: number) => z.number().min(0).max(max).nullish();
/** The same limits are enforced again when the page is drawn (templates/builder/design.ts). */
const design = z
  .object({
    bg: hex, bg2: hex, color: hex, borderColor: hex, angle: px(360), overlay: px(90),
    image: image.optional(), align: z.enum(['', 'left', 'center', 'right']).optional(),
    padY: px(200), padX: px(120), marginY: px(160), minHeight: px(900), radius: px(80), borderWidth: px(16),
    width: z.enum(['', 'narrow', 'medium', 'wide']).optional(), shadow: z.enum(['', 'soft', 'strong']).optional(),
    hideOn: z.enum(['', 'phone', 'desktop']).optional(), animate: z.enum(['', 'fade', 'rise', 'zoom']).optional(), hover: z.enum(['', 'lift']).optional(),
    phonePad: px(120), phoneText: z.number().min(12).max(28).nullish(), css: z.string().max(1000).optional(),
    code: z.string().max(12_000).optional(),
    looks,
    type: typeSet,
  })
  .optional();

export interface LayoutBlock {
  type: string;
  props: Record<string, unknown>;
}

const blocks: z.ZodType<LayoutBlock[], z.ZodTypeDef, unknown> = z.lazy(() => z.array(block).max(40));
const of = <T extends string, S extends z.ZodRawShape>(type: T, shape: S) => z.object({ type: z.literal(type), props: z.object({ id, design, ...shape }) });

const block = z.lazy(() =>
  z.discriminatedUnion('type', [
    of('Hero', { eyebrow: short, title: short, text: long, buttonText: short, buttonLink: link, secondText: short, secondLink: link, image, art, scene, points: short, layout: z.enum(['split', 'centered', 'full', 'poster', 'editorial', 'bento', 'card', 'shelf', 'arch', 'stage', 'half', 'strip', 'finder', 'brief', 'quote', 'plate']).default('split'), tone }),
    of('Heading', { title: short, subtitle: short, size: z.enum(['hero', 'large', 'medium']).default('large'), align }),
    of('Text', { text: long, format: z.enum(['paragraph', 'quote', 'list']).default('paragraph'), size: z.enum(['normal', 'large']).default('normal'), align }),
    of('Button', { label: short, link, secondLabel: short, secondLink: link, variant: z.enum(['solid', 'outline', 'light']).default('solid'), align }),
    of('Image', { image, art, scene, alt: short, caption: short, shape: z.enum(['natural', 'wide', 'square', 'tall', 'circle']).default('natural'), width: z.enum(['small', 'medium', 'full']).default('full'), align }),
    of('Collage', { title: short, art, items: z.array(z.object({ image, alt: short })).max(12).default([]), layout: z.enum(['grid', 'feature', 'strip', 'bento']).default('grid'), columns: z.enum(['2', '3', '4']).default('3'), shape: z.enum(['square', 'wide', 'tall']).default('square'), gap: z.enum(['none', 'small', 'medium']).default('small') }),
    of('ImageText', { title: short, subtitle: short, text: long, image, art, scene, layout: z.enum(['side', 'overlap', 'wide', 'panel']).default('side'), imageSide: z.enum(['left', 'right']).default('left'), buttonText: short, buttonLink: link, tone }),
    of('Cards', { title: short, subtitle: short, layout: z.enum(['grid', 'rows', 'bento', 'split']).default('grid'), tone, items: z.array(z.object({ icon: z.string().max(20).default(''), title: short, text: long })).max(12).default([]) }),
    of('Reviews', { title: short, layout: z.enum(['grid', 'single', 'wall']).default('grid'), tone, items: z.array(z.object({ name: short, quote: long })).max(12).default([]) }),
    of('Faq', { title: short, subtitle: short, layout: z.enum(['centre', 'split']).default('centre'), tone, items: z.array(z.object({ question: short, answer: long })).max(12).default([]) }),
    of('PriceList', { title: short, subtitle: short, layout: z.enum(['rows', 'board', 'split']).default('rows'), tone, items: z.array(z.object({ name: short, note: short, price: short })).max(12).default([]) }),
    of('Hours', { title: short, subtitle: short, layout: z.enum(['rows', 'board', 'split']).default('rows'), tone, items: z.array(z.object({ day: short, time: short })).max(12).default([]) }),
    of('Team', { title: short, subtitle: short, layout: z.enum(['circles', 'cards', 'rows']).default('circles'), tone, items: z.array(z.object({ name: short, role: short, image })).max(12).default([]) }),
    of('Stats', { title: short, subtitle: short, layout: z.enum(['row', 'ledger', 'giant']).default('row'), tone, items: z.array(z.object({ value: short, label: short })).max(12).default([]) }),
    of('Steps', { title: short, subtitle: short, layout: z.enum(['grid', 'path', 'cards']).default('grid'), tone, items: z.array(z.object({ title: short, text: long })).max(12).default([]) }),
    of('Plans', { title: short, subtitle: short, layout: z.enum(['cards', 'spotlight', 'rows']).default('cards'), tone, items: z.array(z.object({ name: short, price: short, features: long, buttonText: short, buttonLink: link })).max(6).default([]) }),
    of('Marquee', { tone, items: z.array(z.object({ title: short })).max(12).default([]) }),
    of('ButtonRow', { align, content: blocks.default([]) }),
    of('Banner', { title: short, text: long, buttonText: short, buttonLink: link, layout: z.enum(['strip', 'picture', 'ticket', 'giant']).default('strip'), image, art, scene }),
    of('Showcase', { title: short, subtitle: short, layout: z.enum(['grid', 'mosaic', 'rows', 'slider', 'overlay']).default('grid'), tone, art, items: z.array(z.object({ image, scene, title: short, text: long, note: short, link })).max(12).default([]) }),
    of('Visit', { title: short, subtitle: short, text: long, tone, image, art, scene, items: z.array(z.object({ label: short, value: short })).max(12).default([]), buttonText: short, buttonLink: link }),
    of('Products', { title: short, subtitle: short, text: long, more: short, view: z.enum(['grid', 'slider', 'feature', 'list']).default('grid'), count: z.coerce.number().int().min(1).max(24).default(8), tone }),
    of('Categories', { title: short, subtitle: short, text: long, tone, view: z.enum(['tiles', 'circles', 'menu', 'mosaic', 'index', 'strip']).default('tiles') }),
    of('Section', { tone, padding: z.enum(['none', 'small', 'large']).default('large'), content: blocks.default([]) }),
    of('Columns', { columns: z.enum(['2', '3']).default('2'), valign: z.enum(['top', 'center']).default('top'), first: blocks.default([]), second: blocks.default([]), third: blocks.default([]) }),
    of('Spacer', { size: z.enum(['small', 'medium', 'large']).default('medium') }),
    of('Divider', {}),
  ]),
) as unknown as z.ZodType<LayoutBlock, z.ZodTypeDef, unknown>;

/** Whole-document limits: deeply nested or enormous pages are refused. */
export const layoutSchema = z
  .object({ content: blocks })
  .refine((d) => JSON.stringify(d).length <= 200_000, 'This page is too large to save')
  .refine((d) => depth(d.content) <= 5, 'Blocks are nested too deeply');

function depth(list: LayoutBlock[]): number {
  let max = 0;
  for (const b of list) {
    const inner = Object.values(b.props).filter((v): v is LayoutBlock[] => Array.isArray(v) && v.length > 0 && typeof (v[0] as LayoutBlock)?.type === 'string');
    max = Math.max(max, 1 + Math.max(0, ...inner.map(depth)));
  }
  return max;
}

/** The owner's own reusable designs. Each block is held to the same rules as a block on a page. */
export const saveSectionsSchema = z
  .object({ sections: z.array(z.object({ id: z.string().min(1).max(40), name: z.string().trim().min(1).max(60), block }).strict()).max(30) })
  .strict()
  .refine((d) => JSON.stringify(d).length <= 400_000, 'Your saved designs are too large. Remove one first.')
  .refine((d) => depth(d.sections.map((s) => s.block)) <= 5, 'Blocks are nested too deeply');
export type SaveSectionsInput = z.infer<typeof saveSectionsSchema>;

/** Addresses the shop already uses, which an added page may not take. */
const RESERVED = new Set(['home', 'index', 'product', 'product-detail', 'category', 'cart', 'checkout', 'service', 'gallery', 'contact', 'shop', 'about', 'assets', 'page', 'api', 'preview', 'notfound', '404']);
export const pageSlugSchema = z.string().min(1).max(40).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Use letters, numbers and dashes').refine((s) => !RESERVED.has(s), 'That page address is already used by your shop');

export const saveSiteSchema = z
  .object({
    pages: z.array(z.object({ slug: pageSlugSchema, title: z.string().trim().min(1).max(60), copyOf: z.union([z.literal('home'), pageSlugSchema]).optional() })).max(20).refine((list) => new Set(list.map((p) => p.slug)).size === list.length, 'Two pages have the same address'),
    menu: z.array(z.object({ path: z.string().max(45).regex(/^\/([a-z0-9-]+\/)?$/), label: z.string().trim().min(1).max(30), hidden: z.boolean().default(false) })).max(30),
  })
  .strict();
export type SaveSiteInput = z.infer<typeof saveSiteSchema>;

export const saveSettingsSchema = z
  .object({ title: z.string().trim().max(70), description: z.string().trim().max(160), whatsapp: z.string().regex(/^$|^\d{8,15}$/, 'Enter the number with its country code, digits only') })
  .strict();
export type SaveSettingsInput = z.infer<typeof saveSettingsSchema>;

const colour = z.string().regex(/^$|^#[0-9a-fA-F]{6}$/, 'Use a colour like #7a3e1d').default('');
const font = z.enum(['', 'classic', 'modern', 'friendly', 'elegant', 'typewriter', 'book', 'clean', 'humanist', 'geometric', 'condensed', 'poster', 'hand']).default('');
const part = z.object({ bg: colour, text: colour }).strict().optional();
/** Keep the names in step with PARTS in templates/theme/colours.ts (a test checks this). */
const parts = z.object({ announcement: part, header: part, button: part, banner: part, footer: part, own1: part, own2: part, own3: part }).strict().default({});
export const saveStyleSchema = z
  .object({ type: typeSet, looks, parts, primary: colour, accent: colour, bg: colour, ink: colour, headingFont: font, bodyFont: font, corners: z.enum(['', 'square', 'soft', 'round']).default(''), spacing: z.enum(['', 'compact', 'roomy']).default('') })
  .strict();
export type SaveStyleInput = z.infer<typeof saveStyleSchema>;

export const saveLayoutSchema = z.object({ layout: layoutSchema }).strict();
export type SaveLayoutInput = z.infer<typeof saveLayoutSchema>;
