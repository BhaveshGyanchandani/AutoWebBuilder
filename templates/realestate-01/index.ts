import { studioTemplate } from '../studio-kit/design';
import { legalPages } from '../studio-kit/legal';
import { textAbout } from '../studio-kit/text-about';
import { planAssets } from './plans';

/**
 * A local estate agent. A buyer or tenant is comparing: price, area, rate, plan and the catch. So the
 * homes are set out as a register that reads across, with the drawback written next to the price.
 * Archivo, white and slate with one brick accent, hairline rules, square corners, no shadows.
 */
type Row = [string, string, string];
const COMPARE: Row[] = [
  ['3 bed apartment, tenth floor', '1,450 sq ft · ₹6,759 a sq ft · East facing. Catch: one shared lift for two flats a floor.', '₹98,00,000'],
  ['Four bed villa with garden', '3,100 sq ft · ₹6,935 a sq ft · Own gate. Catch: the road floods in heavy rain.', '₹2,15,00,000'],
  ['Studio apartment', '480 sq ft · ₹8,750 a sq ft · Near the station. Catch: you will hear the trains.', '₹42,00,000'],
  ['Corner plot', '2,160 sq ft · ₹2,500 a sq ft · Two road sides. Catch: water line not yet laid.', '₹54,00,000'],
  ['Office floor', '1,800 sq ft · ₹6,944 a sq ft · Lift and backup. Catch: four parking places only.', '₹1,25,00,000'],
  ['2 bed flat to rent', '920 sq ft · Deposit two months. Catch: kitchen gets no direct sun.', '₹32,000 a month'],
  ['Row house to rent', '1,200 sq ft · Deposit three months. Catch: steep stairs.', '₹48,000 a month'],
];
const COSTS: Row[] = [
  ['Stamp duty and registration', 'Set by the state; we give the figure for the home you pick', '[rate] %'],
  ['Our fee, buying', 'Paid on completion, the same for everybody', '[rate] %'],
  ['Our fee, renting', 'Only if you move in', 'Half a month'],
  ['Legal check', 'By our lawyer, before a home is listed', 'Included'],
  ['Your own lawyer', 'Recommended', 'Their fee'],
];

export const realestate01 = studioTemplate({
  id: 'realestate-01',
  name: 'Keyturn Homes',
  description: 'An estate agent with a side-by-side register of homes, floor plans, total buying costs and viewing requests.',
  kind: 'realestate',
  plain: true,
  outline: true,
  schemaType: 'RealEstateAgent',
  listing: 'Homes',
  enquire: 'Arrange a viewing',
  words: { all: 'All homes', search: 'Bedrooms, plot or rent', one: 'home', many: 'homes', ready: 'Available to view', assure: ['Visited by us', 'Papers checked', 'Drawbacks listed'] },
  theme: { primary: '#22303c', accent: '#a5381f', bg: '#ffffff', surface: '#ffffff', alt: '#eef0f2', ink: '#1b2229', muted: '#4d5964', line: '#c9d0d6', dark: '#1b2229', radius: '0px' },
  accentInk: '#a5381f',
  head: 'archivo',
  header: 'desk',
  footer: 'sheet',
  card: 'square',
  view: 'list',
  contact: 'split',
  about: 'letter',
  assets: planAssets,
  css: `h1,h2,h3{font-weight:800;letter-spacing:-.025em}:root{--fs-hero:clamp(2.3rem,4.4vw,3.9rem);--fs-h2:clamp(1.6rem,2.6vw,2.2rem);--fs-page:clamp(2.2rem,4.6vw,3.4rem)}
.b-section h2{font-size:1.5rem}.b-section .b-hero-title~* h2{margin-top:1em}
.sec{padding-block:clamp(44px,5.6vw,80px)}.sec-head,.sec-head.center{text-align:left}.sec-head .lead{margin-inline:0}.b-rows,.b-faq{max-width:none}
.hx-finder{padding-block:clamp(36px,5vw,64px);background:var(--alt)}.hx-finder .hx-in{display:block}.hx-finder .hx-art,.hx-finder .hx-points{display:none}.hx-finder .hx-copy{text-align:left;max-width:760px;margin:0;align-items:flex-start}.hx-finder .lead{margin-inline:0}.hx-finder .cta-row{justify-content:flex-start}.hx-find{margin-inline:0;border:2px solid var(--ink);background:var(--surface)}
.pl-rows .b-rows{border-top:3px solid var(--ink);gap:0}.pl-rows .b-rows li{display:grid;gap:4px 28px;padding:18px 0;border-bottom:1px solid var(--line)}.pl-rows .b-rows li>span:first-child{display:contents}
.pl-rows .b-rows strong{max-width:none;font:700 1.15rem/1.35 var(--sans)}.pl-rows .b-rows small{color:var(--muted);margin:0;font-size:.98rem}.pl-rows .b-rows li>span:last-child{text-align:left;font:800 1.25rem/1.3 var(--sans);font-variant-numeric:tabular-nums}
@media(min-width:860px){.pl-rows .b-rows li{grid-template-columns:3fr 6fr 2fr;align-items:baseline}.pl-rows .b-rows li>span:last-child{text-align:right}}
.card-media{aspect-ratio:4/3;background:var(--alt)}.card-media img{object-fit:contain}.pv-list .card{grid-template-columns:minmax(96px,220px) 1fr}
.gallery img{object-fit:contain;background:var(--alt)}
.fq-split .wrap,.pl-split .wrap{display:grid;gap:16px}@media(min-width:900px){.fq-split .wrap,.pl-split .wrap{grid-template-columns:4fr 8fr;gap:64px}}
.sp-grid .b-steps li::before{color:var(--accent-ink);opacity:1;font:800 1.5rem/1 var(--serif)}
.pl-rows .b-rows small{opacity:1}.story-art:empty{display:none}.story-grid:has(.story-art:empty){grid-template-columns:minmax(0,68ch)}
.hx-finder .hx-copy{display:flex;flex-direction:column}.hx-finder .cta-row{margin-top:8px}.hx-find{width:100%;max-width:520px}
.b-visit .visit-in{grid-template-columns:1fr}.b-visit .visit-art{display:none}`,
  copy: {
    announcement: 'Viewings every day, 9 am to 7 pm',
    footer: 'Homes, plots and offices, listed with their drawbacks.',
    hero: { eyebrow: 'Sales and rentals in [your area]', title: 'Every home, with its catch written down.', text: 'We visit each place and check the papers before listing it. Compare price, area and drawbacks below.', button: 'See all homes', second: 'Sell or let with us' },
    categories: ['Buy, rent or build', ''],
    featured: ['On the books now', '[Placeholder listings] Plans are not to scale.'],
    reasons: { title: 'What is checked before a home is listed', items: [
      ['Title and dues', 'A lawyer reads the ownership papers, tax receipts and society dues.', ''],
      ['Area', 'We measure the carpet area and say which figure the price is worked on.', ''],
      ['Two visits', 'Once by day, once in the evening, for noise, parking and light.', ''],
      ['Water and power', 'Supply hours, backup and last year’s bills where the owner has them.', ''],
    ] },
    promo: ['Selling or letting?', 'We visit, measure and give you a price range with the sales behind it.', 'Ask for a valuation'],
    reviews: { title: 'From buyers and tenants', items: [['[Buyer name]', '[A real review goes here.]'], ['[Tenant name]', '[A real review goes here.]']] },
    faq: { title: 'Before you sign anything', items: [
      ['What will it cost besides the price?', 'Stamp duty, registration, our fee and moving. We put all of it on one page before you make an offer.'],
      ['Can you help with a loan?', 'We can introduce you to lenders. We take no commission from them.'],
      ['Are the papers really checked?', 'By a lawyer we pay. Have your own lawyer read them too; we send everything.'],
      ['Which area figure do you quote?', 'Carpet area, the floor you can walk on. Where only built-up area is known, we say so.'],
    ] },
    listing: ['All homes', '[Placeholder listings] Prices as asked by the owner.'],
    about: ['Two people and a measuring tape', 'A small agency that writes down what the photographs leave out.'],
    story: ['Why the catch is printed', 'A home with a problem still sells, to somebody who does not mind that problem. {{company}} writes it down so that only those people come to see it.\n\n[Placeholder] Estate agent registration: [number]. Areas covered: [names].'],
    values: [['Visit twice', 'At different hours.'], ['Say the catch', 'Before the viewing, not after.'], ['One fee', 'Told on the first call.']],
    contact: ['Arrange a viewing', 'Which home, and when suits you? Or tell us your budget and what you cannot do without.'],
    hours: 'Every day, 9 am to 7 pm',
    policies: ['We reply the same day with two possible times.', 'Move or cancel a viewing whenever you like.'],
  },
  pages: [
    {
      slug: 'buying', title: 'Buying and renting costs', menu: 'Costs', intro: '[Placeholder figures] Everything you pay beyond the price, and the order things happen in.',
      blocks: (h) => [
        h.prices('rows', 'plain', 'Costs on top of the price', COSTS),
        h.steps('grid', 'soft', 'From viewing to keys', [['View', 'By day and again in the evening.'], ['Offer', 'With the recent sales we know of beside it.'], ['Papers', 'Our lawyer, then yours.'], ['Keys', 'Meter readings and a list of what stays.']]),
      ],
    },
    {
      slug: 'sell', title: 'Sell or let with us', menu: 'Selling', intro: 'What we need from you and what you get back.',
      sections: [
        ['Bring these', 'Ownership papers, the latest tax receipt, society dues and any approved plan.'],
        ['We then', 'Visit, measure, photograph and draw the plan, and give you a price range.'],
        ['What we print', 'The drawbacks too. You see the listing before it goes out and can withdraw it.'],
        ['Fee', '[Placeholder] [rate] % on completion of a sale; [amount] for a letting. Nothing to list.'],
      ],
    },
    ...legalPages({ collect: 'Your name, phone number and email, what you are looking for, and ownership documents if you sell or let through us.', cancel: 'A viewing can be moved or cancelled at any time. An agreement to sell or let can be ended with [number] days’ notice.' }),
  ],
  aboutPage: textAbout('Arrange a viewing'),
  home: (h) => [
    h.hero('finder', { to: '/service/', second: '/sell/' }),
    h.prices('rows', 'plain', 'Compare what is on the books|[Placeholder listings] Carpet area and asking price', COMPARE),
    h.products('list', 4, 'soft'),
    h.reasons('grid', 'plain'),
    h.prices('split', 'soft', 'Costs on top of the price|[Placeholder figures]', COSTS),
    h.steps('grid', 'plain', 'From viewing to keys', [['View', 'By day and again in the evening.'], ['Offer', 'With the recent sales we know of beside it.'], ['Papers', 'Our lawyer, then yours.'], ['Keys', 'Meter readings and a list of what stays.']]),
    h.feature('See it at half past six|Before you make an offer', 'That is when you hear the neighbours, find out where the cars go and see which rooms get dark first.', { tone: 'soft', button: 'Arrange an evening viewing', to: '/contact/' }),
    h.reviews('grid', 'plain'),
    h.faq('split', 'soft'),
    h.visit('plain', 'The office', 'Bring your budget and a list of what you cannot do without.', [['Address', '12 Sample Street, Your City'], ['Open', 'Every day, 9 am to 7 pm'], ['Registration', '[number]']], { button: 'Arrange a viewing' }),
  ],
});
