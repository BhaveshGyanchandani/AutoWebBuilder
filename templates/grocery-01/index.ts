import { classicDefinition } from '../storefront-kit/classic-definition';
import { longHome } from '../builder/library';
import { classicStore } from '../storefront-kit/classic-store';

export const grocery01Definition = classicDefinition(
  { id: 'grocery-01', name: "Daily Basket", category: 'ecommerce', version: '1.0.0', description: "A bright store for groceries and daily needs.", features: ['products', 'categories', 'search', 'filters', 'cart', 'checkout', 'seo'] },
  {
    global: { announcement: { text: "Free delivery on larger orders nearby" }, footer: { description: "Daily needs, packed with care." } },
    home: { hero: { eyebrow: "Groceries · {{company}}", title: "Your weekly shop, sorted.", description: "Staples and fresh picks from {{company}}, ready to order.", buttonText: "Start shopping" } },
  },
);

export const grocery01 = classicStore(grocery01Definition, {
  kind: 'general',
  theme: { primary: '#1f5d2b', accent: '#e8a317', bg: '#ffffff', alt: '#fff6dc', line: '#eadfb8', radius: '14px', heading: 'ui-sans-serif,system-ui,"Segoe UI",sans-serif' },
  css: "h1,h2{font-weight:800;letter-spacing:-.035em}.hero{background:#ffd54a;color:#1a1a12}.hero .lead,.hero .pill,.hero .eyebrow{color:#1a1a12}.hero.hero-xl h1{font-size:clamp(2.8rem,6vw,5.2rem);line-height:.98}.hero .scene{background:#fff;border-radius:14px;padding:24px}",
  start: (ctx) => longHome({ eyebrow: ctx.text('home', 'hero', 'eyebrow'), title: ctx.text('home', 'hero', 'title'), text: ctx.text('home', 'hero', 'description'), buttonText: ctx.text('home', 'hero', 'buttonText'), buttonLink: ctx.listing.path }, ['marquee-plain','shop-circles','shop-twelve','features-four','cta-strip','stats-row','steps-four','faq-long','info-three'], 'general'),
});
