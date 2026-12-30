import { longHome } from '../builder/library';
import { classicDefinition } from '../storefront-kit/classic-definition';
import { classicStore } from '../storefront-kit/classic-store';

export const studio01Definition = classicDefinition(
  { id: 'studio-01', name: "Northlight Studio", category: 'ecommerce', version: '1.0.0', description: "For makers, studios and service businesses. One long home page.", features: ['products', 'categories', 'search', 'filters', 'cart', 'checkout', 'seo'] },
  {
    global: { announcement: { text: "Now taking new bookings" }, footer: { description: "For makers, studios and service businesses." } },
    home: { hero: { eyebrow: "Studio · {{company}}", title: "Work we are proud to sign.", description: "Tell people what {{company}} does, show the work, and let them ask.", buttonText: "See our work" } },
  },
);

export const studio01 = classicStore(studio01Definition, {
  theme: { primary: '#101828', accent: '#2f6f62', bg: '#ffffff', alt: '#f2f4f3', line: '#dfe3e1', radius: '4px', heading: '"Helvetica Neue",Helvetica,Arial,sans-serif' },
  css: "h1,h2{font-weight:700;letter-spacing:-.04em}.hero h1{font-size:clamp(3rem,7vw,6rem);line-height:.95}.hero .scene{background:var(--alt);padding:32px}",
  start: (ctx) => longHome({ eyebrow: ctx.text('home', 'hero', 'eyebrow'), title: ctx.text('home', 'hero', 'title'), text: ctx.text('home', 'hero', 'description'), buttonText: ctx.text('home', 'hero', 'buttonText'), buttonLink: ctx.listing.path }, ['stats-row','gallery-three','features-six','steps-four','plans-three','gallery-circles','reviews-cards','about-team','faq-long','cta-huge'], 'general'),
});
