import { studioTemplate } from '../studio-kit/design';
import { photoSet } from '../studio-kit/photos';
import { PHOTOS as PAINTINGS } from '../tasting-01/photos';
import { PHOTOS as ROOMS } from '../hotel-01/photos';

/** Stand-in photographs, CC0; sources are in tasting-01/LICENCES.md, hotel-01/LICENCES.md. */
const { assets, photo } = photoSet({ ...PAINTINGS, ...ROOMS }, ['kitchen', 'fruit', 'plums', 'terrace']);

/** An evening restaurant: a dark room, copper light, and the menu written out like a menu. */
export const restaurant02 = studioTemplate({
  id: 'restaurant-02',
  version: '1.1.0',
  name: 'Copper Pot',
  description: 'A dark, candle-lit restaurant site with a written menu, opening hours, table bookings and online orders.',
  kind: 'restaurant',
  schemaType: 'Restaurant',
  listing: 'Menu',
  words: { all: 'The whole menu', add: 'Add to order', added: 'On your order', cart: 'Your order', search: 'Search the menu', one: 'dish', many: 'dishes', ready: 'On today', assure: ['Cooked when you order', 'Collect or delivered', 'Tell us about allergies'] },
  galleryLabel: 'The room',
  theme: { primary: '#d98c4f', accent: '#e3b04b', bg: '#17211f', surface: '#202d2a', alt: '#1e2a27', ink: '#f4ede0', muted: '#b5b9ae', line: '#3a4844', dark: '#0e1514', radius: '2px' },
  night: true,
  head: 'gloock',
  body: 'figtree',
  header: 'over',
  footer: 'centre',
  card: 'overlay',
  view: 'grid',
  contact: 'picture',
  about: 'poster',
  gallery: 'wide',
  css: `:root{--fs-hero:clamp(3.1rem,8.6vw,8rem);--lh-hero:.95}h1,h2,h3{font-weight:400}.b-cat-menu h3{color:var(--accent)}.pl-board .b-rows strong{font:400 1.35rem/1.3 var(--serif)}`,
  assets,
  copy: {
    announcement: 'Kitchen open from 12 to 3 and 7 to 11. Closed on Mondays',
    footer: 'Slow pots, a hot clay oven and a table by the window.',
    hero: { title: 'Dinner, cooked slowly.', text: 'A small dining room built round a clay oven. Come for the smoke, stay for the black dal, and bring somebody who likes to share.', button: 'Read the menu', second: 'Book a table' },
    categories: ['From the kitchen', 'Everything is cooked to order, so tell us what you leave out.'],
    featured: ['On tables tonight', 'What most people order on a first visit.'],
    reasons: { title: 'How we cook', items: [
      ['One fire', 'Breads, skewers and vegetables all pass through the same clay oven, lit by eleven each morning.', ''],
      ['Twelve hours for the dal', 'It goes on the evening before and nobody is allowed to hurry it.', ''],
      ['Spice ground here', 'We roast and grind once a week, in small amounts, so it still smells of something.', ''],
    ] },
    promo: ['The long table', 'One table, twelve seats and a set menu. For birthdays, families and people who cannot agree on what to order.', 'Ask about the long table'],
    reviews: { title: 'Said on the way out', items: [['Ishaan V.', 'We came for one dish and stayed until they turned the lights up.'], ['Farida M.', 'The dal alone is worth crossing the city for.'], ['Leo T.', 'Warm room, unhurried staff and bread that arrives still puffed.']] },
    faq: { title: 'Before you come', items: [
      ['Do I need to book?', 'For Friday and Saturday evenings, yes. On other days we keep half the room for people who walk in.'],
      ['Can you cook without onion, garlic or nuts?', 'Usually. Write it on your booking or tell the person who seats you, and the kitchen will guide you.'],
      ['Do you deliver?', 'Yes, nearby. Order from the menu here and we will confirm the time.'],
      ['Is there space for children?', 'There is, and a short menu of milder plates to go with it.'],
    ] },
    listing: ['The menu', 'Starters to share, slow pots, breads from the oven and something sweet.'],
    about: ['A room built round a fire', 'Copper pots, a clay oven and a kitchen you can see into.'],
    story: ['It began with one pot', '{{company}} started as a Sunday lunch for friends, cooked in a borrowed pot that was far too large. The friends brought friends. The pot is still here, and so is the habit of cooking for more people than we planned.\n\nWe keep the menu short on purpose. A short menu means everything on it was made today, by somebody who has made it many times.'],
    values: [['Short menu, fresh food', 'If it is on the menu, it was made today.'], ['No hurry', 'Your table is yours for the evening.'], ['Fair kitchen', 'Everybody eats together before we open.']],
    contact: ['Book a table', 'Tell us the day, the time and how many of you there are. We will write back to confirm.'],
    hours: 'Tue to Sun, 12 to 3 and 7 to 11\nClosed on Mondays',
    policies: ['We deliver nearby during opening hours. You will hear from us with the time once you order.', 'If something is wrong with your order, tell us the same day and we will put it right.'],
    gallery: ['The room', 'Forty seats, low light and a view of the oven.', ['The kitchen before service', 'The thali', 'The pantry shelf', 'Something cold', 'The pass', 'The last bowl of the night']],
  },
  home: (h) => [
    h.hero('full', { image: photo('kitchen'), to: '/shop/' }),
    h.show('grid', 'soft', 'From the pantry|Paintings stand in until you add your own food photographs', [['Fish and copper', 'What the pot is for.', 'Kitchen', undefined, photo('kitchen')], ['Fruit and a glass', 'Something to finish on.', 'Table', undefined, photo('fruit')], ['Plums and bread', 'In season.', 'Pantry', undefined, photo('plums')]], '/shop/'),
    h.categories('menu', 'plain'),
    h.visit('soft', 'Find the green door|Two lanes behind the old market', 'There is parking on the square and a bell if the door is shut.', [['Lunch', 'Tue to Sun, 12 to 3'], ['Dinner', 'Tue to Sun, 7 to 11'], ['Closed', 'Mondays']], { button: 'Book a table', scene: 'story' }),
    h.prices('board', 'plain', 'The set evening|One price, five plates, for the whole table.', [['Smoked paneer and pickled onion', 'From the oven', 'First'], ['Pepper mushrooms', 'Dry, hot and quick', 'Second'], ['Clay pot biryani', 'Opened at the table', 'Third'], ['Slow black dal and garlic naan', 'Twelve hours, two minutes', 'Fourth'], ['Saffron kheer', 'Cold, with pistachio', 'Fifth'], ['Tamarind cooler', 'Or a glass of something else', 'Alongside']]),
    h.products('slider', 8),
    h.story('overlap', 'right', 'soft'),
    h.reasons('rows', 'dark'),
    h.reviews('single', 'plain'),
    h.faq('split'),
  ],
});
