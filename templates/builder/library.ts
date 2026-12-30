/**
 * The section gallery: finished designs an owner can drop onto a page and then change. Each one is
 * made only of ordinary blocks and design settings, so nothing here needs its own drawing code.
 * Browser-safe.
 */
import type { ShopKind } from '../storefront-kit/scenes';
import type { BlockData } from './blocks';
import { unpair } from './presets';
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
    button: (label: string, link: string, align = 'center', variant = 'solid', secondLabel = '', secondLink = '') => unpair([b('Button', { label, link, secondLabel, secondLink, variant, align })], id)[0]!,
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

type Kit = ReturnType<typeof kit>;
const data = (group: string, key: string, name: string, type: string, props: Props, design?: Design) => t(group, key, name, (k) => k.b(type, props, design));
const rows = <T extends string>(keys: T[], values: string[][]) => values.map((v) => Object.fromEntries(keys.map((key, i) => [key, v[i] ?? ''])));
const centred = (k: Kit, title: string, small: string, words: string, label: string, to: string, tone: string, design?: Design) =>
  k.section([k.heading(title, small, 'center', 'hero'), k.text(words, 'center', 'large'), k.button(label, to, 'center', tone === 'plain' || tone === 'soft' ? 'solid' : 'light')], tone, design);

const stats = rows(['value', 'label'], [['10+', 'years open'], ['2,000', 'orders sent'], ['4.8', 'average rating'], ['1 day', 'usual dispatch']]);
const steps = rows(['title', 'text'], [['Browse', 'Look through the shelves at your own pace.'], ['Order', 'Choose what you want and when.'], ['We prepare', 'Packed and checked by hand.'], ['Enjoy', 'Collect it, or have it brought to you.']]);
const plans = rows(['name', 'price', 'features', 'buttonText', 'buttonLink'], [['Starter', '499', 'One item of your choice\nSimple wrapping\nCollect from the shop', 'Choose', '/contact/'], ['Favourite', '999', 'Three items\nGift wrapping\nLocal delivery', 'Choose', '/contact/'], ['Celebration', '1,999', 'Made to your idea\nMessage card\nDelivery on the day', 'Ask us', '/contact/']]);
const faqs = rows(['question', 'answer'], [['Do you deliver?', 'Within a few kilometres, on orders placed a day ahead.'], ['How do I pay?', 'We confirm your order first and then share payment details.'], ['Can I change an order?', 'Yes, up to the evening before.'], ['Do you take large orders?', 'Yes. Give us a few days and tell us what you need.'], ['Can I return something?', 'Ask within seven days and we will sort it out.']]);
const quotes = rows(['name', 'quote'], [['Priya', 'Worth the trip every single time.'], ['Arjun', 'They got exactly what we described.'], ['Meera', 'Friendly, honest and quick.'], ['Kabir', 'My whole family orders here now.'], ['Sana', 'Beautifully packed and on time.'], ['Dev', 'Good advice without any pushing.']]);
const cards = rows(['icon', 'title', 'text'], [['star', 'Chosen with care', 'Only what we would buy ourselves.'], ['clock', 'On time', 'Ready when we said it would be.'], ['truck', 'Delivered nearby', 'To your door within a few kilometres.'], ['gift', 'Gift ready', 'Wrapped and tagged on request.'], ['shield', 'Honest advice', 'We tell you if something will not suit.'], ['heart', 'Local business', 'Your money stays in the neighbourhood.']]);
const prices = rows(['name', 'note', 'price'], [['First item', 'Our most ordered', '180'], ['Second item', 'Made fresh', '240'], ['Third item', 'Seasonal', '320'], ['Fourth item', 'For sharing', '450'], ['Fifth item', 'Order a day ahead', '650'], ['Sixth item', 'Gift box', '900']]);
const people = rows(['name', 'role', 'image'], [['Your name', 'Owner'], ['Team member', 'Makes and packs'], ['Team member', 'Helps you choose']]);
const words = (list: string[]) => list.map((title) => ({ title }));

SECTION_TEMPLATES.push(
  t('Banners', 'banner-picture-first', 'Picture first, words after', (k) => k.section([k.cols([[k.picture()], [k.heading('Made for your everyday', 'New', 'left', 'hero'), k.text('A line or two about what makes you different.', 'left', 'large'), k.button('Shop now', '/shop/', 'left')]])])),
  t('Banners', 'banner-huge', 'Very large headline', (k) => k.section([k.heading('Come in. Stay a while.', '', 'left', 'hero', { type: { title: { size: 120, line: '1' } } }), k.cols([[k.text('Say who you are in one short paragraph.', 'left', 'large')], [k.button('See what we sell', '/shop/', 'right')]]), k.picture('wide')])),
  t('Banners', 'banner-forest', 'Deep colour block', (k) => centred(k, 'This season is ours', 'Just arrived', 'Fresh things, picked this week.', 'Have a look', '/shop/', 'plain', { bg: '#1f3a2e', color: '#f4efe3', padY: 140 })),
  t('Banners', 'banner-blush', 'Soft blush', (k) => centred(k, 'Little things, big smiles', '', 'Gifts and treats for the people you like.', 'Find a gift', '/shop/', 'plain', { bg: '#f9e3e3', padY: 110 })),
  t('Banners', 'banner-photo', 'Words over a dark fade', (k) => centred(k, 'Open seven days', 'Visit us', 'Add your own photo behind these words from Design, Background.', 'Get directions', '/contact/', 'dark', { padY: 180, overlay: 45 })),

  t('About us', 'about-values', 'Values in numbered steps', (k) => k.b('Steps', { title: 'What we hold to', subtitle: '', tone: 'soft', items: rows(['title', 'text'], [['Quality', 'We would rather make less and make it well.'], ['Honesty', 'Clear prices and straight answers.'], ['Care', 'For the things we sell and the people who buy them.']]) })),
  t('About us', 'about-letter', 'A letter from the owner', (k) => k.section([k.heading('A note from us', '', 'left'), k.text('We started with one shelf and a stubborn idea that a local shop could do things properly.\n\nTell your story here in your own words.', 'left', 'large'), k.text('— The owner', 'left')], 'plain', { width: 'narrow', padY: 90 })),
  t('About us', 'about-zigzag', 'Two stories, zig-zag', (k) => k.section([k.cols([[k.picture('square')], [k.heading('Where we started', '', 'left', 'medium'), k.text('A few words about the first days.', 'left')]]), k.space('medium'), k.cols([[k.heading('Where we are now', '', 'left', 'medium'), k.text('A few words about today.', 'left')], [k.picture('square')]])])),
  data('About us', 'about-team', 'The team', 'Team', { title: 'The people behind it', subtitle: '', tone: 'plain', items: people }),

  data('Numbers', 'stats-row', 'Four big numbers', 'Stats', { title: '', subtitle: '', tone: 'plain', items: stats }),
  data('Numbers', 'stats-dark', 'Numbers on dark', 'Stats', { title: 'So far', subtitle: '', tone: 'dark', items: stats }),
  data('Numbers', 'stats-brand', 'Numbers on your colour', 'Stats', { title: '', subtitle: '', tone: 'brand', items: stats.slice(0, 3) }),

  data('Features', 'features-six', 'Six reasons', 'Cards', { title: 'Why people choose us', subtitle: '', tone: 'plain', items: cards }),
  data('Features', 'features-four', 'Four promises', 'Cards', { title: 'Our promise', subtitle: '', tone: 'soft', items: cards.slice(0, 4) }),
  data('Features', 'steps-four', 'Four steps', 'Steps', { title: 'How it works', subtitle: '', tone: 'plain', items: steps }),
  data('Features', 'steps-dark', 'Steps on dark', 'Steps', { title: 'From us to you', subtitle: '', tone: 'dark', items: steps }),

  data('Moving words', 'marquee-plain', 'Moving line', 'Marquee', { tone: 'plain', items: words(['Fresh every day', 'Made with care', 'Order ahead', 'Local delivery']) }),
  data('Moving words', 'marquee-brand', 'Moving line, your colour', 'Marquee', { tone: 'brand', items: words(['New this week', 'Gift wrapping free', 'Visit the shop']) }),
  data('Moving words', 'marquee-dark', 'Moving line, dark', 'Marquee', { tone: 'dark', items: words(['Since day one', 'Family run', 'Open all week']) }),

  data('Prices and packages', 'plans-three', 'Three packages', 'Plans', { title: 'Pick a package', subtitle: '', tone: 'plain', items: plans }),
  data('Prices and packages', 'plans-two', 'Two packages', 'Plans', { title: 'Two ways to order', subtitle: '', tone: 'soft', items: plans.slice(0, 2) }),
  data('Prices and packages', 'prices-list', 'Price list', 'PriceList', { title: 'What it costs', subtitle: '', tone: 'plain', items: prices }),
  data('Prices and packages', 'prices-dark', 'Menu board', 'PriceList', { title: 'Today’s menu', subtitle: 'Served all day', tone: 'dark', items: prices }),

  t('Pictures', 'gallery-wide', 'One wide picture', (k) => k.section([k.picture('wide')], 'plain', { padY: 0 })),
  data('Pictures', 'gallery-feature', 'One large, others around', 'Collage', { title: 'Look around', items: [], layout: 'feature', columns: '4', shape: 'square', gap: 'small' }),
  data('Pictures', 'gallery-strip', 'Swipe through', 'Collage', { title: 'Recently', items: [], layout: 'strip', columns: '3', shape: 'tall', gap: 'medium' }),
  t('Pictures', 'gallery-circles', 'Three circles', (k) => k.section([k.cols(['Made here', 'Chosen here', 'Packed here'].map((name) => [k.picture('circle'), k.heading(name, '', 'center', 'medium')]), 'top')])),

  data('Reviews', 'reviews-six', 'Six reviews', 'Reviews', { title: 'Loved by our neighbours', tone: 'plain', items: quotes }),
  data('Reviews', 'reviews-dark', 'Reviews on dark', 'Reviews', { title: 'In their words', tone: 'dark', items: quotes.slice(0, 3) }),

  t('Call to action', 'cta-huge', 'Big invitation', (k) => centred(k, 'Shall we get started?', '', 'Tell us what you need and we will reply soon.', 'Write to us', '/contact/', 'brand', { padY: 120 })),
  t('Call to action', 'cta-split', 'Picture and invitation', (k) => k.section([k.cols([[k.heading('Order for your next big day', '', 'left'), k.text('Birthdays, offices, weddings. Ask and we will plan it with you.', 'left'), k.button('Plan my order', '/contact/', 'left')], [k.picture('wide')]])], 'soft')),
  data('Call to action', 'cta-strip', 'Offer strip', 'Banner', { title: 'This week only', text: 'Ten percent off your first order.', buttonText: 'Order now', buttonLink: '/shop/' }),

  data('Information', 'faq-long', 'Five questions', 'Faq', { title: 'Good to know', subtitle: '', tone: 'soft', items: faqs }),
  data('Information', 'hours-week', 'Weekly hours', 'Hours', { title: 'When we are open', subtitle: '', tone: 'plain', items: rows(['day', 'time'], [['Monday to Friday', '8am to 8pm'], ['Saturday', '9am to 9pm'], ['Sunday', '10am to 4pm']]) }),
  t('Information', 'info-three', 'Visit, call, order', (k) => k.section([k.cols([['Visit', '12 Market Road\nYour town'], ['Call', 'Add your phone number'], ['Order online', 'Any time, from any page']].map(([a, b]) => [k.heading(a!, '', 'left', 'medium'), k.text(b!, 'left')]), 'top')], 'soft')),

  data('Shop', 'shop-four', 'Four picks', 'Products', { title: 'Our picks', text: '', count: 4, tone: 'soft' }),
  data('Shop', 'shop-twelve', 'A big shelf', 'Products', { title: 'Everything popular', text: 'Twelve of the newest.', count: 12, tone: 'plain' }),
  data('Shop', 'shop-circles', 'Categories as circles', 'Categories', { title: 'Shop by kind', text: '', view: 'circles', tone: 'plain' }),
  data('Shop', 'shop-menu', 'Categories as a menu', 'Categories', { title: 'The menu', text: '', view: 'menu', tone: 'plain' }),
);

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
  { key: 'site-showroom', name: 'Full website: showroom', sections: ['banner-huge', 'marquee-plain', 'shop-shelves', 'shop-fresh', 'about-zigzag', 'stats-row', 'gallery-feature', 'steps-four', 'reviews-six', 'plans-three', 'faq-long', 'cta-huge'] },
  { key: 'site-story', name: 'Full website: story first', sections: ['banner-split', 'stats-brand', 'about-letter', 'gallery-strip', 'features-six', 'shop-four', 'about-team', 'reviews-dark', 'info-hours', 'cta-split'] },
  { key: 'site-menu', name: 'Full website: menu and visit', sections: ['banner-forest', 'marquee-brand', 'shop-menu', 'prices-dark', 'gallery-bento', 'about-values', 'reviews-cards', 'hours-week', 'faq-long', 'cta-band'] },
  { key: 'site-boutique', name: 'Full website: boutique', sections: ['banner-picture-first', 'shop-circles', 'shop-twelve', 'gallery-wide', 'story-left', 'features-four', 'gallery-circles', 'reviews-one', 'cta-strip', 'info-three'] },
  { key: 'site-offers', name: 'Full website: offers and packages', sections: ['banner-blush', 'cta-strip', 'shop-four', 'plans-three', 'steps-dark', 'stats-row', 'reviews-six', 'faq-long', 'cta-box'] },
];

/** A long one-page home built from the designs above, with the shop's own words at the top. */
export function longHome(hero: Props, sections: string[], kind: ShopKind): { content: BlockData[] } {
  let next = 0;
  const id = () => `d${++next}`;
  const top: BlockData = { type: 'Hero', props: { id: `Hero-${id()}`, layout: 'split', tone: 'plain', image: '', art: kind, ...hero } };
  return { content: [top, ...sections.map((key) => SECTION_TEMPLATES.find((s) => s.key === key)!.build(id, kind))] };
}
