import { classicDefinition } from '../storefront-kit/classic-definition';
import { longHome } from '../builder/library';
import { classicStore } from '../storefront-kit/classic-store';

export const fashion01Definition = classicDefinition(
  { id: 'fashion-01', name: "Thread & Form", category: 'ecommerce', version: '1.0.0', description: "A clean clothing boutique with tall pictures.", features: ['products', 'categories', 'search', 'filters', 'cart', 'checkout', 'seo'] },
  {
    global: { announcement: { text: "New pieces every Friday" }, footer: { description: "Clothes made to be worn often." } },
    home: { hero: { eyebrow: "New season", title: "Wear it for years.", description: "A small, carefully cut collection from {{company}}.", buttonText: "Shop the collection" } },
  },
);

export const fashion01 = classicStore(fashion01Definition, {
  kind: 'fashion',
  theme: { primary: '#141414', accent: '#9c2f2f', bg: '#f7f5f2', alt: '#ebe7e1', line: '#d8d2c8', radius: '0px', heading: 'Didot,"Bodoni MT","Times New Roman",serif' },
  css: "h1,h2{font-weight:400;text-transform:uppercase;letter-spacing:.02em}.brand{text-transform:uppercase;letter-spacing:.3em;font-weight:400}.hero.hero-xl h1{font-size:clamp(3rem,7vw,6.4rem);line-height:.95}.hero .scene{background:var(--alt);padding:24px}.hero-photo{border-radius:0;aspect-ratio:3/4}.btn{letter-spacing:.2em;text-transform:uppercase;font-size:.74rem}.card-media{aspect-ratio:3/4}",
  start: (ctx) => longHome({ eyebrow: ctx.text('home', 'hero', 'eyebrow'), title: ctx.text('home', 'hero', 'title'), text: ctx.text('home', 'hero', 'description'), buttonText: ctx.text('home', 'hero', 'buttonText'), buttonLink: ctx.listing.path }, ['shop-circles','shop-twelve','gallery-circles','about-letter','features-four','gallery-three','reviews-one','cta-strip','info-three'], 'fashion'),
});
