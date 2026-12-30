import { longHome } from '../builder/library';
import { classicDefinition } from '../storefront-kit/classic-definition';
import { classicStore } from '../storefront-kit/classic-store';

export const jewel01Definition = classicDefinition(
  { id: 'jewel-01', name: "Lumen Atelier", category: 'ecommerce', version: '1.0.0', description: "Rings, chains and pieces made to keep. One long home page.", features: ['products', 'categories', 'search', 'filters', 'cart', 'checkout', 'seo'] },
  {
    global: { announcement: { text: "Made to order in small numbers" }, footer: { description: "Rings, chains and pieces made to keep." } },
    home: { hero: { eyebrow: "Jewellery · {{company}}", title: "Small things that stay.", description: "Pieces from {{company}}, finished by hand.", buttonText: "View the collection" } },
  },
);

export const jewel01 = classicStore(jewel01Definition, {
  theme: { primary: '#14110f', accent: '#a58a4f', bg: '#fbfaf7', alt: '#f1ede4', line: '#ded6c4', radius: '0px', heading: 'Didot,"Bodoni MT",Garamond,serif' },
  css: "h1,h2{font-weight:400;letter-spacing:.01em}.brand{letter-spacing:.3em;text-transform:uppercase;font-weight:400}.btn{letter-spacing:.2em;text-transform:uppercase;font-size:.72rem}.hero{background:var(--dark);color:#f4eee0}.hero .lead,.hero .eyebrow,.hero .pill{color:#f4eee0}.hero .btn{background:var(--accent);border-color:var(--accent)}.hero .scene{background:#f4eee0;padding:32px}",
  start: (ctx) => longHome({ eyebrow: ctx.text('home', 'hero', 'eyebrow'), title: ctx.text('home', 'hero', 'title'), text: ctx.text('home', 'hero', 'description'), buttonText: ctx.text('home', 'hero', 'buttonText'), buttonLink: ctx.listing.path }, ['shop-four','about-zigzag','gallery-three','features-four','shop-twelve','gallery-wide','reviews-one','faq-long','cta-split'], 'general'),
});
