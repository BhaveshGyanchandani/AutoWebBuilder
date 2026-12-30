/**
 * The section gallery: finished designs an owner can drop onto a page and then change. Each one is
 * made only of ordinary blocks and design settings, so nothing here needs its own drawing code.
 * Browser-safe.
 */
import type { ShopKind } from '../storefront-kit/scenes';
import type { BlockData } from './blocks';
import type { Design } from './design';

type Props = Record<string, unknown>;
type Id = () => string;

export interface SectionTemplate {
  key: string;
  group: string;
  name: string;
  build: (id: Id, kind?: ShopKind) => BlockData;
}

/** Block makers. Missing settings fall back to the same defaults the publisher uses. */
function kit(id: Id, kind: ShopKind) {
  const b = (type: string, props: Props, design?: Design): BlockData => ({ type, props: { id: `${type}-${id()}`, ...props, ...(design ? { design } : {}) } });
  return {
    b,
    section: (content: BlockData[], tone = 'plain', design?: Design) => b('Section', { tone, padding: 'large', content }, design),
    cols: (parts: BlockData[][], valign = 'center') => b('Columns', { columns: parts.length === 3 ? '3' : '2', valign, first: parts[0] ?? [], second: parts[1] ?? [], third: parts[2] ?? [] }),
    heading: (title: string, subtitle = '', align = 'center', size = 'large', design?: Design) => b('Heading', { title, subtitle, size, align }, design),
    text: (text: string, align = 'center', size = 'normal', format = 'paragraph', design?: Design) => b('Text', { text, size, format, align }, design),
    button: (label: string, link: string, align = 'center', variant = 'solid', secondLabel = '', secondLink = '') => b('Button', { label, link, secondLabel, secondLink, variant, align }),
    picture: (shape = 'natural', art: ShopKind = kind, width = 'full') => b('Image', { image: '', art, alt: '', caption: '', shape, width, align: 'center' }),
    space: (size = 'small') => b('Spacer', { size }),
  };
}

const t = (group: string, key: string, name: string, make: (k: ReturnType<typeof kit>) => BlockData): SectionTemplate => ({ key, group, name, build: (id, kind = 'general') => make(kit(id, kind)) });
const reasons: Array<[string, string]> = [['Ready today', 'What you see is in stock and ready.'], ['Good quality', 'Chosen with care. Nothing we cannot stand behind.'], ['Made for you', 'Order ahead and we will have it ready.']];

export const SECTION_TEMPLATES: SectionTemplate[] = [
  t('Banners', 'banner-split', 'Words beside a picture', (k) =>
    k.section([k.cols([[k.heading('Made well. Ready for you.', 'Your neighbourhood shop', 'left', 'hero'), k.text('Tell customers what you sell and why it is worth a visit.', 'left', 'large'), k.button('Order now', '/product/', 'left', 'solid', 'Visit us', '/contact/')], [k.picture()]])])),
  t('Banners', 'banner-centre', 'Centred headline', (k) =>
    k.section([k.heading('Good things are here', 'Welcome', 'center', 'hero'), k.text('Come and see what is new.', 'center', 'large'), k.button('See what is new', '/product/')], 'soft', { padY: 120 })),
  t('Banners', 'banner-gradient', 'Warm gradient', (k) =>
    k.section([k.heading('Something special is waiting', '', 'center', 'hero'), k.text('For birthdays, big days and ordinary Tuesdays.', 'center', 'large'), k.button('Order now', '/contact/')], 'plain', { bg: '#fde9c8', bg2: '#f4b6a0', angle: 135, padY: 110 })),
  t('Banners', 'banner-night', 'Dark and bold', (k) =>
    k.section([k.heading('Here when you need us.', 'Since day one', 'center', 'hero'), k.button('Find the shop', '/contact/', 'center', 'light')], 'dark', { padY: 130 })),

  t('About us', 'story-left', 'Our story, picture first', (k) =>
    k.section([k.cols([[k.picture('tall')], [k.heading('How it began', 'Our story', 'left'), k.text('Tell customers who you are, why you started and what you care about.', 'left'), k.button('Get in touch', '/contact/', 'left', 'outline')]])])),
  t('About us', 'story-quote', "Owner's words", (k) =>
    k.section([k.text('We sell the things we would want ourselves, and nothing we would not.', 'center', 'large', 'quote'), k.picture('circle', undefined, 'small')], 'soft', { width: 'narrow' })),
  t('About us', 'story-numbers', 'Three big numbers', (k) =>
    k.section([k.cols([['10+', 'years here'], ['500', 'happy customers'], ['100%', 'checked by us']].map(([big, small]) => [k.heading(big!, '', 'center', 'hero'), k.text(small!)]))], 'brand')),
  t('About us', 'story-columns', 'Two columns of words', (k) =>
    k.section([k.heading('What we believe'), k.cols([[k.text('Good work takes time. We would rather do it properly than quickly.', 'left')], [k.text('We buy close to home where we can, and we tell you when we cannot.', 'left')]], 'top')])),

  t('Features', 'features-three', 'Three reasons', (k) =>
    k.section([k.heading('Why people come back'), k.cols(reasons.map(([a, b]) => [k.heading(a, '', 'center', 'medium'), k.text(b)]), 'top')])),
  t('Features', 'features-boxed', 'Three boxes', (k) =>
    k.section([k.heading('Why people come back'), k.cols(reasons.map(([a, b]) => [k.section([k.heading(a, '', 'center', 'medium'), k.text(b)], 'plain', { bg: '#ffffff', radius: 16, shadow: 'soft', padY: 28, padX: 20 })]), 'top')], 'soft')),
  t('Features', 'features-list', 'Picture and checklist', (k) =>
    k.section([k.cols([[k.heading('Good to know', '', 'left'), k.text('Order by 6pm for next day\nFree collection from the shop\nGift wrapping on request\nHelp choosing, any time', 'left', 'large', 'list')], [k.picture('square')]])])),
  t('Features', 'features-steps', 'How to order', (k) =>
    k.section([k.heading('How ordering works'), k.cols([['1. Choose', 'Pick from the shelves online.'], ['2. Order', 'Tell us when you want it.'], ['3. Collect', 'It is boxed and waiting.']].map(([a, b]) => [k.heading(a!, '', 'left', 'medium', { color: '#b4641e' }), k.text(b!, 'left')]), 'top')])),

  t('Pictures', 'gallery-bento', 'Bento wall', (k) => k.section([k.heading('From our shop'), k.b('Collage', { title: '', items: [], layout: 'bento', columns: '4', shape: 'square', gap: 'small' })])),
  t('Pictures', 'gallery-pair', 'Two tall pictures', (k) => k.section([k.cols([[k.picture('tall')], [k.picture('tall', 'general')]])])),
  t('Pictures', 'gallery-three', 'Three with captions', (k) =>
    k.section([k.cols(['Favourites', 'New in', 'Gifts'].map((name) => [k.picture('square'), k.heading(name, '', 'center', 'medium')]), 'top')])),

  t('Reviews', 'reviews-cards', 'Review cards', (k) =>
    k.b('Reviews', { title: 'What neighbours say', tone: 'soft', items: [{ name: 'Priya', quote: 'Worth the trip every single time.' }, { name: 'Arjun', quote: 'They got exactly what we described.' }, { name: 'Meera', quote: 'Friendly, honest and quick.' }] })),
  t('Reviews', 'reviews-one', 'One large quote', (k) =>
    k.section([k.text('The best thing that has happened to our street in years.', 'center', 'large', 'quote'), k.text('A happy regular')], 'plain', { width: 'narrow', padY: 80 })),

  t('Call to action', 'cta-band', 'Colour band', (k) =>
    k.section([k.heading('Ready to order?'), k.text('We would love to help.'), k.button('Contact us', '/contact/', 'center', 'light')], 'brand')),
  t('Call to action', 'cta-box', 'Floating box', (k) =>
    k.section([k.heading('Planning a party?'), k.text('Give us two days and we will take care of it.'), k.button('Ask us', '/contact/')], 'plain', { bg: '#fff7ea', radius: 28, shadow: 'strong', width: 'medium', marginY: 40 })),
  t('Call to action', 'cta-row', 'Words left, button right', (k) =>
    k.section([k.cols([[k.heading('New arrivals every Friday', '', 'left', 'medium')], [k.button('Reserve yours', '/contact/', 'right')]])], 'soft')),

  t('Information', 'info-hours', 'Opening hours and address', (k) =>
    k.section([k.cols([[k.heading('Opening hours', '', 'left', 'medium'), k.text('Monday to Friday: 7am to 7pm\nSaturday: 8am to 5pm\nSunday: closed', 'left', 'normal', 'list')], [k.heading('Find us', '', 'left', 'medium'), k.text('12 Baker Street\nYour town', 'left'), k.button('Contact us', '/contact/', 'left', 'outline')]], 'top')], 'soft')),
  t('Information', 'info-faq', 'Common questions', (k) =>
    k.b('Faq', { title: 'Questions we hear a lot', subtitle: '', tone: 'plain', items: [{ question: 'Do you deliver?', answer: 'Within a few kilometres, on orders placed a day ahead.' }, { question: 'Can I order something special?', answer: 'Yes. Tell us the date and your idea.' }, { question: 'Can I return something?', answer: 'Ask us within seven days and we will sort it out.' }] })),

  t('Shop', 'shop-fresh', 'Newest products', (k) => k.b('Products', { title: 'New in', text: 'The latest on our shelves.', count: 8, tone: 'plain' })),
  t('Shop', 'shop-shelves', 'Categories with a welcome', (k) =>
    k.section([k.heading('Choose a shelf', 'Our shop'), k.b('Categories', { title: '', text: '', tone: 'plain' })], 'soft')),
];

/** A copy with fresh ids all the way down, so the same design can be placed any number of times. */
export function withNewIds(block: BlockData, id: Id): BlockData {
  const props: Props = { ...block.props, id: `${block.type}-${id()}` };
  for (const [key, value] of Object.entries(props)) {
    if (Array.isArray(value) && typeof (value[0] as BlockData | undefined)?.type === 'string') props[key] = (value as BlockData[]).map((b) => withNewIds(b, id));
  }
  return { type: block.type, props };
}

/** Whole pages, made from the sections above. */
export const PAGE_TEMPLATES: Array<{ key: string; name: string; sections: string[] }> = [
  { key: 'page-about', name: 'About us page', sections: ['story-left', 'story-numbers', 'features-three', 'cta-band'] },
  { key: 'page-offer', name: 'Offer or festival page', sections: ['banner-gradient', 'shop-fresh', 'features-steps', 'cta-box'] },
  { key: 'page-visit', name: 'Visit us page', sections: ['banner-centre', 'info-hours', 'info-faq'] },
  { key: 'page-showcase', name: 'Showcase page', sections: ['banner-night', 'gallery-bento', 'reviews-one', 'cta-row'] },
];
