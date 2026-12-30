import { classicDefinition } from '../storefront-kit/classic-definition';
import { longHome } from '../builder/library';
import { classicStore } from '../storefront-kit/classic-store';

export const cafe01Definition = classicDefinition(
  { id: 'cafe-01', name: "Corner Table Café", category: 'ecommerce', version: '1.0.0', description: "A warm café store with a menu feel.", features: ['products', 'categories', 'search', 'filters', 'cart', 'checkout', 'seo'] },
  {
    global: { announcement: { text: "Coffee roasted this week · Order ahead and skip the queue" }, footer: { description: "Coffee, plates and things to take home." } },
    home: { hero: { eyebrow: "Café · {{company}}", title: "Pull up a chair.", description: "Good coffee and simple food from {{company}}, to eat in or take away.", buttonText: "See the menu" } },
  },
);

export const cafe01 = classicStore(cafe01Definition, {
  kind: 'cafe',
  theme: { primary: '#2f4034', accent: '#b4552d', bg: '#f3ecdf', alt: '#e9dfcc', line: '#cdbfa4', radius: '4px' },
  css: ".hero{background:var(--primary);color:#f3ecdf}.hero .lead,.hero .pill,.hero .eyebrow{color:#f3ecdf}.hero.hero-xl h1{font-size:clamp(3rem,6vw,5.4rem);font-style:italic;font-weight:400}.hero .btn{background:#f3ecdf;border-color:#f3ecdf;color:#1d281f}.hero .btn.ghost{background:transparent;color:#f3ecdf}.hero .scene{background:#f3ecdf;border-radius:4px;padding:20px}",
  start: (ctx) => longHome({ eyebrow: ctx.text('home', 'hero', 'eyebrow'), title: ctx.text('home', 'hero', 'title'), text: ctx.text('home', 'hero', 'description'), buttonText: ctx.text('home', 'hero', 'buttonText'), buttonLink: ctx.listing.path }, ['marquee-brand','shop-menu','shop-fresh','about-zigzag','prices-dark','gallery-three','reviews-cards','hours-week','faq-long','cta-band'], 'cafe'),
});
