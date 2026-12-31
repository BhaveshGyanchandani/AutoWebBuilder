import { studioTemplate } from '../studio-kit/design';
import { legalPages } from '../studio-kit/legal';
import type { TemplateFile } from '../types';
import { PHOTOS, type PhotoName } from './photos';

/** Each photograph as a small SVG file, which the site can serve and cache like any other asset. */
const assets: TemplateFile[] = (Object.entries(PHOTOS) as Array<[PhotoName, (typeof PHOTOS)[PhotoName]]>).map(([name, p]) => ({
  path: `assets/photos/${name}.svg`,
  kind: 'data',
  content: `<svg xmlns="http://www.w3.org/2000/svg" width="${p.w}" height="${p.h}" viewBox="0 0 ${p.w} ${p.h}"><image width="${p.w}" height="${p.h}" href="data:image/webp;base64,${p.data}"/></svg>`,
}));
const photo = (name: PhotoName) => `/assets/photos/${name}.svg`;

/**
 * A goldsmith who makes to commission. The visitor wants to see the work closely, understand how a
 * commission goes and what it costs to begin, then ask for a time.
 * Editorial grid of 12, large Bodoni against small plain text, cool greys, one green, square, no shadows.
 */
export const atelier01 = studioTemplate({
  id: 'atelier-01',
  name: 'Marden Atelier',
  description: 'A goldsmith’s atelier with large photography, commissions, the making process, starting prices and appointments.',
  version: '1.1.0',
  kind: 'jewellery',
  schemaType: 'JewelryStore',
  listing: 'Pieces',
  enquire: 'Book a visit',
  words: { all: 'All pieces', search: 'Search pieces', one: 'piece', many: 'pieces', ready: 'Can be seen by appointment', assure: ['Made at one bench', 'Stones named on the invoice', 'Resizing for a year'] },
  theme: { primary: '#123c30', accent: '#123c30', bg: '#ececea', surface: '#f6f6f5', alt: '#dededb', ink: '#141413', muted: '#4a4a47', line: '#bcbcb7', dark: '#141413', radius: '0px' },
  accentInk: '#123c30',
  head: 'bodoniModa',
  header: 'index',
  footer: 'colophon',
  card: 'plain',
  view: 'wide',
  contact: 'split',
  category: {
    layout: 'plates',
    panel: { title: 'Seeing a piece', facts: [['booking', 'Appointments'], ['hours', 'Open'], ['address', 'The workshop'], ['changes', 'Commissions']], links: [['Care and repairs', '/care/'], ['More photographs', '/gallery/']] },
  },
  about: 'letter',
  gallery: 'frames',
  assets,
  css: `h1,h2,h3{font-weight:400;letter-spacing:-.015em}:root{--fs-hero:clamp(2.7rem,5.6vw,5.2rem);--fs-h2:clamp(2rem,3.6vw,3.2rem);--fs-page:clamp(2.6rem,6vw,5rem)}
.hd-index .brand{font:400 1.7rem/1 var(--serif);letter-spacing:.01em}.hd-index .btn{background:none;color:var(--ink);border:0;border-bottom:1px solid;padding:10px 0;font-weight:500}
.hy{padding-top:8px}.hy-plate .hy-copy{padding-bottom:32px}.hy .btn.ghost{border-color:var(--ink)}
.sec{padding-block:clamp(72px,9vw,136px)}.sec-head,.sec-head.center{text-align:left;margin-bottom:48px}.sec-head .lead{margin-inline:0}
.sh-rows ul{gap:0}.b-rows{max-width:none}.b-faq{max-width:none}
.pl-split .wrap,.fq-split .wrap{display:grid;gap:16px}@media(min-width:900px){.pl-split .wrap,.fq-split .wrap{grid-template-columns:5fr 7fr;gap:80px}}
.b-rows li{padding:22px 0}.b-rows strong{font:400 1.45rem/1.3 var(--serif)}
.b-section.pad-large>.b-block>.lead:only-child{font-size:clamp(1.6rem,3vw,2.5rem)}
.card-title{font:400 1.45rem/1.25 var(--serif)}.card-media{background:var(--alt)}.card-cat{color:var(--muted)}
@media(min-width:700px){.show-rows .show-item{grid-template-columns:5fr 7fr}}.show-rows .show-pic{aspect-ratio:4/3;background:var(--alt)}
.gl-frames .shot{border:0;padding:0}.gl-frames .shot img{object-fit:cover}
.story-art img,.visit-art img{width:100%;aspect-ratio:4/5;object-fit:cover}
.cg-cats a[aria-current]{font-weight:400;font-style:italic}.cg-what h2{font:400 1.6rem/1.25 var(--serif)}.cg-ask{font-weight:500}`,
  copy: {
    announcement: '',
    footer: 'Have something made, or bring something to be made again.',
    hero: { eyebrow: 'Goldsmith, by appointment', title: 'Made for one person, to outlast them.', text: 'Rings, necklaces and remade heirlooms, drawn with you and made at one bench.', button: 'Book a visit', second: 'See the pieces' },
    categories: ['Pieces', ''],
    featured: ['In the cabinet', 'Finished pieces you can try on.'],
    reasons: { title: 'What you can expect', items: [
      ['A drawing before gold', 'Nothing is cast until you have approved it.', ''],
      ['Stones named', 'Origin and any treatment written on the invoice, where known.', ''],
      ['One year of adjustments', 'Resizing and tightening settings at no charge.', ''],
      ['Your gold, reused', 'Old gold can be refined or remade, and weighed in front of you.', ''],
    ] },
    promo: ['Bring the drawer of broken things', 'A first conversation costs nothing.', 'Book a visit'],
    reviews: { title: 'Letters', items: [] },
    faq: { title: 'Before you come', items: [
      ['How long does a commission take?', 'Usually six to ten weeks from the approved drawing. Tell us the date it is for.'],
      ['What does it cost to begin?', 'The drawing fee is taken off the price of the finished piece.'],
      ['Can you use my own stones?', 'Yes, after we have examined them. Some old stones cannot safely be reset, and we will say so.'],
      ['Do I need an appointment?', 'Yes. It means the bench stops and somebody is free to listen.'],
    ] },
    listing: ['Pieces', '[Placeholder prices] Finished work, available now or to order.'],
    about: ['One bench', 'A small workshop where the person you speak to makes the piece.'],
    story: ['The bench', '{{company}} is a single workbench, a rolling mill older than its owner and a window that faces north.\n\nWork is taken a few pieces at a time. That is why there is sometimes a wait, and why the person who drew your ring is the one who sets the stone.\n\n[Placeholder] Hallmarking registration: [number].'],
    values: [['Draw first', 'Changes are free on paper.'], ['Weigh in the open', 'You see what goes in.'], ['Repair what we made', 'For as long as we are here.']],
    contact: ['Book a visit', 'Tell us what you have in mind, when it is for and which days suit you.'],
    hours: 'Tuesday to Saturday, 11 to 6\nBy appointment',
    gallery: ['The work', 'Photographs of pieces. [Placeholder images: museum objects, replace with your own work]', []],
    policies: ['We confirm your time by message.', 'Commissions can be stopped before casting; the drawing fee is kept.'],
  },
  pages: [
    {
      slug: 'care', title: 'Care and repairs', menu: 'Care', intro: 'How to look after a piece, and what we can mend.',
      sections: [
        ['Everyday care', 'Warm water, a little mild soap and a soft brush. Dry with a soft cloth. Keep pearls and emeralds away from ultrasonic cleaners.'],
        ['Once a year', 'Bring rings in to have claws and settings checked. It takes a few minutes and is free for pieces we made.'],
        ['Repairs', 'Resizing, re-tipping claws, restringing beads and replacing clasps. We quote after seeing the piece.'],
        ['What we will not do', 'We will say no to a repair that would risk the stone or destroy what makes an old piece itself.'],
      ],
    },
    ...legalPages({ collect: 'Your name, how to reach you, what you describe to us and, if you commission a piece, its measurements and our invoices.', cancel: 'A commission can be stopped before casting. The drawing fee is not refunded.' }),
  ],
  aboutPage: (h, ctx) => [
    h.b('Hero', { title: ctx.text('about', 'hero', 'title'), text: ctx.text('about', 'hero', 'description'), image: photo('signet'), art: 'none', scene: 'story', layout: 'plate', tone: 'plain', points: 'Signet ring, gold (placeholder photograph)', buttonText: 'Book a visit', buttonLink: '/contact/', secondText: '', secondLink: '' }),
    h.b('Section', { tone: 'plain', padding: 'large', content: [h.b('Text', { text: ctx.text('about', 'story', 'description'), format: 'paragraph', size: 'large', align: 'left' })] }),
    h.b('Cards', { title: ctx.text('about', 'values', 'title'), layout: 'grid', tone: 'soft', items: ctx.list('about', 'values', 'items').map((v) => ({ icon: '', title: String(v.title ?? ''), text: String(v.description ?? '') })) }),
  ],
  home: (h) => [
    h.hero('plate', { image: photo('pendant'), to: '/contact/', second: '/service/', points: ['Pendant, carved emerald and pearl (placeholder photograph)'] }),
    h.show('rows', 'plain', 'Three ways to begin', [
      ['A ring for a promise', 'Engagement and wedding rings, drawn around a stone or around a hand.', 'From ₹45,000', undefined, photo('emeraldRing')],
      ['Something remade', 'Inherited gold and stones made into a piece that will be worn.', 'From ₹25,000', undefined, photo('cabochonNecklace')],
      ['One of its own', 'A necklace, a pair of earrings, a comb: whatever the occasion asks for.', 'Quoted after a drawing', undefined, photo('comb')],
    ], '/contact/'),
    h.steps('path', 'dark', 'A commission, step by step|About eight weeks', [['Conversation', 'An hour at the workshop. Bring anything that has a story.'], ['Drawing', 'Within two weeks, with a fixed price and the stones proposed.'], ['Wax or trial', 'You try the shape before any gold is cast.'], ['Making', 'Casting or forging, setting and finishing at the bench.'], ['Collection', 'With the invoice, stone details and care notes.']]),
    h.products('grid', 4, 'plain'),
    h.feature('Stones we are asked about|Named on every invoice', 'Sapphire, ruby, emerald, spinel and old-cut diamonds, set in 18 or 22 carat gold. We say what is known about where a stone came from and what has been done to it, and we say when nobody knows.', { layout: 'side', side: 'right', tone: 'soft', image: photo('pearlEarrings'), button: 'Ask about a stone', to: '/contact/' }),
    h.prices('split', 'plain', 'Where prices begin|[Placeholder prices] Metal and stone change them', [['Plain band', '18 carat, forged', '₹28,000'], ['Signet ring', 'Hand engraved', '₹52,000'], ['Solitaire ring', 'Stone quoted separately', '₹45,000'], ['Remaking', 'Using your gold', '₹25,000'], ['Drawing fee', 'Taken off the final price', '₹3,000']]),
    h.show('mosaic', 'plain', 'From the cabinet|Placeholder photographs', [
      ['Bow necklace', 'Old-cut stones in silver and gold.', '', undefined, photo('bowNecklace')],
      ['Dove bangle', 'Micromosaic panels.', '', undefined, photo('doveBangle')],
      ['Spiral ring', 'Chased and coiled gold.', '', undefined, photo('spiralRing')],
      ['Emerald bracelet', 'Carved stones, enamel back.', '', undefined, photo('emeraldBracelet')],
    ], '/gallery/'),
    h.reasons('rows', 'soft'),
    h.visit('plain', 'Visiting', 'Up one flight of stairs. Tell us if that is difficult and we will come down.', [['Address', '12 Sample Street, Your City'], ['Open', 'Tuesday to Saturday, 11 to 6'], ['Visits', 'By appointment, about an hour']], { button: 'Book a visit', image: photo('beadNecklace') }),
    h.faq('split', 'plain'),
  ],
});
