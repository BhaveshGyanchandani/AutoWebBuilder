/**
 * Writes a home page as builder blocks. Words the owner can edit in the dashboard (headline, reasons,
 * reviews, questions...) are read from the shop's content; the rest is each design's own starting copy,
 * which becomes editable the moment the page is opened in the page builder.
 */
import type { BlockData } from '../builder/blocks';
import type { Ctx } from '../storefront-kit/context';
import type { SceneName, ShopKind } from '../storefront-kit/scenes';

type Tone = 'plain' | 'soft' | 'brand' | 'dark' | 'own1' | 'own2' | 'own3';
type HeroLayout = 'split' | 'centered' | 'full' | 'poster' | 'editorial' | 'bento' | 'card' | 'shelf' | 'arch' | 'stage' | 'half' | 'strip' | 'finder' | 'brief' | 'quote' | 'plate';
/** True when a published site still has the design's own sample reviews. */
const sample = (ctx: Ctx) => {
  const items = ctx.list('home', 'testimonials', 'items');
  if (!items.length) return true;
  if (ctx.build.mode === 'preview') return false;
  const samples = ctx.samples('home', 'testimonials', 'items');
  return JSON.stringify(items.map((i) => [i.name, i.quote])) === JSON.stringify(samples.map((i) => [i.name, i.quote]));
};

type Pairs = Array<[string, string]>;

const str = (v: unknown) => (typeof v === 'string' ? v : '');

/** art: which drawings the blocks use. 'none' for designs that show only real pictures. */
export function composer(ctx: Ctx, kind: ShopKind, art: ShopKind | 'none' = kind) {
  let n = 0;
  const b = (type: string, props: Record<string, unknown>): BlockData => ({ type, props: { id: `${type}-${++n}`, ...props } });
  const t = (section: string, field: string, page = 'home') => ctx.text(page, section, field);
  // The content editor accepts any fields, so {{company}} may sit inside a list too.
  const said = (v: unknown) => str(v).replace(/\{\{company\}\}/g, ctx.companyName);
  const shop = ctx.listing.path;
  const heading = (title: string) => { const [first = '', small = ''] = title.split('|'); return { title: first.trim(), subtitle: small.trim() }; };

  return {
    b,
    hero: (layout: HeroLayout, o: { tone?: Tone; scene?: SceneName; points?: string[]; to?: string; second?: string; image?: string; buttonText?: string; secondText?: string } = {}) =>
      b('Hero', {
        eyebrow: t('hero', 'eyebrow'), title: t('hero', 'title'), text: t('hero', 'description'),
        buttonText: o.buttonText ?? t('hero', 'buttonText'), buttonLink: o.to ?? shop, secondText: o.secondText ?? t('hero', 'secondaryButtonText'), secondLink: o.second ?? '/contact/',
        image: ctx.media('home', 'hero', 'image')?.url ?? o.image ?? '', art, scene: o.scene ?? 'hero', layout, tone: o.tone ?? 'plain', points: (o.points ?? []).join('\n'),
      }),
    /** The four reasons. */
    reasons: (layout: 'grid' | 'rows' | 'bento' | 'split' = 'grid', tone: Tone = 'plain') =>
      b('Cards', { title: t('benefits', 'title'), subtitle: '', layout, tone, items: ctx.list('home', 'benefits', 'items').map((i) => ({ icon: str(i.icon), title: said(i.title), text: said(i.description) })) }),
    products: (view: 'grid' | 'slider' | 'feature' | 'list' = 'grid', count = 8, tone: Tone = 'plain', title = '') =>
      b('Products', { ...(title ? { ...heading(title), text: '' } : { title: t('featuredProducts', 'title'), subtitle: '', text: t('featuredProducts', 'description') }), view, count, tone, more: ctx.words.all }),
    categories: (view: 'tiles' | 'circles' | 'menu' | 'mosaic' | 'index' | 'strip' = 'tiles', tone: Tone = 'plain') =>
      b('Categories', { title: t('categories', 'title'), subtitle: '', text: t('categories', 'description'), view, tone }),
    promo: (layout: 'strip' | 'picture' | 'ticket' | 'giant' = 'strip', o: { to?: string; scene?: SceneName } = {}) =>
      b('Banner', { title: t('promo', 'title'), text: t('promo', 'description'), buttonText: t('promo', 'buttonText'), buttonLink: o.to ?? '/contact/', layout, image: '', art, scene: o.scene ?? 'detail' }),
    /** Sample reviews show the place in a preview, but are never published as if customers had written them. */
    reviews: (layout: 'grid' | 'single' | 'wall' = 'grid', tone: Tone = 'plain') =>
      sample(ctx) ? null : b('Reviews', { title: t('testimonials', 'title'), layout, tone, items: ctx.list('home', 'testimonials', 'items').map((i) => ({ name: said(i.name), quote: said(i.quote) })) }),
    faq: (layout: 'centre' | 'split' = 'split', tone: Tone = 'plain') =>
      b('Faq', { title: t('faq', 'title'), subtitle: '', layout, tone, items: ctx.list('home', 'faq', 'items').map((i) => ({ question: said(i.question), answer: said(i.answer) })) }),
    /** Our story, from the About page. */
    story: (layout: 'side' | 'overlap' | 'wide' | 'panel' = 'side', imageSide: 'left' | 'right' = 'left', tone: Tone = 'plain', scene: SceneName = 'story') =>
      b('ImageText', { title: t('story', 'title', 'about'), subtitle: '', text: t('story', 'description', 'about').split(/\n{2,}/)[0] ?? '', image: ctx.media('about', 'hero', 'image')?.url ?? '', art, scene, imageSide, layout, tone, buttonText: 'More about us', buttonLink: '/about/' }),
    /** A picture with words of its own. */
    feature: (title: string, text: string, o: { layout?: 'side' | 'overlap' | 'wide' | 'panel'; side?: 'left' | 'right'; tone?: Tone; scene?: SceneName; button?: string; to?: string; image?: string } = {}) =>
      b('ImageText', { ...heading(title), text, image: o.image ?? '', art, scene: o.scene ?? 'detail', imageSide: o.side ?? 'left', layout: o.layout ?? 'side', tone: o.tone ?? 'plain', buttonText: o.button ?? '', buttonLink: o.to ?? shop }),
    stats: (layout: 'row' | 'ledger' | 'giant', tone: Tone, items: Pairs, title = '') => b('Stats', { ...heading(title), layout, tone, items: items.map(([value, label]) => ({ value, label })) }),
    steps: (layout: 'grid' | 'path' | 'cards', tone: Tone, title: string, items: Pairs) => b('Steps', { ...heading(title), layout, tone, items: items.map(([a, text]) => ({ title: a, text })) }),
    plans: (layout: 'cards' | 'spotlight' | 'rows', tone: Tone, title: string, items: Array<[string, string, string]>, button = 'Ask about this') =>
      b('Plans', { ...heading(title), layout, tone, items: items.map(([name, price, features]) => ({ name, price, features: features.split('; ').join('\n'), buttonText: button, buttonLink: `/contact/?about=${encodeURIComponent(name)}` })) }),
    prices: (layout: 'rows' | 'board' | 'split', tone: Tone, title: string, items: Array<[string, string, string]>) => b('PriceList', { ...heading(title), layout, tone, items: items.map(([name, note, price]) => ({ name, note, price })) }),
    hours: (layout: 'rows' | 'board' | 'split', tone: Tone, title: string, items: Pairs) => b('Hours', { ...heading(title), layout, tone, items: items.map(([day, time]) => ({ day, time })) }),
    team: (layout: 'circles' | 'cards' | 'rows', tone: Tone, title: string, items: Pairs) => b('Team', { ...heading(title), layout, tone, items: items.map(([name, role]) => ({ name, role, image: '' })) }),
    /** Pictures with a few words each: [title, words, small line, drawing]. */
    show: (layout: 'grid' | 'mosaic' | 'rows' | 'slider' | 'overlay', tone: Tone, title: string, items: Array<[string, string, string?, SceneName?, string?]>, link = shop) =>
      b('Showcase', { ...heading(title), layout, tone, art, items: items.map(([a, text, note = '', scene = '', image = '']) => ({ image, scene, title: a, text, note, link })) }),
    visit: (tone: Tone, title: string, text: string, items: Pairs, o: { scene?: SceneName; button?: string; image?: string } = {}) =>
      b('Visit', { ...heading(title), text, tone, image: o.image ?? '', art, scene: o.scene ?? 'detail', items: items.map(([label, value]) => ({ label, value })), buttonText: o.button ?? 'Contact us', buttonLink: '/contact/' }),
    pictures: (layout: 'grid' | 'feature' | 'strip' | 'bento', title = '', o: { columns?: '2' | '3' | '4'; shape?: 'square' | 'wide' | 'tall'; gap?: 'none' | 'small' | 'medium' } = {}) =>
      b('Collage', { title, items: [], art, layout, columns: o.columns ?? '4', shape: o.shape ?? 'square', gap: o.gap ?? 'small' }),
    moving: (tone: Tone, words: string[]) => b('Marquee', { tone, items: words.map((title) => ({ title })) }),
    words: (text: string, tone: Tone = 'plain') => b('Section', { tone, padding: 'large', content: [b('Text', { text, format: 'paragraph', size: 'large', align: 'left' })] }),
  };
}
export type Composer = ReturnType<typeof composer>;
