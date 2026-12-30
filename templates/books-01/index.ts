import { longHome } from '../builder/library';
import { classicDefinition } from '../storefront-kit/classic-definition';
import { classicStore } from '../storefront-kit/classic-store';

export const books01Definition = classicDefinition(
  { id: 'books-01', name: "Paper Lantern Books", category: 'ecommerce', version: '1.0.0', description: "Books, stationery and quiet corners. One long home page.", features: ['products', 'categories', 'search', 'filters', 'cart', 'checkout', 'seo'] },
  {
    global: { announcement: { text: "New arrivals every week" }, footer: { description: "Books, stationery and quiet corners." } },
    home: { hero: { eyebrow: "Bookshop · {{company}}", title: "Find your next good book.", description: "Shelves chosen by people who read, at {{company}}.", buttonText: "Browse the shelves" } },
  },
);

export const books01 = classicStore(books01Definition, {
  theme: { primary: '#5a1f1b', accent: '#2f5d50', bg: '#f8f3e8', alt: '#efe6d2', line: '#d8cbae', radius: '3px' },
  css: ".site-header{border-bottom:3px double var(--ink)}h1,h2{font-weight:500}.hero .scene{background:var(--alt);border:1px solid var(--ink);padding:28px}",
  start: (ctx) => longHome({ eyebrow: ctx.text('home', 'hero', 'eyebrow'), title: ctx.text('home', 'hero', 'title'), text: ctx.text('home', 'hero', 'description'), buttonText: ctx.text('home', 'hero', 'buttonText'), buttonLink: ctx.listing.path }, ['shop-shelves','shop-fresh','about-letter','about-values','gallery-circles','reviews-cards','hours-week','info-three','cta-box'], 'general'),
});
