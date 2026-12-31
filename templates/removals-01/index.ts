import { studioTemplate } from '../studio-kit/design';
import { legalPages } from '../studio-kit/legal';

/**
 * A house-removals firm. A visitor wants a figure, to know what is included and what to do before the
 * day, so the page opens with the size of the move and runs as a plan: price, inclusions, timeline.
 */
export const removals01 = studioTemplate({
  id: 'removals-01',
  name: 'Tailboard Removals',
  description: 'A house-removals firm with a quote starter, prices by home size, what is included, a moving-day timeline and a checklist.',
  version: '1.1.0',
  kind: 'general',
  plain: true,
  schemaType: 'MovingCompany',
  listing: 'Services',
  enquire: 'Get a quote',
  words: { all: 'All services', search: 'Search services', one: 'service', many: 'services', ready: 'Taking bookings', assure: ['Written quote', 'Goods covered in transit', 'No charge to reschedule once'] },
  theme: { primary: '#1d5c3f', accent: '#b7410e', bg: '#ffffff', surface: '#ffffff', alt: '#eff1ec', ink: '#17201a', muted: '#4b5850', line: '#c9d0ca', dark: '#122b1f', radius: '2px' },
  accentInk: '#9a3608',
  head: 'redHatDisplay',
  header: 'tabs',
  footer: 'ledger',
  card: 'line',
  view: 'list',
  contact: 'cards',
  category: {
    layout: 'ledger',
    from: 'from',
    panel: { title: 'Included in every move', facts: [['booking', 'Booking'], ['changes', 'Changing the date']], reasons: true, links: [['Prices by size of home', '/prices/'], ['Moving checklist', '/checklist/']] },
  },
  about: 'half',
  css: `h1,h2,h3{font-weight:800;letter-spacing:-.02em}:root{--fs-hero:clamp(2.4rem,4.8vw,4.2rem);--fs-h2:clamp(1.7rem,2.8vw,2.4rem);--fs-page:clamp(2.2rem,4.4vw,3.4rem)}
.hy-quote{background:var(--alt)}.hy-form{border-color:var(--primary);border-width:0 0 0 8px}
.sec{padding-block:clamp(48px,6vw,80px)}.sec-head,.sec-head.center{text-align:left}.sec-head .lead{margin-inline:0}.b-rows{max-width:none}
.pl-split .wrap,.fq-split .wrap{display:grid;gap:16px}@media(min-width:900px){.pl-split .wrap,.fq-split .wrap{grid-template-columns:4fr 8fr;gap:64px}}.b-faq{max-width:none}
.pl-board .b-rows li{padding:18px 0}.pl-board .b-rows li>span:last-child{font:800 1.4rem/1.2 var(--serif);white-space:nowrap}
.sp-grid .b-steps{grid-template-columns:1fr;gap:0}.sp-grid .b-steps li{display:grid;grid-template-columns:56px 1fr;column-gap:16px;border-top:1px solid var(--line);padding:18px 0}.sp-grid .b-steps li::before{grid-row:span 2;font:800 1.6rem/1.2 var(--serif);color:var(--accent-ink);opacity:1}.sp-grid .b-steps h3{margin:0 0 4px}
.b-visit .visit-in{grid-template-columns:1fr}.b-visit .visit-art{display:none}
.cg-what h2{font:800 1.35rem/1.3 var(--serif)}.cg-ledger .cg-ask{color:var(--accent-ink)}.site-footer .foot-grid>div{min-width:0;overflow-wrap:anywhere}`,
  copy: {
    announcement: 'Month-end dates go first. Ask early if you can',
    footer: 'Household and small office moves, packed with care and unloaded into the right rooms.',
    hero: { title: 'Your whole home, moved in a day.', text: 'Tell us the size of the place. You get a written price after a short video or home survey, and it does not change on the day.', button: 'Start a quote', second: 'What are you moving?' },
    categories: ['Services', ''],
    featured: ['Services', 'Take the whole move or only the part you cannot do yourself.'],
    reasons: { title: 'Included in every move', items: [
      ['Blankets and straps', 'Furniture is wrapped before it leaves the room.', ''],
      ['Dismantle and rebuild', 'Beds and tables taken apart and put back together.', ''],
      ['Transit cover', '[Placeholder] Cover up to [amount] by [insurer].', ''],
      ['Rooms, not the doorstep', 'Boxes go to the room written on them.', ''],
    ] },
    promo: ['Moving in the next fortnight?', 'Ring and ask. A cancelled slot may suit you.', 'Ask about dates'],
    reviews: { title: 'From customers', items: [] },
    faq: { title: 'Questions before booking', items: [
      ['How is the price worked out?', 'By the volume to be moved, the distance, the floors and any lift. We see the home by video or in person first.'],
      ['What can you not carry?', 'Gas cylinders, fuel, paint thinners, plants in soil over long distances, cash and jewellery.'],
      ['Do I need to pack?', 'No. Choose packing and we bring the boxes. If you pack yourself, tape the bases and label each box with its room.'],
      ['What if the date changes?', 'One change is free with three days’ notice.'],
    ] },
    listing: ['Services', 'Starting prices. Your written quote is the one that counts.'],
    about: ['About the firm', 'Our own crews and our own lorries.'],
    story: ['Two people and a hired van', '{{company}} began by moving students at the end of term. The families came next.\n\nWe employ our crews rather than hiring by the day, so the people who carry your things have done it together before.\n\n[Placeholder] Registration: [number]. Goods-in-transit insurer: [name, policy number].'],
    values: [['One written price', 'Agreed before the lorry is booked.'], ['The same crew all day', 'Nobody is swapped halfway.'], ['Damage is reported by us', 'If we mark something, we say so.']],
    contact: ['Get a quote', 'Tell us where from, where to, the date you want and anything heavy or awkward.'],
    hours: 'Office: Mon to Sat, 9 to 6\nCrews: from 7 am',
    policies: ['We reply within one working day with a survey time.', 'One free date change with three days’ notice.'],
  },
  pages: [
    {
      slug: 'prices', title: 'Prices', menu: 'Prices', intro: '[Placeholder prices] Starting figures for a move within the city, ground floor to ground floor.',
      blocks: (h) => [
        h.prices('board', 'plain', 'By size of home', [['One room', 'Small van, two people, half day', 'from ₹4,500'], ['One bedroom', 'Van, three people', 'from ₹8,000'], ['Two bedrooms', 'Lorry, four people', 'from ₹13,000'], ['Three bedrooms or more', 'Lorry, five people', 'from ₹19,000']]),
        h.prices('board', 'soft', 'Added when needed', [['Floor without a lift', 'Per floor', '₹600'], ['Packing materials and labour', 'Two bedrooms', '₹5,500'], ['Piano or safe', 'Surveyed first', 'from ₹3,000'], ['Storage', 'Per month, per container', 'from ₹2,500']]),
      ],
    },
    {
      slug: 'checklist', title: 'Moving checklist', menu: 'Checklist', intro: 'What to do, and when. Print it and cross things off.',
      sections: [
        ['Four weeks before', 'Book the date. Tell your landlord. Ask about lift and parking permission at both ends.'],
        ['Two weeks before', 'Change your address with the bank and post. Arrange the water, power and internet. Start using up the freezer.'],
        ['The week before', 'Pack what you rarely use. Label every box with its room and one line about what is inside.'],
        ['The night before', 'Defrost the fridge. Pack one bag with medicines, chargers, documents and tomorrow’s clothes. Keep it with you.'],
        ['On the day', 'Walk through both homes with the crew leader. Read the meters and photograph them.'],
      ],
    },
    ...legalPages({ collect: 'Your name, phone number, both addresses, moving date and what you tell us about your belongings.', cancel: 'One date change is free with three days’ notice. Later changes may be charged [amount].' }),
  ],
  home: (h) => [
    h.hero('quote', { buttonText: 'Start a quote', secondText: 'What are you moving?', to: '/contact/', points: ['One room', 'One bedroom flat', 'Two bedroom home', 'Three bedrooms or more', 'Small office'] }),
    h.prices('board', 'plain', 'Starting prices|[Placeholder prices] Within the city, ground floor to ground floor', [['One room', 'Small van, two people', 'from ₹4,500'], ['One bedroom', 'Van, three people', 'from ₹8,000'], ['Two bedrooms', 'Lorry, four people', 'from ₹13,000'], ['Three bedrooms or more', 'Lorry, five people', 'from ₹19,000']]),
    h.reasons('grid', 'soft'),
    h.steps('grid', 'plain', 'How a move runs', [['Survey', 'A video call or a visit, about twenty minutes.'], ['Written quote', 'What is included, the crew, the vehicle and the price.'], ['Packing day', 'If you chose packing, the afternoon before.'], ['Moving day', 'Crew arrives at seven. Furniture is wrapped, loaded and rebuilt at the other end.'], ['After', 'Report anything marked or missing within three days.']]),
    h.products('list', 6, 'soft'),
    h.hours('split', 'plain', 'Where we move|[Placeholder] Your own areas', [['Within the city', 'Any day'], ['Up to 200 km', 'Monday to Friday'], ['Between cities', 'Shared lorry, fixed dates']]),
    h.words('Before the day, measure the widest thing you own against the narrowest door or stair it has to pass. Tell us about it in the survey and we will bring what is needed.', 'soft'),
    h.visit('plain', 'The yard', 'Come and see the lorries, or collect boxes.', [['Address', '12 Sample Street, Your City'], ['Box collection', 'Mon to Sat, 9 to 6']], { button: 'Get a quote' }),
    h.faq('split', 'soft'),
  ],
});
