import { studioTemplate } from '../studio-kit/design';
import { photoSet } from '../studio-kit/photos';
import { PHOTOS as JEWELS } from '../atelier-01/photos';

/** Stand-in photographs, CC0; sources are in atelier-01/LICENCES.md. */
const { assets, photo } = photoSet({ ...JEWELS }, ['emeraldRing', 'bowNecklace', 'cabochonNecklace', 'pearlEarrings', 'doveBangle', 'signet']);

/** A jeweller at night: ink, one gold, thin letters, each piece on its own stand. */
export const jewel01 = studioTemplate({
  id: 'jewel-01',
  name: 'Lumen Atelier',
  version: '2.1.0',
  description: 'A dark, precise jewellery house with single pieces on stands, hallmark notes, ring sizing and made-to-order steps.',
  kind: 'jewellery',
  schemaType: 'JewelryStore',
  listing: 'Collection',
  words: { all: 'The collection', search: 'Search pieces', one: 'piece', many: 'pieces', assure: ['Hallmarked', 'Free resizing for a year', 'Insured delivery'] },
  theme: { primary: '#e0b968', accent: '#e0b968', bg: '#101820', surface: '#17222c', alt: '#15202a', ink: '#f3efe6', muted: '#a8b2ba', line: '#2f3d49', dark: '#0a1016', radius: '0px' },
  night: true,
  head: 'italiana',
  body: 'outfit',
  header: 'index',
  footer: 'colophon',
  card: 'square',
  contact: 'split',
  about: 'half',
  css: `h1,h2,h3{font-weight:400;letter-spacing:0}:root{--fs-hero:clamp(3.2rem,7.6vw,7.2rem);--lh-hero:.98;--fs-h2:clamp(2.5rem,5.2vw,4.6rem);--fs-page:clamp(3rem,7vw,6rem)}.brand{font-size:2.3rem;font-weight:400}.card-title{font:400 1.45rem/1.15 var(--serif)}.show-cap h3,.benefit h3{font-size:1.75rem}.b-rows strong{font:400 1.45rem/1.2 var(--serif)}`,
  assets,
  copy: {
    announcement: 'Rings are resized free for a year',
    footer: 'Rings, chains and earrings, finished by hand.',
    hero: { title: 'Small things that stay.', text: 'Made at one bench, in gold and silver, to be worn every day and then handed to somebody else.', button: 'View the collection', second: 'Have something made' },
    categories: ['For hands, necks and ears', ''],
    featured: ['On the stands', 'Each piece is finished by the person who started it.'],
    reasons: { title: 'What you are buying', items: [
      ['Weight you can feel', 'Solid metal, never hollow. The weight is written on every page.', ''],
      ['A hallmark', 'On every piece, however small. Bring a loupe.', ''],
      ['Free resizing', 'For a year. Fingers change.', ''],
      ['Cleaned for ever', 'Come in, have a coffee, leave shining.', ''],
    ] },
    promo: ['Have something made', 'A ring from your grandmother’s ring. A chain an inch longer. Bring the idea, or the pieces.', 'Start a drawing'],
    reviews: { title: 'Kept', items: [['L. and S.', 'They made both rings from her mother’s bangle. We could not speak for a while.'], ['Gauri', 'I have not taken it off in two years. Not once.'], ['Henrik', 'She said yes. Also, she said: who made this?']] },
    faq: { title: 'Quiet questions', items: [
      ['How do I find their size in secret?', 'Borrow a ring they wear on that finger and draw round the inside of it. Or guess: we resize free.'],
      ['Which gold should I choose?', '18 karat is harder and better every day. 22 is softer and deeper in colour. Try both.'],
      ['How do I care for it?', 'Warm water, a drop of soap, a soft cloth. Take it off for the gym and the sea.'],
      ['How long does a made piece take?', 'Four to six weeks from the drawing. Tell us the date and we will be honest.'],
    ] },
    listing: ['The collection', 'Pieces that go with each other, and with you.'],
    about: ['One bench, good light', 'And a drawer of very small hammers.'],
    story: ['The bench by the window', '{{company}} is one long bench by a north window. Four people sit at it. The oldest learned from her uncle, and the youngest is still not allowed near the platinum.\n\nWe make about three hundred pieces a year. We remember most of them, and are always glad to see one walk back in.'],
    values: [['Make it once', 'So that it never needs making again.'], ['Know the source', 'Recycled gold, traced stones.'], ['No rush', 'Love and solder both need time.']],
    contact: ['Visit the bench', 'Tell us what you have in mind. Bring a sketch, a stone or nothing at all.'],
    hours: 'Tue to Sat, 11 to 7\nOther times, by arrangement',
    policies: ['Sent insured, in a plain box, and signed for.', 'Thirty days to return it unworn. Made pieces cannot come back, but we will put them right.'],
  },
  home: (h) => [
    h.hero('split', { image: photo('doveBangle') }),
    h.show('grid', 'plain', 'Pieces to study|Museum pieces stand in until yours are photographed', [['Necklaces', 'Stones, links and how they sit.', 'Necks', undefined, photo('bowNecklace')], ['Earrings', 'Weight matters most here.', 'Ears', undefined, photo('pearlEarrings')], ['Rings', 'Set, carved or plain.', 'Fingers', undefined, photo('emeraldRing')]], '/shop/'),
    h.products('feature', 5),
    h.prices('split', 'soft', 'Choosing a metal', [['22 karat gold', 'Deep colour, softer', 'Ceremony'], ['18 karat gold', 'Harder, better every day', 'Daily'], ['Sterling silver', 'Bright, kind to the purse', 'Start'], ['Platinum', 'Heavy, white, for ever', 'Always']]),
    h.steps('grid', 'plain', 'Made for you', [['Talk', 'What it is for, and when.'], ['Drawing', 'Three sketches, in pencil, within a week.'], ['Wax', 'You try it on before it is metal.'], ['Metal', 'Cast, filed, set, polished, stamped.']]),
    h.show('rows', 'plain', 'Three things to know|Before you spend this much', [['A ring', 'Wear it a size looser in summer. Hands swell, and then forget.', 'Fingers', 'item0'], ['A chain', 'Forty-five centimetres sits at the collarbone. Fifty sits below it. Try both with your shirt open.', 'Necks', 'item1'], ['An earring', 'Light enough to forget by lunch. If you can still feel it, it is too heavy.', 'Ears', 'item2']]),
    h.categories('mosaic', 'soft'),
    h.reasons('rows', 'dark'),
    h.reviews('single'),
    h.faq('split'),
  ],
});
export const jewel01Definition = jewel01.definition;
