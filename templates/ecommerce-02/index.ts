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
  theme: { primary: '#14573f', accent: '#e07a1f', bg: '#ffffff', alt: '#eef4ea', line: '#d5e2d3', radius: '10px', heading: 'ui-sans-serif,system-ui,"Segoe UI",sans-serif' },
  css: `
h1,h2{font-weight:800;letter-spacing:-.035em}
.hero.hero-xl{background:var(--primary);color:#fff}.hero.hero-xl h1{font-size:clamp(2.8rem,6vw,5.2rem);line-height:.98}
.hero .lead,.hero .pill,.hero .eyebrow{color:#fff}
.hero .btn{background:var(--accent);border-color:var(--accent);color:#1c1204}.hero .btn.ghost{background:transparent;color:#fff;border-color:#fff}
.hero .scene{background:var(--bg);border-radius:var(--radius);padding:24px}
`,
});
