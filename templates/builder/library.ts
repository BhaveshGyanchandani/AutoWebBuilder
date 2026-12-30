/**
 * The section gallery: finished designs an owner can drop onto a page and then change. Each one is
 * made only of ordinary blocks and design settings, so nothing here needs its own drawing code.
 * Browser-safe.
 */
import type { BlockData } from './blocks';
import type { Design } from './design';

type Props = Record<string, unknown>;
type Id = () => string;

export interface SectionTemplate {
  key: string;
  group: string;
  name: string;
  build: (id: Id) => BlockData;
}

/** Block makers. Missing settings fall back to the same defaults the publisher uses. */
function kit(id: Id) {
  const b = (type: string, props: Props, design?: Design): BlockData => ({ type, props: { id: `${type}-${id()}`, ...props, ...(design ? { design } : {}) } });
  return {
    b,
    section: (content: BlockData[], tone = 'plain', design?: Design) => b('Section', { tone, padding: 'large', content }, design),
    cols: (parts: BlockData[][], valign = 'center') => b('Columns', { columns: parts.length === 3 ? '3' : '2', valign, first: parts[0] ?? [], second: parts[1] ?? [], third: parts[2] ?? [] }),
    heading: (title: string, subtitle = '', align = 'center', size = 'large', design?: Design) => b('Heading', { title, subtitle, size, align }, design),
    text: (text: string, align = 'center', size = 'normal', format = 'paragraph', design?: Design) => b('Text', { text, size, format, align }, design),
    button: (label: string, link: string, align = 'center', variant = 'solid', secondLabel = '', secondLink = '') => b('Button', { label, link, secondLabel, secondLink, variant, align }),
    picture: (shape = 'natural', art = 'bakery', width = 'full') => b('Image', { image: '', art, alt: '', caption: '', shape, width, align: 'center' }),
    space: (size = 'small') => b('Spacer', { size }),
  };
}

const t = (group: string, key: string, name: string, make: (k: ReturnType<typeof kit>) => BlockData): SectionTemplate => ({ key, group, name, build: (id) => make(kit(id)) });
const reasons: Array<[string, string]> = [['Baked today', 'Fresh from our ovens every morning.'], ['Good ingredients', 'Flour, butter and time. Nothing odd.'], ['Made for you', 'Order ahead and we will have it ready.']];

export const SECTION_TEMPLATES: SectionTemplate[] = [
  t('Banners', 'banner-split', 'Words beside a picture', (k) =>
    k.section([k.cols([[k.heading('Bread worth waking up for.', 'Neighbourhood bakery', 'left', 'hero'), k.text('Slow-proved loaves and flaky pastries, baked fresh each morning.', 'left', 'large'), k.button('Order now', '/product/', 'left', 'solid', 'Visit us', '/contact/')], [k.picture()]])])),
  t('Banners', 'banner-centre', 'Centred headline', (k) =>
    k.section([k.heading('Baked before sunrise', 'Welcome', 'center', 'hero'), k.text('Come in while it is still warm.', 'center', 'large'), k.button('See what is fresh', '/product/')], 'soft', { padY: 120 })),
  t('Banners', 'banner-gradient', 'Warm gradient', (k) =>
    k.section([k.heading('Something sweet is waiting', '', 'center', 'hero'), k.text('Cakes for birthdays, weddings and ordinary Tuesdays.', 'center', 'large'), k.button('Order a cake', '/contact/')], 'plain', { bg: '#fde9c8', bg2: '#f4b6a0', angle: 135, padY: 110 })),
  t('Banners', 'banner-night', 'Dark and bold', (k) =>
    k.section([k.heading('Open early. Closed when sold out.', 'Since day one', 'center', 'hero'), k.button('Find the shop', '/contact/', 'center', 'light')], 'dark', { padY: 130 })),

  t('About us', 'story-left', 'Our story, picture first', (k) =>
    k.section([k.cols([[k.picture('tall')], [k.heading('How it began', 'Our story', 'left'), k.text('Tell customers who you are, why you started and what you care about.', 'left'), k.button('Get in touch', '/contact/', 'left', 'outline')]])])),
  t('About us', 'story-quote', "Owner's words", (k) =>
    k.section([k.text('We bake the things we would want to eat ourselves, and nothing we would not.', 'center', 'large', 'quote'), k.picture('circle', 'bakery', 'small')], 'soft', { width: 'narrow' })),
  t('About us', 'story-numbers', 'Three big numbers', (k) =>
    k.section([k.cols([['12', 'kinds of bread'], ['5am', 'ovens on'], ['100%', 'baked here']].map(([big, small]) => [k.heading(big!, '', 'center', 'hero'), k.text(small!)]))], 'brand')),
  t('About us', 'story-columns', 'Two columns of words', (k) =>
    k.section([k.heading('What we believe'), k.cols([[k.text('Good bread takes time. Ours proves overnight, so it keeps longer and tastes of something.', 'left')], [k.text('We buy close to home where we can, and we tell you when we cannot.', 'left')]], 'top')])),

  t('Features', 'features-three', 'Three reasons', (k) =>
    k.section([k.heading('Why people come back'), k.cols(reasons.map(([a, b]) => [k.heading(a, '', 'center', 'medium'), k.text(b)]), 'top')])),
  t('Features', 'features-boxed', 'Three boxes', (k) =>
    k.section([k.heading('Why people come back'), k.cols(reasons.map(([a, b]) => [k.section([k.heading(a, '', 'center', 'medium'), k.text(b)], 'plain', { bg: '#ffffff', radius: 16, shadow: 'soft', padY: 28, padX: 20 })]), 'top')], 'soft')),
  t('Features', 'features-list', 'Picture and checklist', (k) =>
    k.section([k.cols([[k.heading('Good to know', '', 'left'), k.text('Order by 6pm for next morning\nFree collection from the counter\nEggless and vegan options\nGift boxes on request', 'left', 'large', 'list')], [k.picture('square')]])])),
  t('Features', 'features-steps', 'How to order', (k) =>
    k.section([k.heading('How ordering works'), k.cols([['1. Choose', 'Pick from the shelves online.'], ['2. Order', 'Tell us when you want it.'], ['3. Collect', 'It is boxed and waiting.']].map(([a, b]) => [k.heading(a!, '', 'left', 'medium', { color: '#b4641e' }), k.text(b!, 'left')]), 'top')])),

  t('Pictures', 'gallery-bento', 'Bento wall', (k) => k.section([k.heading('From our counter'), k.b('Collage', { title: '', items: [], layout: 'bento', columns: '4', shape: 'square', gap: 'small' })])),
  t('Pictures', 'gallery-pair', 'Two tall pictures', (k) => k.section([k.cols([[k.picture('tall')], [k.picture('tall', 'general')]])])),
  t('Pictures', 'gallery-three', 'Three with captions', (k) =>
    k.section([k.cols(['Breads', 'Cakes', 'Pastries'].map((name) => [k.picture('square'), k.heading(name, '', 'center', 'medium')]), 'top')])),

  t('Reviews', 'reviews-cards', 'Review cards', (k) =>
    k.b('Reviews', { title: 'What neighbours say', tone: 'soft', items: [{ name: 'Priya', quote: 'The sourdough alone is worth the walk.' }, { name: 'Arjun', quote: 'They made our cake exactly as we described it.' }, { name: 'Meera', quote: 'Warm, friendly and always fresh.' }] })),
  t('Reviews', 'reviews-one', 'One large quote', (k) =>
    k.section([k.text('The best thing that has happened to our street in years.', 'center', 'large', 'quote'), k.text('A happy regular')], 'plain', { width: 'narrow', padY: 80 })),

  t('Call to action', 'cta-band', 'Colour band', (k) =>
    k.section([k.heading('Ready to order?'), k.text('We would love to bake for you.'), k.button('Contact us', '/contact/', 'center', 'light')], 'brand')),
  t('Call to action', 'cta-box', 'Floating box', (k) =>
    k.section([k.heading('Planning a party?'), k.text('Give us two days and we will handle the sweet table.'), k.button('Ask us', '/contact/')], 'plain', { bg: '#fff7ea', radius: 28, shadow: 'strong', width: 'medium', marginY: 40 })),
  t('Call to action', 'cta-row', 'Words left, button right', (k) =>
    k.section([k.cols([[k.heading('Fresh boxes every Friday', '', 'left', 'medium')], [k.button('Reserve yours', '/contact/', 'right')]])], 'soft')),

  t('Information', 'info-hours', 'Opening hours and address', (k) =>
    k.section([k.cols([[k.heading('Opening hours', '', 'left', 'medium'), k.text('Monday to Friday: 7am to 7pm\nSaturday: 8am to 5pm\nSunday: closed', 'left', 'normal', 'list')], [k.heading('Find us', '', 'left', 'medium'), k.text('12 Baker Street\nYour town', 'left'), k.button('Contact us', '/contact/', 'left', 'outline')]], 'top')], 'soft')),
  t('Information', 'info-faq', 'Common questions', (k) =>
    k.b('Faq', { title: 'Questions we hear a lot', subtitle: '', tone: 'plain', items: [{ question: 'Do you deliver?', answer: 'Within a few kilometres, on orders placed a day ahead.' }, { question: 'Can I order a custom cake?', answer: 'Yes. Tell us the date, size and idea.' }, { question: 'Do you have eggless options?', answer: 'Several, marked on the shelf.' }] })),

  t('Shop', 'shop-fresh', 'Newest products', (k) => k.b('Products', { title: 'Fresh today', text: 'What just came out of our ovens.', count: 8, tone: 'plain' })),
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
