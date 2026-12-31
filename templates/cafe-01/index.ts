import { studioTemplate } from '../studio-kit/design';
import { legalPages } from '../studio-kit/legal';

/**
 * A neighbourhood café. A visitor wants to know if it is open and what there is to eat, so the page is
 * the menu card from the door: name, hours, menu, how to find the place. No drawings.
 * Bricolage Grotesque headings at -0.02em, Figtree 17px; 8px steps; bottle green and one brick; square
 * corners; double rules where a printed menu would have them.
 */
export const cafe01 = studioTemplate({
  id: 'cafe-01',
  name: 'Corner Table Café',
  version: '2.1.0',
  description: 'A neighbourhood café with its opening hours and printed menu up front, ordering ahead, beans to take home and directions.',
  kind: 'cafe',
  plain: true,
  schemaType: 'CafeOrCoffeeShop',
  listing: 'Order',
  words: { all: 'Everything you can order', search: 'Search the menu', add: 'Add to order', one: 'item', many: 'items', assure: ['Ready in ten minutes', 'Oat milk, no extra', 'Pay at the counter or here'] },
  theme: { primary: '#1f3f35', accent: '#a3441a', bg: '#ffffff', surface: '#ffffff', alt: '#edf1ea', ink: '#17231d', muted: '#48574e', line: '#c6d0c4', dark: '#142820', radius: '0px' },
  accentInk: '#963d15',
  head: 'bricolageGrotesque',
  body: 'figtree',
  header: 'stack',
  footer: 'centre',
  card: 'line',
  view: 'list',
  contact: 'cards',
  about: 'letter',
  css: `.sec-head,.story-copy,.show-item,.benefit,.b-steps li,.b-plans article{animation:none}
h1,h2,h3{font-weight:700;letter-spacing:-.02em}:root{--fs-hero:clamp(2.8rem,7vw,5.6rem);--lh-hero:1;--fs-h2:clamp(1.6rem,2.8vw,2.3rem);--fs-page:clamp(2.2rem,4vw,3.2rem)}body{font-size:17px}
.sec{padding-block:clamp(40px,5vw,72px)}.pl-rows .wrap,.b-faq{max-width:808px;margin-inline:auto}.sec-head{text-align:center;margin-inline:auto;margin-bottom:24px}.sec-head .lead{margin-inline:auto}
.pl-rows .sec-head h2,.pl-board .sec-head h2{border-block:4px double currentColor;padding-block:10px;max-width:none}
.b-rows li{font-variant-numeric:tabular-nums}
.b-visit .visit-in{grid-template-columns:1fr;max-width:760px}.b-visit .visit-art{display:none}
.card-title{font-weight:700}`,
  copy: {
    announcement: 'Order ahead and collect at the counter',
    footer: 'Coffee, plates and things to take home.',
    hero: { title: '{{company}}', text: 'Coffee, hot plates and bread on the corner of Sample Street. Open every day.', button: 'Order ahead', second: 'Find us' },
    categories: ['Drink, eat, take home', ''],
    featured: ['On the counter', 'Made here this morning. When it is gone, it is gone.'],
    reasons: { title: 'House habits', items: [
      ['We roast on Tuesdays', 'Small batches, in the back room.', ''],
      ['Bring your own cup', 'You pay ₹20 less.', ''],
      ['Stay a while', 'One coffee keeps the table. The sockets are by the window.', ''],
    ] },
    promo: ['Beans on your doorstep', 'A bag every week or two, ground for your pot, roasted the day before it leaves.', 'Start a bean order'],
    reviews: { title: 'From our customers', items: [] },
    faq: { title: 'Asked at the counter', items: [
      ['Can I order ahead?', 'Yes. Order here and it is ready in about ten minutes.'],
      ['Do you have oat milk?', 'Oat and soy, for no extra charge.'],
      ['Can I work from here?', 'Please do. After one o’clock on Sundays we ask for the big tables back.'],
      ['How should I keep the beans?', 'In the bag, closed, in a cupboard. Not in the fridge. Best within a month.'],
    ] },
    listing: ['Order ahead', 'Ready at the counter in about ten minutes.'],
    about: ['The one on the corner', 'Coffee, plates and beans, seven days a week.'],
    story: ['What we do', '{{company}} is a small café on the corner of Sample Street. We bake in the morning, roast on Tuesdays and keep the kitchen open until half an hour before closing.\n\n[Placeholder] Say who runs it, when it opened and where the beans come from.'],
    values: [['Name the estate', 'The bag says where the beans were grown.'], ['Waste little', 'Yesterday’s bread is today’s toast.'], ['Say what is in it', 'Ask about any dish and we will tell you.']],
    contact: ['Come in, or call', 'For cakes, beans and big tables, a message works best.'],
    hours: 'Mon to Fri, 7.30 to 9\nSat and Sun, 8 to 10',
    policies: ['Orders are ready in about ten minutes. We deliver within three kilometres.', 'Something wrong with it? Tell us and we will make it again.'],
  },
  pages: legalPages({ collect: 'Your name, how to reach you, and what you order or write to us.', cancel: 'Orders can be changed or cancelled until we start making them.' }),
  aboutPage: (h, ctx) => [
    h.b('Section', { tone: 'plain', padding: 'small', content: [
      h.b('Heading', { title: ctx.text('about', 'hero', 'title'), size: 'hero', align: 'center' }),
      h.b('Text', { text: ctx.text('about', 'story', 'description'), format: 'paragraph', size: 'large', align: 'left' }),
    ] }),
    h.b('Cards', { title: ctx.text('about', 'values', 'title'), layout: 'rows', tone: 'soft', items: ctx.list('about', 'values', 'items').map((v) => ({ icon: '', title: String(v.title ?? ''), text: String(v.description ?? '') })) }),
  ],
  home: (h) => [
    h.b('Section', { tone: 'plain', padding: 'small', content: [
      h.b('Heading', { title: 'Coffee and hot plates', size: 'hero', align: 'center' }),
      h.b('Text', { text: 'Bread, eggs and coffee on the corner of Sample Street. Open every day.', format: 'paragraph', size: 'large', align: 'center' }),
      h.b('Button', { label: 'Order ahead', link: '/shop/', secondLabel: 'Find us', secondLink: '/contact/', variant: 'solid', align: 'center' }),
    ] }),
    h.hours('board', 'brand', 'Opening hours', [['Monday to Friday', '7.30 am to 9 pm'], ['Saturday and Sunday', '8 am to 10 pm'], ['Kitchen closes', '30 minutes before']]),
    h.prices('rows', 'plain', 'Coffee and tea', [['Flat white', 'Oat or soy at no extra charge', '₹180'], ['Pour over', 'This week’s single estate', '₹210'], ['Cold brew', 'Steeped overnight', '₹220'], ['Masala chai', 'Ginger and cardamom', '₹90']]),
    h.prices('rows', 'plain', 'From the kitchen|Served 8 am to 8 pm', [['Masala toast', 'Sourdough, green chutney', '₹160'], ['Eggs on toast', 'Scrambled or fried', '₹190'], ['Soup and bread', 'Changes daily', '₹220'], ['Banana bread', 'Warm, with butter', '₹140'], ['Lemon tea cake', 'By the slice', '₹150']]),
    h.prices('rows', 'soft', 'Beans to take home|250 g, ground to order', [['House roast', 'Chocolate and toasted nuts', '₹650'], ['Hill estate', 'Orange peel and honey', '₹780'], ['Decaf', 'For after dinner', '₹690']]),
    h.products('list', 4, 'plain', 'Order ahead'),
    h.visit('plain', 'Finding us', 'The green door on the corner. It sticks, so push.', [['Address', '12 Sample Street, Your City'], ['By bus', 'Stop across the road'], ['Seats', 'Indoors and four tables outside'], ['Dogs', 'Welcome indoors and out']], { button: 'Send a message' }),
    h.reasons('rows', 'soft'),
    h.faq('split'),
  ],
});
export const cafe01Definition = cafe01.definition;
