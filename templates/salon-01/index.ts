import { longHome } from '../builder/library';
import { classicDefinition } from '../storefront-kit/classic-definition';
import { classicStore } from '../storefront-kit/classic-store';

export const salon01Definition = classicDefinition(
  { id: 'salon-01', name: "Still Water Salon", category: 'ecommerce', version: '1.0.0', description: "Haircuts, care and calm. One long home page.", features: ['products', 'categories', 'search', 'filters', 'cart', 'checkout', 'seo'] },
  {
    global: { announcement: { text: "Book your visit online" }, footer: { description: "Haircuts, care and calm." } },
    home: { hero: { eyebrow: "Salon · {{company}}", title: "Look like yourself, rested.", description: "Cuts, colour and care from {{company}}, without the rush.", buttonText: "See services" } },
  },
);

export const salon01 = classicStore(salon01Definition, {
  theme: { primary: '#3b4a45', accent: '#a9745b', bg: '#f6f3ee', alt: '#ebe5dc', line: '#d9d0c3', radius: '18px', heading: 'Didot,"Bodoni MT",Georgia,serif' },
  css: ".btn{border-radius:999px}.b-plans article,.b-img,.card-media{border-radius:18px}h1,h2{font-weight:400}.hero .scene{background:var(--alt);border-radius:999px;padding:48px}",
  start: (ctx) => longHome({ eyebrow: ctx.text('home', 'hero', 'eyebrow'), title: ctx.text('home', 'hero', 'title'), text: ctx.text('home', 'hero', 'description'), buttonText: ctx.text('home', 'hero', 'buttonText'), buttonLink: ctx.listing.path }, ['banner-blush','plans-three','about-letter','gallery-circles','prices-list','about-team','reviews-six','hours-week','faq-long','cta-huge'], 'general'),
});
