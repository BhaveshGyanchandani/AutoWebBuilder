import { classicDefinition } from '../storefront-kit/classic-definition';
import { classicStore } from '../storefront-kit/classic-store';

export const ecommerce02Definition = classicDefinition(
  {
    id: 'ecommerce-02',
    name: 'Everyday Market',
    category: 'ecommerce',
    version: '2.0.0',
    description: 'A bright, friendly multi-page store for larger ranges.',
    features: ['products', 'categories', 'search', 'filters', 'cart', 'checkout', 'seo'],
  },
  { home: { hero: { eyebrow: 'Everyday essentials', title: 'Everything you need, in one place.', description: 'Fresh picks and daily favourites from {{company}}, ready to order online.' } } },
);

export const ecommerce02 = classicStore(ecommerce02Definition, {
  theme: { primary: '#0f6b4f', accent: '#f08a24', bg: '#f8fbf7', alt: '#eaf4ea', line: '#d9e8da', radius: '18px' },
});
