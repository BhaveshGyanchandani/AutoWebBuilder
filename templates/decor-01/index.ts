import { longHome } from '../builder/library';
import { classicDefinition } from '../storefront-kit/classic-definition';
import { classicStore } from '../storefront-kit/classic-store';

export const decor01Definition = classicDefinition(
  { id: 'decor-01', name: "Hearthstone Home", category: 'ecommerce', version: '1.0.0', description: "Things that make a room feel lived in. One long home page.", features: ['products', 'categories', 'search', 'filters', 'cart', 'checkout', 'seo'] },
  {
    global: { announcement: { text: "Free wrapping on gifts" }, footer: { description: "Things that make a room feel lived in." } },
    home: { hero: { eyebrow: "Home · {{company}}", title: "Rooms worth coming home to.", description: "Furniture, light and linen from {{company}}.", buttonText: "Shop the home" } },
  },
);

export const decor01 = classicStore(decor01Definition, {
  theme: { primary: '#4a3b2f', accent: '#b0603a', bg: '#f7f4f0', alt: '#ebe4da', line: '#d8cdbf', radius: '2px' },
  css: "h1,h2{font-weight:400}.hero.hero-xl h1,.hero h1{font-size:clamp(3rem,6vw,5.4rem);line-height:1}.hero .scene{background:var(--alt);padding:40px}",
  start: (ctx) => longHome({ eyebrow: ctx.text('home', 'hero', 'eyebrow'), title: ctx.text('home', 'hero', 'title'), text: ctx.text('home', 'hero', 'description'), buttonText: ctx.text('home', 'hero', 'buttonText'), buttonLink: ctx.listing.path }, ['shop-circles','gallery-three','shop-twelve','about-zigzag','stats-row','gallery-wide','reviews-dark','faq-long','cta-huge'], 'general'),
});
