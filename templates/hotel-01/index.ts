import { studioTemplate } from '../studio-kit/design';
import type { Composer } from '../studio-kit/home';
import { legalPages } from '../studio-kit/legal';
import type { TemplateFile } from '../types';
import { PHOTOS, type PhotoName } from './photos';

/** Each photograph as a small SVG file, which the site can serve and cache like any other asset. */
const assets: TemplateFile[] = (Object.entries(PHOTOS) as Array<[PhotoName, (typeof PHOTOS)[PhotoName]]>).map(([name, p]) => ({
  path: `assets/photos/${name}.svg`,
  kind: 'data',
  content: `<svg xmlns="http://www.w3.org/2000/svg" width="${p.w}" height="${p.h}" viewBox="0 0 ${p.w} ${p.h}"><image width="${p.w}" height="${p.h}" href="data:image/webp;base64,${p.data}"/></svg>`,
}));
const photo = (name: PhotoName) => `/assets/photos/${name}.svg`;

const ask = (room: string) => `/contact/?about=${encodeURIComponent(room)}`;

/** One room: a large photograph beside its description, rate and the facts people compare. */
const room = (h: Composer, name: string, rate: string, words: string, facts: string, image: PhotoName, side: 'left' | 'right') =>
  h.feature(`${name}|${rate} a night for two, with breakfast`, `${words}\n\n${facts}`, { layout: 'side', side, image: photo(image), button: `Ask about the ${name.toLowerCase()}`, to: ask(name) });

/** The same four rooms side by side, used on the home page and the rates page. */
const roomRates = (h: Composer) =>
  h.prices('rows', 'soft', 'Compare the rooms|[Placeholder prices] Per night, with breakfast', [
    ['Lake room', 'One double bed · Lake view · Sleeps 2', '₹5,800'],
    ['Corner suite', 'One king bed and a daybed · Lake and garden view · Sleeps 3', '₹7,200'],
    ['Pine room', 'One double bed · Hill view · Sleeps 2', '₹4,200'],
    ['Courtyard room', 'One double bed · Courtyard view · Sleeps 2', '₹4,800'],
    ['Whole house', 'All four rooms · Every view · Sleeps 9', '₹21,000'],
  ]);

/**
 * A small guesthouse by a lake. The visitor wants to see each room, compare rates and ask for dates.
 * Photographs carry the page; rooms follow one another like pages of a book. Warm whites, one lake
 * blue, Marcellus over Archivo, square corners, hairline rules.
 */
export const hotel01 = studioTemplate({
  id: 'hotel-01',
  name: 'Lakewell House',
  version: '1.1.0',
  description: 'A lakeside guesthouse with large photography, each room described and compared, nightly rates, directions and requests for dates.',
  kind: 'hotel',
  plain: true,
  schemaType: 'LodgingBusiness',
  listing: 'Rooms',
  enquire: 'Ask for dates',
  words: { all: 'Rooms and extras', search: 'Search rooms', one: 'room', many: 'rooms', ready: 'Ask for your dates', assure: ['Breakfast included with rooms', 'Dates confirmed by message', 'No payment on this website'] },
  galleryLabel: 'Photographs',
  theme: { primary: '#1d4a55', accent: '#1d4a55', bg: '#f8f7f4', surface: '#ffffff', alt: '#eeece6', ink: '#1b1c1a', muted: '#52544d', line: '#cbc9c0', dark: '#1b1c1a', radius: '0px' },
  accentInk: '#1d4a55',
  head: 'marcellus',
  body: 'archivo',
  header: 'bar',
  footer: 'ledger',
  card: 'plain',
  view: 'wide',
  contact: 'split',
  about: 'wide',
  gallery: 'grid',
  assets,
  css: `.sec-head,.story-copy,.show-item,.benefit,.b-steps li,.b-plans article{animation:none}
h1,h2,h3{font-weight:400;letter-spacing:-.01em}:root{--fs-hero:clamp(3rem,6.4vw,6rem);--lh-hero:1;--fs-h2:clamp(1.9rem,3.2vw,2.8rem);--fs-page:clamp(2.6rem,5vw,4.4rem)}
.brand{font:400 1.6rem/1 var(--serif)}
.sec{padding-block:clamp(56px,7vw,104px)}.sec-head,.sec-head.center{text-align:left;margin-bottom:36px}.sec-head .lead{margin-inline:0}
.hy{padding-block:clamp(48px,7vw,96px) 40px}.hy .btn.ghost{border-color:var(--ink)}.hy-facts{border-top:1px solid var(--ink);font-variant-numeric:tabular-nums}.hy-facts dt{font-weight:600}
.show-grid .show-item:only-child .show-pic{aspect-ratio:4/3}@media(min-width:760px){.show-grid .show-item:only-child .show-pic{aspect-ratio:21/9}}
.sec:has(>.wrap>.show-grid>.show-item:only-child){padding-top:0}
.show-cap strong{font:400 1.3rem/1.3 var(--serif)}.show-cap small{opacity:1;color:var(--muted)}
.it-side{padding-block:clamp(40px,5vw,72px);border-top:1px solid var(--line)}.story-art .b-img{aspect-ratio:3/2;object-fit:cover}
@media(min-width:900px){.it-side .story-grid{grid-template-columns:7fr 5fr;gap:64px}.it-side .story-grid.flip{grid-template-columns:5fr 7fr}}
.story-copy .eyebrow{color:var(--ink);font-weight:500;font-variant-numeric:tabular-nums}
.b-rows,.b-faq{max-width:none}.b-rows li{align-items:baseline;padding:20px 0;border-color:var(--line);font-variant-numeric:tabular-nums}.b-rows strong{font:400 1.35rem/1.3 var(--serif)}.b-rows small{opacity:1;color:var(--muted)}.b-rows li>span:last-child{white-space:nowrap}
.pl-split .wrap,.fq-split .wrap{display:grid;gap:16px}@media(min-width:900px){.pl-split .wrap,.fq-split .wrap{grid-template-columns:4fr 8fr;gap:64px}}
.card-media{aspect-ratio:4/3;background:var(--alt)}.card-title{font:400 1.4rem/1.25 var(--serif)}.card-cat{color:var(--muted)}
.visit-art .b-img{aspect-ratio:4/5}`,
  copy: {
    announcement: '',
    footer: 'A guesthouse by the lake, with four rooms and breakfast.',
    hero: { title: 'Four rooms beside the lake.', text: 'Lakewell House is a small guesthouse. Take one room or the whole house. Tell us your dates and we will confirm what is free.', button: 'Compare rates', second: 'Ask for dates' },
    categories: ['Stay, at the table, out and about', ''],
    featured: ['Rooms', 'Rates are per night for two, with breakfast.'],
    reasons: { title: 'With every room', items: [
      ['Breakfast', 'Cooked to order from 8 to 10.30, indoors or on the porch.', ''],
      ['Hot water and linen', 'Cotton sheets and towels, changed every other day or when you ask.', ''],
      ['Parking', 'Space for your car inside the gate, and a bed for your driver on request.', ''],
      ['Help with the day', 'Walks, a boat, a driver: ask at breakfast and we will arrange it.', ''],
    ] },
    promo: ['Take the whole house', 'All four rooms, the porch and the long table, for up to nine people.', 'Ask about the whole house'],
    reviews: { title: 'From our guests', items: [] },
    faq: { title: 'Before you book', items: [
      ['How do I book?', 'Send us your dates, the number of people and the room you would like. We reply by message to confirm. Nothing is paid on this website.'],
      ['When are check-in and check-out?', 'Check-in is from 2 pm and check-out is by 11 am. Ask if you need to leave bags earlier or later.'],
      ['Can we bring children?', 'Yes. The lake is not fenced, so children need an adult with them near the water.'],
      ['Are pets welcome?', 'Please ask before you book, so that we can tell you which room suits.'],
      ['Do you serve lunch and dinner?', 'Yes, if you tell us by ten in the morning. Meals other than breakfast are charged separately.'],
    ] },
    listing: ['Rooms and extras', '[Placeholder prices] Rooms are per night for two with breakfast. Extras are charged per person.'],
    about: ['The house', 'A small guesthouse beside the lake, looked after by the people who live next door.'],
    story: ['A house with four rooms', '{{company}} is a private house opened to guests. There are four rooms, a porch, and a table where breakfast is served.\n\nThe house is kept small so that somebody can answer your questions, cook your breakfast and notice when you need something.\n\n[Placeholder] Write here who runs the house, when it opened and its registration number.'],
    values: [['Clear rates', 'The nightly rate and what it includes are written down before you confirm.'], ['Food from nearby', 'We buy from the market and the dairy down the road.'], ['Quiet evenings', 'No music outdoors after nine.']],
    contact: ['Ask for dates', 'Tell us your dates, how many of you are coming and which room you would like.'],
    hours: 'Check-in from 2 pm\nCheck-out by 11 am',
    gallery: ['Photographs', 'These are placeholder photographs. They do not show this house or its surroundings; replace them with your own.', []],
    policies: ['We hold your dates for two days and confirm by message.', 'Change or cancel without charge up to seven days before you arrive.'],
  },
  pages: [
    {
      slug: 'rates', title: 'Rates', menu: 'Rates', intro: '[Placeholder prices] Replace every rate with your own before publishing.',
      sections: [
        ['What the room rate includes', 'The room for two, breakfast, hot water, linen and parking. Taxes: [state whether included].'],
        ['Extra guests', 'The corner suite takes a third person on the daybed for ₹1,200 a night, breakfast included.'],
        ['Booking and cancelling', 'We hold your dates for two days. Change or cancel without charge up to seven days before you arrive; after that the first night is charged.'],
      ],
      blocks: (h) => [
        roomRates(h),
        h.prices('rows', 'plain', 'Meals and extras|[Placeholder prices] Per person unless stated', [['Lunch or supper', 'Order by ten in the morning', '₹900'], ['Picnic basket', 'Packed for a day out', '₹650'], ['Morning boat', 'One hour, with a boatman', '₹1,200'], ['Station pickup', 'Per car, one way', '₹800'], ['Tea on the porch', 'With something baked', '₹350'], ['Early tea at the jetty', 'A flask, carried down at sunrise', '₹250'], ['Lake shore walk', 'Two hours, with a local guide', '₹800']]),
      ],
    },
    ...legalPages({ collect: 'Your name, how to reach you, your dates and anything you tell us about your stay. Identity documents required by law are recorded at the house, not on this website.', cancel: 'Change or cancel without charge up to seven days before arrival. After that the first night is charged.' }),
  ],
  aboutPage: (h, ctx) => [
    h.b('Section', { tone: 'plain', padding: 'small', content: [
      h.b('Heading', { title: ctx.text('about', 'hero', 'title'), size: 'hero', align: 'left' }),
      h.b('Text', { text: ctx.text('about', 'hero', 'description'), format: 'paragraph', size: 'large', align: 'left' }),
    ] }),
    h.feature(ctx.text('about', 'story', 'title'), `${ctx.text('about', 'story', 'description')}\n\nThe photographs on this page are placeholders and do not show this house.`, { layout: 'side', side: 'left', image: photo('porch') }),
    h.feature('At the table', 'Breakfast is cooked when you come down. Lunch and supper are made if you ask by ten.', { layout: 'side', side: 'right', image: photo('breakfast'), button: 'See rates', to: '/rates/' }),
    h.b('Cards', { title: ctx.text('about', 'values', 'title'), layout: 'rows', tone: 'soft', items: ctx.list('about', 'values', 'items').map((v) => ({ icon: '', title: String(v.title ?? ''), text: String(v.description ?? '') })) }),
  ],
  home: (h) => [
    h.hero('brief', { to: '/rates/', second: '/contact/', points: ['Rooms|Four, or the whole house', 'Rates|From ₹4,200 a night (placeholder)', 'Check-in|From 2 pm, out by 11 am', 'Address|12 Sample Street, Your City (placeholder)'] }),
    h.show('grid', 'plain', '', [['The lake at first light', '', 'Placeholder photograph, not the view from this house', undefined, photo('mistLake')]], ''),
    h.b('Section', { tone: 'plain', padding: 'small', content: [
      h.b('Heading', { title: 'Room by room', size: 'large', align: 'left' }),
      h.b('Text', { text: 'Each room has its own bathroom. The photographs are placeholders and do not show these rooms.', format: 'paragraph', size: 'large', align: 'left' }),
    ] }),
    room(h, 'Lake room', '₹5,800', 'White walls, a tall window facing the water and a chair to sit in while it gets light.', 'One double bed · Lake view · Sleeps 2 · First floor', 'whiteRoom', 'left'),
    room(h, 'Corner suite', '₹7,200', 'The largest room, with windows on two sides, an armchair and a daybed for a third person.', 'One king bed and a daybed · Lake and garden view · Sleeps 3 · First floor', 'curtainRoom', 'right'),
    room(h, 'Pine room', '₹4,200', 'A small timber-lined room under the roof. It is the warmest in winter and the simplest.', 'One double bed · Hill view · Sleeps 2 · Top floor, by stairs', 'cabinRoom', 'left'),
    room(h, 'Courtyard room', '₹4,800', 'On the ground floor, away from the road, with a full-height curtain and soft light in the evening.', 'One double bed · Courtyard view · Sleeps 2 · Ground floor, no steps', 'panelRoom', 'right'),
    roomRates(h),
    h.hours('split', 'plain', 'Meals|Tell us about anything you cannot eat', [['Breakfast', '8 to 10.30'], ['Tea on the porch', '4.30 to 6'], ['Lunch', '1 to 2.30, order by 10'], ['Supper', '8 to 9.30, order by 10']]),
    h.show('mosaic', 'plain', 'Around the house|Placeholder photographs', [
      ['The shore', 'A walking path follows the water.', '', undefined, photo('hillLake')],
      ['On the water', 'A boatman can take you out early.', '', undefined, photo('boat')],
      ['The terrace', 'Chairs facing the evening.', '', undefined, photo('terrace')],
      ['Breakfast', 'Indoors or out.', '', undefined, photo('breakfast')],
    ], '/gallery/'),
    h.reasons('rows', 'soft'),
    h.visit('plain', 'Getting here', 'Send us your train or flight and we will reply with directions, or arrange a car.', [['Address', '[Placeholder] 12 Sample Street, Your City'], ['By train', '[Placeholder] Nearest station, 40 minutes by car'], ['By air', '[Placeholder] Nearest airport, 2 hours 30 minutes by car'], ['By road', '[Placeholder] Turn-off and landmark. Parking inside the gate']], { button: 'Ask for directions', image: photo('porch') }),
    h.faq('split', 'plain'),
    h.promo('strip'),
  ],
});
