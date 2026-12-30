import { longHome } from '../builder/library';
import { classicDefinition } from '../storefront-kit/classic-definition';
import { classicStore } from '../storefront-kit/classic-store';

export const sweets01Definition = classicDefinition(
  { id: 'sweets-01', name: "Mithai Junction", category: 'ecommerce', version: '1.0.0', description: "Sweets and snacks for every celebration. One long home page.", features: ['products', 'categories', 'search', 'filters', 'cart', 'checkout', 'seo'] },
  {
    global: { announcement: { text: "Festival boxes open for orders" }, footer: { description: "Sweets and snacks for every celebration." } },
    home: { hero: { eyebrow: "Sweets · {{company}}", title: "Every good news needs sweets.", description: "Fresh mithai and namkeen from {{company}}.", buttonText: "Order a box" } },
  },
);

export const sweets01 = classicStore(sweets01Definition, {
  theme: { primary: '#8c1d40', accent: '#e19a1f', bg: '#fff9ef', alt: '#fdecc8', line: '#f0d9a6', radius: '12px' },
  css: ".hero{background:var(--primary);color:#fff6e4}.hero .lead,.hero .eyebrow,.hero .pill{color:#fff6e4}.hero .btn{background:var(--accent);border-color:var(--accent);color:#2a1600}.hero .scene{background:#fff6e4;border-radius:999px 999px 12px 12px;padding:28px}",
  start: (ctx) => longHome({ eyebrow: ctx.text('home', 'hero', 'eyebrow'), title: ctx.text('home', 'hero', 'title'), text: ctx.text('home', 'hero', 'description'), buttonText: ctx.text('home', 'hero', 'buttonText'), buttonLink: ctx.listing.path }, ['marquee-brand','shop-circles','shop-fresh','plans-three','steps-dark','about-letter','reviews-six','faq-long','cta-strip'], 'general'),
});
