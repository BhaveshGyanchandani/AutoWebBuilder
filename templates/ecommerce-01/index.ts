import { phCss } from '../storefront-kit/art';
import { classicStore } from '../storefront-kit/classic-store';
import { composer } from '../studio-kit/home';
import { ecommerce01Definition } from './definition';

export { ecommerce01Definition };

/**
 * ecommerce-01 "Atelier": a quiet general store. The home page is read like a catalogue: what the shop
 * sells as an index, the pieces themselves, then delivery and returns in plain view.
 */
export const ecommerce01 = classicStore(ecommerce01Definition, {
  theme: { primary: '#2b2a27', accent: '#7a5a3d', bg: '#ffffff', alt: '#f5f3ef', line: '#e4e0d8', radius: '0px' },
  start: (ctx) => {
    const h = composer(ctx, 'general', 'none');
    return {
      content: [
        // The owner's own photograph sits beside the headline; without one, the words stand alone.
        h.hero(ctx.media('home', 'hero', 'image')?.url ? 'split' : 'brief'),
        h.categories('index'),
        h.products('grid', 8),
        h.hours('split', 'soft', 'Before you order|What happens after checkout', [['Delivery', ctx.text('global', 'policies', 'shipping')], ['Returns', ctx.text('global', 'policies', 'returns')], ['Payment', 'Nothing is charged on this site. We confirm your order first.']]),
        h.reasons('rows'),
        h.products('list', 4, 'plain', 'Also worth a look'),
        h.reviews('single'),
        h.faq('split', 'soft'),
        h.promo('strip', { to: '/shop/' }),
      ].filter((b) => b !== null),
    };
  },
  css: `${phCss('general', { primary: '#2b2a27', accent: '#7a5a3d', dark: '#1c1b19' })}
.ph span{display:none}
h1,h2,.brand{font-weight:300}
.brand{letter-spacing:.22em;text-transform:uppercase;font-size:1rem}
.site-header .nav a{font-weight:400;display:inline-flex;align-items:center;min-height:44px}
.hy h1{font-size:clamp(2.6rem,5vw,4.4rem);line-height:1.04;max-width:16ch}
.btn{text-transform:uppercase;letter-spacing:.16em;font-size:.74rem;font-weight:500;border-radius:0}
.benefit{border-color:var(--line);text-align:left}
.b-rows li>span:last-child{text-align:left}
@media(min-width:760px){.b-rows li{display:grid;grid-template-columns:110px 1fr;gap:20px}}
`,
});
