import { classicDefinition } from '../storefront-kit/classic-definition';
import { classicStore } from '../storefront-kit/classic-store';

export const custom01Definition = classicDefinition(
  { id: 'custom-01', name: "Blank Canvas", category: 'ecommerce', version: '1.0.0', description: "A plain design to build your own website from an empty page.", features: ['products', 'categories', 'search', 'filters', 'cart', 'checkout', 'seo'] },
  {
    global: { announcement: { text: "Welcome" }, footer: { description: "Say what you do, in your own words." } },
    home: { hero: { eyebrow: "", title: "Your headline goes here", description: "Click any part to change it, or add sections from the editor.", buttonText: "See products" } },
  },
);

export const custom01 = classicStore(custom01Definition, {
  kind: 'general',
  theme: { primary: '#1a1a1a', accent: '#2457c5', bg: '#ffffff', alt: '#f4f4f4', line: '#dddddd', radius: '6px', heading: 'ui-sans-serif,system-ui,"Segoe UI",sans-serif' },
  css: "h1,h2{font-weight:700;letter-spacing:-.03em}",
  // Only a headline and a button: the owner builds the rest.
  start: (ctx) => ({
    content: [
      { type: 'Heading', props: { id: 'Heading-1', title: ctx.text('home', 'hero', 'title'), subtitle: '', size: 'hero', align: 'center' } },
      { type: 'Text', props: { id: 'Text-1', text: ctx.text('home', 'hero', 'description'), format: 'paragraph', size: 'large', align: 'center' } },
      { type: 'Button', props: { id: 'Button-1', label: ctx.text('home', 'hero', 'buttonText'), link: ctx.listing.path, secondLabel: '', secondLink: '', variant: 'solid', align: 'center' } },
    ],
  }),
});
