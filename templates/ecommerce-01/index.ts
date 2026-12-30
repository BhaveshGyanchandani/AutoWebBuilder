import { classicStore } from '../storefront-kit/classic-store';
import { ecommerce01Definition } from './definition';

export { ecommerce01Definition };

/** ecommerce-01 "Atelier": complete multi-page storefront. See README.md in this folder. */
export const ecommerce01 = classicStore(ecommerce01Definition, {
  theme: { primary: '#2b2a27', accent: '#8c6a4a', bg: '#ffffff', alt: '#f5f3ef', line: '#e4e0d8', radius: '0px' },
  css: `
h1,h2,.brand{font-weight:300}
.brand{letter-spacing:.22em;text-transform:uppercase;font-size:1rem}
.site-header .nav a{font-weight:400}
.hero.hero-xl{padding-top:0}.hero.hero-xl h1{font-size:clamp(2.8rem,5.4vw,4.8rem);line-height:1.04}
.hero .scene{background:var(--alt);padding:40px}.hero-photo{border-radius:0;aspect-ratio:4/5}
.btn{text-transform:uppercase;letter-spacing:.16em;font-size:.74rem;font-weight:500}
.trust,.benefit{border-color:var(--line)}
`,
});
