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
  theme: { primary: '#111111', accent: '#c2410c', bg: '#ffffff', alt: '#f3f3f1', line: '#111111', radius: '0px', heading: '"Helvetica Neue",Helvetica,Arial,sans-serif' },
  css: `
h1,h2,h3{font-weight:700;letter-spacing:-.045em}
.site-header{border-bottom:1px solid var(--ink)}
.hero.hero-xl{border-bottom:1px solid var(--ink)}
@media(min-width:960px){.hero.hero-xl .hero-grid{grid-template-columns:1fr;min-height:0}}
.hero.hero-xl h1{font-size:clamp(3.4rem,11vw,9.5rem);line-height:.9;max-width:12ch}
.hero .scene{background:var(--alt);max-height:520px;padding:32px}.hero-photo{border-radius:0;max-width:none;aspect-ratio:21/9}
.pill,.eyebrow{font:600 .9rem var(--sans)}
`,
});
