import { classicDefinition } from '../storefront-kit/classic-definition';
import { classicStore } from '../storefront-kit/classic-store';

export const ecommerce03Definition = classicDefinition(
  {
    id: 'ecommerce-03',
    name: 'Minimal Shop',
    category: 'ecommerce',
    version: '2.0.0',
    description: 'A calm black-and-white multi-page store for curated collections.',
    features: ['products', 'categories', 'search', 'filters', 'cart', 'checkout', 'seo'],
  },
  { home: { hero: { eyebrow: 'The collection', title: 'Fewer, better things.', description: 'A small, considered range from {{company}}.' } } },
);

export const ecommerce03 = classicStore(ecommerce03Definition, {
  theme: { primary: '#161616', accent: '#8a8172', bg: '#fcfcfb', alt: '#f1f0ed', line: '#e4e2dd', radius: '0px', heading: 'ui-sans-serif,system-ui,sans-serif' },
});
