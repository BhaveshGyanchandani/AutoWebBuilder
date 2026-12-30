import { classicDefinition } from '../storefront-kit/classic-definition';
import { classicStore } from '../storefront-kit/classic-store';

export const instrument01Definition = classicDefinition(
  {
    id: 'instrument-01',
    name: 'Resonance Music House',
    category: 'ecommerce',
    version: '1.0.0',
    description: 'A warm, wood-toned music instrument store.',
    features: ['instruments', 'products', 'search', 'filters', 'cart', 'checkout', 'seo'],
  },
  {
    global: {
      announcement: { text: 'Every instrument checked and set up before it ships' },
      footer: { description: 'Instruments chosen by players, set up with care.' },
    },
    home: {
      hero: { eyebrow: 'Music house · {{company}}', title: 'Find the instrument that feels like yours.', description: 'Guitars, keys, strings and percussion, each one checked and ready to play.', buttonText: 'Browse instruments' },
      promo: { title: 'Not sure where to start?', description: 'Tell us your level and budget and we will help you choose.', buttonText: 'See instruments' },
    },
    about: { story: { description: '{{company}} began with a simple belief: the right instrument makes you want to practise.' } },
  },
);

export const instrument01 = classicStore(instrument01Definition, {
  kind: 'instrument',
  theme: { primary: '#3a2212', accent: '#a5651f', bg: '#f5efe3', alt: '#eadfca', line: '#d6c6a8', radius: '2px' },
  css: `
.site-header{border-bottom:2px solid var(--ink)}
.hero.hero-xl h1{font-size:clamp(3rem,5.8vw,5rem);line-height:1;font-weight:400}
.hero .scene{background:var(--dark);border-radius:2px;padding:36px}
.hero-photo{border-radius:2px}
.sec-head h2{font-weight:400;font-style:italic}
.card-media{border:1px solid var(--line)}
`,
});
