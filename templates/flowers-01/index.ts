import { classicDefinition } from '../storefront-kit/classic-definition';
import { longHome } from '../builder/library';
import { classicStore } from '../storefront-kit/classic-store';

export const flowers01Definition = classicDefinition(
  { id: 'flowers-01', name: "Petal & Stem", category: 'ecommerce', version: '1.0.0', description: "A soft florist store for bouquets and gifts.", features: ['products', 'categories', 'search', 'filters', 'cart', 'checkout', 'seo'] },
  {
    global: { announcement: { text: "Same-day bouquets when ordered before noon" }, footer: { description: "Flowers for big days and ordinary ones." } },
    home: { hero: { eyebrow: "Florist · {{company}}", title: "Say it with something growing.", description: "Fresh bouquets and plants, arranged by hand at {{company}}.", buttonText: "Choose flowers" } },
  },
);

export const flowers01 = classicStore(flowers01Definition, {
  kind: 'flowers',
  theme: { primary: '#3d5a45', accent: '#b3476b', bg: '#fbf6f4', alt: '#f4e6e4', line: '#e6d2cf', radius: '24px' },
  css: ".btn{border-radius:99px}h1,h2{font-weight:400}.hero.hero-xl h1{font-size:clamp(2.8rem,5.6vw,5rem);line-height:1.02;font-style:italic}.hero .scene{background:var(--alt);border-radius:999px 999px 24px 24px;padding:36px}.hero-photo{border-radius:999px 999px 24px 24px}",
  start: (ctx) => longHome({ eyebrow: ctx.text('home', 'hero', 'eyebrow'), title: ctx.text('home', 'hero', 'title'), text: ctx.text('home', 'hero', 'description'), buttonText: ctx.text('home', 'hero', 'buttonText'), buttonLink: ctx.listing.path }, ['shop-shelves','shop-fresh','plans-three','steps-four','gallery-circles','reviews-six','faq-long','cta-split'], 'flowers'),
});
