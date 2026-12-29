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
  theme: { primary: '#4a2c17', accent: '#b9772f', bg: '#faf6ef', alt: '#f1e8da', line: '#e5d8c3', radius: '6px' },
});
