import { studioTemplate } from '../studio-kit/design';
import { legalPages } from '../studio-kit/legal';
import { textAbout } from '../studio-kit/text-about';
import type { TemplateFile } from '../types';
import { PHOTOS } from './photos';

/** Each picture as a small SVG file, which the site can serve and cache like any other asset. */
const assets: TemplateFile[] = Object.entries(PHOTOS).map(([name, p]) => ({
  path: `assets/photos/${name}.svg`,
  kind: 'data',
  content: `<svg xmlns="http://www.w3.org/2000/svg" width="${p.w}" height="${p.h}" viewBox="0 0 ${p.w} ${p.h}"><image width="${p.w}" height="${p.h}" href="data:image/webp;base64,${p.data}"/></svg>`,
}));
const photo = (name: string) => (PHOTOS[name] ? `/assets/photos/${name}.svg` : '');

/**
 * A dining room with one set menu. A guest wants to know what is served, what an evening costs, when
 * they can sit and whether their diet can be met, then to ask for a table. The menu is the centrepiece,
 * set like a printed card. Cormorant against Outfit, a deep oxblood room, hairlines, no boxes.
 */
type Row = [string, string, string];
const MENU: Row[] = [
  ['Tomato water, curry leaf', 'Chilled, with green almond', 'I'],
  ['Backwater prawn', 'Charred, smoked butter, raw mango', 'II'],
  ['Beetroot and jaggery', 'Baked in salt, fresh cheese', 'III'],
  ['River fish in banana leaf', 'Mustard, coconut, first-press oil', 'IV'],
  ['Hill lamb', 'Slow shoulder, black cardamom, millet bread', 'V'],
  ['Jackfruit seed and pepper', 'In place of the lamb, for vegetarians', 'V'],
  ['Curd, honey, wild berries', 'Set that morning', 'VI'],
  ['Dark chocolate, roasted rice', 'With filter coffee or tea', 'VII'],
];
const SITTINGS: Array<[string, string]> = [['Tuesday to Thursday', '7.30 pm'], ['Friday and Saturday', '7.00 pm and 9.30 pm'], ['Sunday lunch', '12.30 pm'], ['Monday', 'Closed']];
const COSTS: Array<[string, string, string]> = [
  ['The set menu', '₹3,800 a guest', 'Seven courses; Bread, water and coffee; Vegetarian menu at the same price'],
  ['Drinks pairing', '₹1,900 a guest', 'Five glasses; A pairing without alcohol at ₹1,100'],
  ['The private room', 'From ₹42,000', 'Six to twelve guests; One sitting, your own pace'],
];

export const tasting01 = studioTemplate({
  id: 'tasting-01',
  name: 'Sorrel Room',
  description: 'A set-menu dining room with the menu printed in full, sittings, prices, the private room and table requests.',
  kind: 'restaurant',
  plain: true,
  outline: true,
  schemaType: 'Restaurant',
  listing: 'Evenings',
  enquire: 'Reserve a table',
  words: { all: 'Ways to dine', search: 'Search', one: 'way to dine', many: 'ways to dine', ready: 'Taking requests', assure: ['One menu a month', 'Diets met with notice', 'Twenty-four seats'] },
  theme: { primary: '#efe3d8', accent: '#d9a86c', bg: '#2a1215', surface: '#341a1d', alt: '#22090d', ink: '#f4eae1', muted: '#c9b5ab', line: '#5c3b3f', dark: '#1a070a', radius: '0px' },
  night: true,
  accentInk: '#dfb47e',
  head: 'cormorant',
  body: 'outfit',
  header: 'split',
  footer: 'centre',
  card: 'plain',
  view: 'list',
  contact: 'split',
  about: 'letter',
  assets,
  css: `h1,h2,h3{font-weight:500;letter-spacing:-.005em}:root{--fs-hero:clamp(3rem,6.6vw,6.2rem);--lh-hero:1;--fs-h2:clamp(2.2rem,3.8vw,3.4rem);--fs-page:clamp(3rem,6vw,5rem)}body{font-weight:300}strong,.btn{font-weight:500}.brand{font:500 1.8rem/1 var(--serif)}
.b-section h2{font-size:1.5rem}.b-section .b-hero-title~* h2{margin-top:1em}
.sec{padding-block:clamp(72px,9vw,132px)}.sec-head .lead{max-width:40ch}
.hy-plate .hy-in{align-items:center}@media(min-width:900px){.hy-plate .hy-in{grid-template-columns:5fr 6fr}}@media(max-width:700px){.hy-plate .hy-in>figure{order:2}}.hy-plate figcaption{font-style:italic}
.pl-rows .b-rows{max-width:600px;margin-inline:auto;gap:0;text-align:center}.pl-rows .b-rows li,.pl-rows .b-rows li>span:first-child{display:flex;flex-direction:column;align-items:center;gap:4px}.pl-rows .b-rows li{border:0;padding:22px 0}
.pl-rows .b-rows strong{max-width:none;font:500 clamp(1.6rem,2.8vw,2.2rem)/1.2 var(--serif)}.pl-rows .b-rows small{color:var(--muted);font-size:1rem;margin:0}.pl-rows .b-rows li>span:last-child{order:-1;text-align:center;font:italic 500 1.1rem/1 var(--serif);color:var(--accent-ink)}
.pl-split .wrap,.fq-split .wrap{display:grid;gap:20px}@media(min-width:900px){.pl-split .wrap,.fq-split .wrap{grid-template-columns:5fr 7fr;gap:80px}}.b-rows,.b-faq{max-width:none}
.pn-rows .b-plans{gap:0;border-top:1px solid var(--line)}.pn-rows .b-plans article{background:none;border:0;border-bottom:1px solid var(--line);border-radius:0;color:var(--ink)}
.pl-rows .b-rows small{opacity:1}.story-art:empty{display:none}.story-grid:has(.story-art:empty){grid-template-columns:minmax(0,68ch)}
.b-visit .visit-art:empty{display:none}.b-visit .visit-in:has(.visit-art:empty){grid-template-columns:1fr}
.story-art img{width:100%;height:auto;aspect-ratio:auto}
.visit-art img{width:100%;aspect-ratio:4/5;object-fit:cover}.card-media{aspect-ratio:4/3}`,
  copy: {
    announcement: '',
    footer: 'One menu, changed each month. Twenty-four seats.',
    hero: { eyebrow: 'A set-menu dining room', title: 'Seven courses, one menu a month.', text: 'Dinner for twenty-four, cooked from what the coast and the hills send that week.', button: 'Reserve a table', second: 'Read the menu' },
    categories: ['Evenings', ''],
    featured: ['Ways to dine', 'Prices a guest, before tax.'],
    reasons: { title: 'Good to know', items: [
      ['Diets', 'Vegetarian, vegan and most allergies, told to us two days ahead.', ''],
      ['Children', 'Welcome from ten years old; the menu is long.', ''],
      ['Dress', 'No code. The room is cool; bring a layer.', ''],
    ] },
    promo: ['A table for more than six', 'The private room seats twelve.', 'Ask about the room'],
    reviews: { title: 'From guests', items: [] },
    faq: { title: 'Before you book', items: [
      ['How long does dinner take?', 'About two and a half hours. Please arrive within fifteen minutes of your sitting.'],
      ['Can you cook for allergies?', 'Yes, with two days’ notice. We cannot promise a kitchen free of nuts, dairy or shellfish.'],
      ['Is there a deposit?', '[Placeholder] ₹1,000 a guest, taken off the bill. Returned if you cancel 48 hours ahead.'],
      ['Is it step free?', '[Placeholder] There are two steps at the door. Tell us and we bring the ramp.'],
    ] },
    listing: ['Ways to dine', '[Placeholder prices] Before tax.'],
    about: ['The room and the kitchen', 'A short menu, cooked by the people you can see.'],
    story: ['One menu', '{{company}} serves one menu because it lets the kitchen buy little and often.\n\nIt changes on the first of the month. What does not arrive is not served, and we say what has replaced it.\n\n[Placeholder] Food business licence: [number].'],
    values: [['Buy that morning', 'Nothing is kept for show.'], ['Name the source', 'Ask and we will tell you who grew or caught it.'], ['No second sitting rush', 'The table is yours for the evening.']],
    contact: ['Reserve a table', 'Tell us the date, the sitting, how many of you and anything you cannot eat. We reply to confirm; a request is not a booking until we do.'],
    hours: 'Dinner Tuesday to Saturday\nSunday lunch\nClosed Monday',
    policies: ['A request becomes a booking when we confirm it.', 'Cancel 48 hours ahead and the deposit is returned.'],
  },
  pages: [
    {
      slug: 'menu', title: 'This month’s menu', menu: 'Menu', intro: '[Placeholder menu and prices] Seven courses. ₹3,800 a guest; drinks pairing ₹1,900.',
      blocks: (h) => [
        h.prices('rows', 'plain', '', MENU),
        h.words('Please tell us about allergies when you reserve. Dishes may contain nuts, dairy, shellfish, mustard or gluten.', 'soft'),
      ],
    },
    {
      slug: 'private', title: 'The private room', menu: 'Private room', intro: 'One table behind its own door, for six to twelve.',
      sections: [
        ['What it includes', 'The month’s menu, your own server and one sitting with no one waiting for the table.'],
        ['What it costs', '[Placeholder] A minimum spend of ₹42,000, including food and drink, before tax.'],
        ['Notice', 'Seven days, with a deposit of [amount].'],
        ['Speeches and music', 'Speak as long as you like. No amplified music.'],
      ],
    },
    ...legalPages({ collect: 'Your name, phone number and email, the date and party size, and the allergies or diet you tell us about.', cancel: 'Cancel 48 hours ahead and the deposit is returned. Later than that, it is kept.' }),
  ],
  aboutPage: textAbout('Reserve a table'),
  home: (h) => [
    h.hero('plate', { image: photo('fruit'), to: '/contact/', second: '/menu/', points: ['Willem Kalf, Wineglass and a Bowl of Fruit, 1663 (placeholder picture)'] }),
    h.prices('rows', 'soft', 'This month’s menu|[Placeholder menu] ₹3,800 a guest', MENU),
    h.feature('Bought that morning|The market decides', 'The fish is whatever the boats brought in. The greens come from two farms in the hills. When something does not arrive, the menu changes and we tell you.', { layout: 'side', image: photo('kitchen'), button: 'About the kitchen', to: '/about/' }),
    h.hours('split', 'soft', 'Sittings|[Placeholder times]', SITTINGS),
    h.plans('rows', 'plain', 'What an evening costs|[Placeholder prices] Before tax', COSTS, 'Ask for this'),
    h.feature('The private room|Six to twelve', 'One table behind its own door, the same menu and nobody waiting for your seats.', { layout: 'side', side: 'right', tone: 'soft', image: photo('sweets'), button: 'About the room', to: '/private/' }),
    h.reasons('grid', 'plain'),
    h.faq('split', 'soft'),
    h.visit('plain', 'Finding the door', 'A green door beside the old post office. Ring once.', [['Address', '12 Sample Street, Your City'], ['Parking', '[Placeholder] In the square, after 7 pm'], ['Phone', '+91 00000 00000']], { button: 'Reserve a table', image: photo('plums') }),
  ],
});
