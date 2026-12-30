import type { ShopKind } from '../storefront-kit/scenes';
import type { Ctx } from '../storefront-kit/context';
import type { BlockData, LayoutDocument } from './blocks';

/**
 * The starting document for a home page: the current design and the owner's current words,
 * turned into blocks, so opening the builder for the first time changes nothing visible.
 */
export function bakeryHomeLayout(ctx: Ctx, look: 'warm' | 'pastel' | 'rustic' = 'warm'): LayoutDocument {
  const t = (section: string, field: string) => ctx.text('home', section, field);
  const url = (section: string) => ctx.media('home', section, 'image')?.url ?? '';
  let n = 0;
  const block = (type: string, props: Record<string, unknown>): BlockData => ({ type, props: { id: `${type}-${++n}`, ...props } });
  const hero = block('Hero', {
    eyebrow: t('hero', 'eyebrow'), title: t('hero', 'title'), text: t('hero', 'description'),
    buttonText: t('hero', 'buttonText'), buttonLink: ctx.listing.path,
    secondText: t('hero', 'secondaryButtonText'), secondLink: '/service/',
    image: url('hero'), art: 'bakery', layout: look === 'warm' ? 'split' : 'centered', tone: 'plain',
  });
  const categories = block('Categories', {
    title: t('categories', 'title'), text: t('categories', 'description'), tone: look === 'rustic' ? 'soft' : 'plain',
    view: look === 'pastel' ? 'circles' : look === 'rustic' ? 'menu' : 'tiles',
  });
  const products = block('Products', { title: t('featured', 'title'), text: t('featured', 'description'), count: look === 'rustic' ? 4 : 8, tone: look === 'rustic' ? 'plain' : 'soft' });
  const cards = block('Cards', {
    title: t('highlights', 'title'), subtitle: '', tone: 'plain',
    items: ctx.list('home', 'highlights', 'items').map((i) => ({ icon: String(i.icon ?? ''), title: String(i.title ?? ''), text: String(i.description ?? '') })),
  });
  const story = block('ImageText', {
    title: t('story', 'title'), subtitle: '', text: t('story', 'description'), image: url('story'), art: 'bakery',
    imageSide: 'left', buttonText: 'See our gallery', buttonLink: '/gallery/', tone: 'plain',
  });
  const reviews = block('Reviews', {
    title: t('testimonials', 'title'), tone: 'soft',
    items: ctx.list('home', 'testimonials', 'items').map((i) => ({ name: String(i.name ?? ''), quote: String(i.quote ?? '') })),
  });
  const banner = block('Banner', { title: t('cta', 'title'), text: t('cta', 'description'), buttonText: t('cta', 'buttonText'), buttonLink: '/service/' });
  // The same order as each design's own home page.
  const content = look === 'rustic' ? [hero, cards, categories, products] : [hero, categories, products, cards];
  return { content: [...content, story, reviews, banner] };
}

/** The classic store design (music and general shops). */
export function classicHomeLayout(ctx: Ctx, kind: ShopKind): LayoutDocument {
  const t = (section: string, field: string) => ctx.text('home', section, field);
  const list = (section: string) => ctx.list('home', section, 'items');
  const str = (v: unknown) => String(v ?? '');
  let n = 0;
  const block = (type: string, props: Record<string, unknown>): BlockData => ({ type, props: { id: `${type}-${++n}`, ...props } });
  const story = ctx.text('about', 'story', 'description');
  const content = [
    block('Hero', {
      eyebrow: t('hero', 'eyebrow'), title: t('hero', 'title'), text: t('hero', 'description'),
      buttonText: t('hero', 'buttonText') || 'Shop now', buttonLink: ctx.listing.path,
      secondText: t('hero', 'secondaryButtonText'), secondLink: '/about/',
      image: ctx.media('home', 'hero', 'image')?.url ?? '', art: kind, layout: 'split', tone: 'plain',
    }),
    block('Cards', { title: '', subtitle: '', tone: 'soft', items: list('benefits').map((i) => ({ icon: str(i.icon), title: str(i.title), text: str(i.description) })) }),
    block('Categories', { title: t('categories', 'title'), text: t('categories', 'description'), tone: 'plain', view: 'tiles' }),
    block('Products', { title: t('featuredProducts', 'title'), text: t('featuredProducts', 'description'), count: 8, tone: 'soft' }),
    block('Banner', { title: t('promo', 'title'), text: t('promo', 'description'), buttonText: t('promo', 'buttonText') || 'Shop now', buttonLink: ctx.listing.path }),
    ...(story ? [block('ImageText', { title: ctx.text('about', 'story', 'title'), subtitle: '', text: story, image: '', art: kind, imageSide: 'left', buttonText: 'More about us', buttonLink: '/about/', tone: 'plain' })] : []),
    block('Reviews', { title: t('testimonials', 'title'), tone: 'soft', items: list('testimonials').map((i) => ({ name: str(i.name), quote: str(i.quote) })) }),
    block('Faq', { title: t('faq', 'title'), subtitle: '', tone: 'plain', items: list('faq').map((i) => ({ question: str(i.question), answer: str(i.answer) })) }),
  ];
  return { content };
}
