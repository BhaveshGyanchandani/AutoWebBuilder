import type { Ctx } from '../storefront-kit/context';
import type { BlockData, LayoutDocument } from './blocks';

/**
 * The starting document for a bakery home page: the current design and the owner's current words,
 * turned into blocks, so opening the builder for the first time changes nothing visible.
 */
export function bakeryHomeLayout(ctx: Ctx): LayoutDocument {
  const t = (section: string, field: string) => ctx.text('home', section, field);
  const url = (section: string) => ctx.media('home', section, 'image')?.url ?? '';
  let n = 0;
  const block = (type: string, props: Record<string, unknown>): BlockData => ({ type, props: { id: `${type}-${++n}`, ...props } });
  return {
    content: [
      block('Hero', {
        eyebrow: t('hero', 'eyebrow'), title: t('hero', 'title'), text: t('hero', 'description'),
        buttonText: t('hero', 'buttonText'), buttonLink: ctx.listing.path,
        secondText: t('hero', 'secondaryButtonText'), secondLink: '/service/',
        image: url('hero'), art: 'bakery', layout: 'split', tone: 'plain',
      }),
      block('Categories', { title: t('categories', 'title'), text: t('categories', 'description'), tone: 'plain' }),
      block('Products', { title: t('featured', 'title'), text: t('featured', 'description'), count: 8, tone: 'soft' }),
      block('Cards', {
        title: t('highlights', 'title'), subtitle: '', tone: 'plain',
        items: ctx.list('home', 'highlights', 'items').map((i) => ({ icon: String(i.icon ?? ''), title: String(i.title ?? ''), text: String(i.description ?? '') })),
      }),
      block('ImageText', {
        title: t('story', 'title'), subtitle: '', text: t('story', 'description'), image: url('story'), art: 'bakery',
        imageSide: 'left', buttonText: 'See our gallery', buttonLink: '/gallery/', tone: 'plain',
      }),
      block('Reviews', {
        title: t('testimonials', 'title'), tone: 'soft',
        items: ctx.list('home', 'testimonials', 'items').map((i) => ({ name: String(i.name ?? ''), quote: String(i.quote ?? '') })),
      }),
      block('Banner', { title: t('cta', 'title'), text: t('cta', 'description'), buttonText: t('cta', 'buttonText'), buttonLink: '/service/' }),
    ],
  };
}
