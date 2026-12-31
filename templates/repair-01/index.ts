import { studioTemplate } from '../studio-kit/design';
import { legalPages } from '../studio-kit/legal';

/**
 * Home repairs, for somebody with water on the floor: ring first, then see what it costs.
 * Heavy condensed-width headings against plain body text; ruled boxes like a job sheet; square corners.
 */
export const repair01 = studioTemplate({
  id: 'repair-01',
  name: 'Fixed by Friday',
  description: 'A plumbing and electrical repair service built around the phone call, with a price list, areas covered and a plain guarantee.',
  version: '1.2.0',
  kind: 'repair',
  plain: true,
  schemaType: 'HomeAndConstructionBusiness',
  listing: 'Services',
  enquire: 'Get it fixed',
  words: { all: 'Everything we fix', search: 'What is broken?', one: 'job', many: 'jobs', ready: 'Slots this week', assure: ['Price agreed first', 'Thirty-day guarantee', 'We clean up after'] },
  theme: { primary: '#14222f', accent: '#ffb000', bg: '#ffffff', surface: '#ffffff', alt: '#eef0f2', ink: '#14181c', muted: '#4a545e', line: '#c4cbd2', dark: '#14222f', radius: '0px' },
  accentInk: '#7a5200',
  head: 'archivo',
  body: 'archivo',
  header: 'call',
  footer: 'slim',
  card: 'line',
  view: 'grid',
  contact: 'panel',
  category: {
    layout: 'ledger',
    call: true,
    panel: { title: 'What you can hold us to', facts: [['hours', 'When we work'], ['changes', 'Changing a visit']], reasons: true, links: [['Full price list', '/prices/']] },
  },
  about: 'half',
  css: `h1,h2,h3{font-weight:800;letter-spacing:-.035em}:root{--fs-hero:clamp(2.7rem,6.2vw,5.6rem);--fs-h2:clamp(1.9rem,3.2vw,2.8rem);--fs-page:clamp(2.4rem,5vw,4rem)}
.btn{font-weight:700}.hy-brief .btn:not(.ghost){background:var(--accent);border-color:var(--accent);color:#14181c}
.hy-brief{border-bottom:2px solid var(--ink)}.hy-facts{border:2px solid var(--ink);padding:4px 20px}.hy-facts>div{grid-template-columns:1fr auto}.hy-facts>div:last-child{border:0}.hy-facts dd{font-weight:800;font-variant-numeric:tabular-nums}
.sec{padding-block:clamp(48px,6vw,88px)}.sec-head,.sec-head.center{text-align:left}.sec-head .lead{margin-inline:0}.b-rows{max-width:none}
.pl-board .b-rows{display:grid;column-gap:56px}@media(min-width:760px){.pl-board .b-rows{grid-template-columns:1fr 1fr}}.pl-board .b-rows li{border-bottom:2px solid currentColor;padding:14px 0}
.card-body{padding:4px 0 0}
.cg-head .btn:not(.ghost){background:var(--accent);border-color:var(--accent);color:#14181c}.cg-cats{border-bottom-width:2px}.cg-ledger .cg-item{border-bottom:2px solid var(--ink)}.cg-ledger .cg-panel{border:2px solid var(--ink);padding:18px 20px}`,
  copy: {
    announcement: 'Water coming through? Turn off the main valve, then call',
    footer: 'Plumbing, wiring, paint and the shelf you gave up on.',
    hero: { title: 'Leaks, wiring and the jobs in between.', text: 'One visit, a price agreed before we start, and the floor swept before we leave.', button: 'Tell us what is wrong', second: 'See the price list' },
    categories: ['What is broken?', ''],
    featured: ['Book a job', 'Prices cover the first hour and small parts.'],
    reasons: { title: 'What you can hold us to', items: [
      ['A price before a spanner', 'We look, tell you the cost, and start only if you agree.', ''],
      ['On time, or we call', 'You get a two-hour window and a message when we set off.', ''],
      ['Thirty-day guarantee', 'If the same fault returns, we come back at no charge.', ''],
      ['Left clean', 'Covers on shoes, dust sheets down, old parts taken away if you like.', ''],
    ] },
    promo: ['One visit a year', 'We check the taps, the wiring, the drains and the doors, and fix the small things on the spot.', 'Ask about yearly care'],
    reviews: { title: 'From customers', items: [] },
    faq: { title: 'Before we knock', items: [
      ['How soon can you come?', 'Usually within two days. For a leak or no power, the same day if we can.'],
      ['What if you need a part?', 'Small parts are in the van. For anything else we show you the price first.'],
      ['Do I have to be at home?', 'Somebody does, to let us in and to hear the price.'],
      ['I smell gas.', 'Do not call us first. Open the windows, touch no switches, go outside and ring the gas emergency line.'],
    ] },
    listing: ['Everything we fix', 'Prices are for the first hour, with small parts. We confirm before starting.'],
    about: ['Who turns up at your door', 'A small crew, so the person who comes knows what they are doing.'],
    story: ['Started with a neighbour’s tap', 'Then it was the neighbour’s neighbour, then the whole staircase. After a year of Saturdays we bought a van and called it {{company}}.\n\nWe stayed small on purpose. If a job is too large for us, we tell you who we would call.\n\n[Placeholder] Electrical licence: [number]. Insured by: [insurer, policy number].'],
    values: [['Mend before replacing', 'If it can be repaired, we repair it.'], ['Say when it is not needed', 'We will not sell you a boiler for a loose wire.'], ['Show the old part', 'You see what failed and why.']],
    contact: ['What is wrong?', 'Tell us what it does, when it started and what it sounds like. We will reply with a time and a price.'],
    hours: 'Mon to Sat, 8 to 8\nLeaks and power, any day',
    policies: ['We reply with a two-hour window. Nothing is booked until you say yes.', 'Move or cancel up to two hours before, free.'],
  },
  pages: [
    {
      slug: 'prices', title: 'Price list', menu: 'Prices', intro: '[Placeholder prices] First hour and small parts included. Larger parts are quoted before fitting.',
      blocks: (h) => [
        h.prices('board', 'plain', 'Plumbing', [['Leaking tap or pipe', 'Washers, tape, fittings', '₹350'], ['Blocked drain', 'Cleared, then flushed', '₹600'], ['Toilet cistern', 'Valve or float', '₹450'], ['Water heater fitting', 'Unit not included', '₹900']]),
        h.prices('board', 'soft', 'Electrical', [['Switch or socket', 'Made safe and tested', '₹250'], ['Ceiling fan', 'Fitted and balanced', '₹400'], ['Fuse or breaker fault', 'Found and fixed', '₹500'], ['Light fitting', 'Per fitting', '₹300']]),
      ],
    },
    ...legalPages({ collect: 'Your name, address, phone number and what you tell us about the fault, including any photographs you send.', cancel: 'Move or cancel up to two hours before your window at no charge.' }),
  ],
  home: (h) => [
    h.hero('brief', { to: '/contact/', second: '/prices/', points: ['Leaking tap or pipe|₹350', 'Blocked drain|₹600', 'Switch or socket|₹250', 'Ceiling fan|₹400', 'Door or lock|₹350'] }),
    h.hours('split', 'soft', 'Areas and arrival|[Placeholder] List your own neighbourhoods', [['Old Town, Riverside', 'Same day'], ['Station Road, Market Yard', 'Same day'], ['Hill View, East End', 'Next day'], ['Outside these', 'Ring and ask']]),
    h.products('grid', 8, 'plain'),
    h.steps('path', 'dark', 'From broken to fixed|Usually in two days', [['Tell us the symptom', 'Dripping, buzzing, sticking. A photograph helps.'], ['We name a time and a price', 'By message, the same day.'], ['Somebody arrives', 'With the parts most likely to be needed.'], ['You check it, then pay', 'And we sweep up.']]),
    h.reasons('grid', 'plain'),
    h.prices('board', 'soft', 'Common prices|[Placeholder prices] First hour and small parts', [['TV or shelf', 'Level, into something solid', '₹500'], ['Toilet cistern', 'Valve or float', '₹450'], ['Fuse or breaker', 'Found and fixed', '₹500'], ['Damp patch', 'Look and report', '₹400']]),
    h.words('Turn off the water or the power at the main before we arrive, if you can do it safely. If you are not sure where the valve is, say so when you call and we will talk you to it.', 'plain'),
    h.promo('strip'),
    h.faq('split', 'soft'),
  ],
});
