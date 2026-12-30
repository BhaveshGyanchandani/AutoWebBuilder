import { classicDefinition } from '../storefront-kit/classic-definition';
import { classicStore } from '../storefront-kit/classic-store';

export const instrument02Definition = classicDefinition(
  {
    id: 'instrument-02',
    name: 'Backbeat Studio Gear',
    category: 'ecommerce',
    version: '1.0.0',
    description: 'A bold, sharp-edged store for band and studio gear.',
    features: ['instruments', 'products', 'search', 'filters', 'cart', 'checkout', 'seo'],
  },
  {
    global: {
      announcement: { text: 'Gear for rehearsal, stage and studio' },
      footer: { description: 'Amps, drums and studio gear for people who play loud and often.' },
    },
    home: {
      hero: { eyebrow: 'Stage and studio', title: 'Plug in. Turn it up.', description: 'Amps, drums, microphones and everything your band needs for the next gig.', buttonText: 'Shop gear' },
      promo: { title: 'Kitting out a whole room?', description: 'Ask us about bundles for rehearsal spaces and schools.', buttonText: 'Shop gear' },
    },
    about: { story: { description: '{{company}} is run by gigging musicians who only stock what they would use themselves.' } },
  },
);

export const instrument02 = classicStore(instrument02Definition, {
  kind: 'instrument',
  theme: {
    primary: '#232063', accent: '#e0432f', bg: '#f7f7fb', alt: '#ececf6', ink: '#14132b', line: '#dcdcea', dark: '#14132b', radius: '2px',
    heading: '"Arial Narrow","Roboto Condensed",system-ui,sans-serif',
  },
  css: `
h1,h2,h3,.brand{text-transform:uppercase;font-family:"Bahnschrift Condensed","Avenir Next Condensed","Arial Narrow",Impact,sans-serif;letter-spacing:0}
.site-header{border-bottom:4px solid var(--ink)}
.hero{border-bottom:4px solid var(--ink)}
.hero.hero-xl h1{font-size:clamp(4rem,10vw,9rem);line-height:.86;font-weight:700}
.hero .scene{background:var(--primary);border:3px solid var(--ink);box-shadow:12px 12px 0 var(--accent);padding:24px}
.hero-photo{border-radius:0;border:3px solid var(--ink)}
.pill,.eyebrow{font:700 .95rem var(--sans);text-transform:uppercase}
.btn{border-radius:0;border-width:2px;box-shadow:4px 4px 0 var(--ink);text-transform:uppercase;letter-spacing:.05em}
.card-media,.cat-tile{border:3px solid var(--ink);border-radius:0}
.sec-head h2{font-size:clamp(2.4rem,5vw,4rem)}
`,
});
