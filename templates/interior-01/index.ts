import { studioTemplate } from '../studio-kit/design';
import { photoSet } from '../studio-kit/photos';
import { PHOTOS as SPACES } from '../architect-01/photos';
import { PHOTOS as ROOMS } from '../hotel-01/photos';

/** Stand-in photographs, CC0; sources are in architect-01/LICENCES.md, hotel-01/LICENCES.md. */
const { assets, photo } = photoSet({ ...SPACES, ...ROOMS }, ['concreteFlat', 'curtainRoom', 'panelRoom', 'atticRoom', 'plasterStair']);

/** An interiors practice: a drawing-office page. Thin lines, a side column, one brick colour. */
export const interior01 = studioTemplate({
  id: 'interior-01',
  version: '1.1.0',
  name: 'Room Tone',
  description: 'An architectural interiors practice with a side menu, numbered projects, a clear process and fees explained.',
  kind: 'interior',
  schemaType: 'ProfessionalService',
  listing: 'Services',
  enquire: 'Start a project',
  words: { all: 'What we do', search: 'Search', one: 'service', many: 'services', ready: 'Taking projects', assure: ['Fixed design fee', 'One person throughout', 'No commission on furniture'] },
  galleryLabel: 'Work',
  theme: { primary: '#2c2a28', accent: '#c2532f', bg: '#efedea', surface: '#f8f7f5', alt: '#e2dfda', ink: '#22201e', muted: '#625e59', line: '#cbc6bf', dark: '#22201e', radius: '0px' },
  accentInk: '#a63f1e',
  head: 'outfit',
  body: 'outfit',
  header: 'side',
  footer: 'ledger',
  card: 'plain',
  view: 'wide',
  contact: 'poster',
  about: 'poster',
  gallery: 'wide',
  css: `h1,h2,h3{font-weight:300;letter-spacing:-.045em}:root{--fs-hero:clamp(3rem,7vw,7rem);--lh-hero:.95;--fs-poster:clamp(2.8rem,8vw,7.6rem);--fs-h2:clamp(2.2rem,4.8vw,4.2rem);--sec:clamp(72px,9vw,140px)}.card-media{aspect-ratio:4/3}.card-title{font-weight:400;font-size:1.4rem;letter-spacing:-.02em}.benefit h3,.b-steps h3{font-weight:400;font-size:1.3rem}.brand{font-weight:500}`,
  assets,
  copy: {
    announcement: '',
    footer: 'Interiors for homes, offices and small shops.',
    hero: { title: 'Rooms that sound right.', text: 'We plan the light, the storage and the way you walk through a space. Colour comes later. It is usually quieter than people expect.', button: 'What we do', second: 'Start a project' },
    categories: ['Homes, work, advice', ''],
    featured: ['Ways to work with us', 'From two hours at your kitchen table to a finished building.'],
    reasons: { title: 'How we think', items: [
      ['Plan before paint', 'If the plan is wrong, no cushion will save it.', ''],
      ['Half the storage you want', 'And exactly the storage you need, where you will use it.', ''],
      ['Light in three layers', 'To see by, to work by, to sit in.', ''],
      ['Nothing we would not live with', 'We test handles by using them for a month.', ''],
    ] },
    promo: ['Two hours at your table', 'Bring the floor plan, the arguments and the budget. You leave with a drawing and a list, whether or not you hire us.', 'Book a consultation'],
    reviews: { title: 'A year later', items: [['The Kulkarnis', 'They removed a wall and four arguments.'], ['Dana, café owner', 'The queue stopped blocking the door. Sales went up. It was one counter.'], ['Rehan T.', 'I kept waiting for them to be difficult. They never were.']] },
    faq: { title: 'Before the first meeting', items: [
      ['How do you charge?', 'A fixed design fee, agreed at the start, in three parts. We take no commission from shops or builders.'],
      ['Can you work with my own contractor?', 'Yes. We draw, they build, and we visit each week.'],
      ['How long does a home take?', 'Eight weeks to design, then three to five months on site, depending on what we find behind the tiles.'],
      ['Is my flat too small?', 'Small ones are the best problems.'],
    ] },
    listing: ['What we do', 'Three sizes of help.'],
    about: ['A small practice', 'Four people, one large table.'],
    story: ['We used to be carpenters', 'Two of us, anyway. It means that we draw things that can be built, and know what they will cost before we fall in love with them.\n\n{{company}} takes on six homes a year and a few smaller jobs in between. The person you meet first is the person who will be on site in month five, holding the tape.'],
    values: [['Tell them the cost early', 'Nobody likes surprises in plaster.'], ['Reuse the good bits', 'Old doors, old floors, old light switches.'], ['Finish', 'The last five percent is the part you touch.']],
    contact: ['Start a project', 'Where is it, how large, and what annoys you most about it?'],
    hours: 'Mon to Fri, 10 to 6',
    policies: ['We reply within two days with a time to talk.', 'The first conversation is free. You can move it as often as you like.'],
    gallery: ['Work', 'Recent rooms.', ['A house round a courtyard', 'The model, before the house', 'Choosing the colours', 'One good sofa', 'A small office, planned', 'The plan, version nine']],
  },
  home: (h) => [
    h.hero('editorial', { image: photo('panelRoom'), to: '/service/', points: ['Six homes a year', 'Fixed design fee', 'One person throughout'] }),
    h.show('mosaic', 'plain', 'Rooms and details|Sample photographs, not our own projects', [['Living and working', 'Low furniture, deep windows.', '01', undefined, photo('concreteFlat')], ['A bedroom with morning light', 'Curtains first, then colour.', '02', undefined, photo('curtainRoom')], ['Under the roof', 'One window, placed well.', '03', undefined, photo('atticRoom')], ['A stair', 'Plaster and a thin rail.', '04', undefined, photo('plasterStair')]], '/gallery/'),
    h.products('grid', 4),
    h.steps('path', 'soft', 'How it goes', [['Listen, two weeks', 'We visit twice, once in the evening.'], ['Draw, six weeks', 'Plan, light, materials. You see everything three times.'], ['Price', 'Three builders, one drawing, no guesswork.'], ['Build', 'We are on site each week until the last handle is on.']]),
    h.reasons('rows', 'dark'),
    h.feature('Colour comes last|It is usually quieter than you expect', 'We live with samples for a fortnight, on the real wall, at every hour. Most people begin with twelve and end with one, slightly warmer than the one they started with.', { layout: 'panel', side: 'right', tone: 'brand', scene: 'item2', button: 'Ask about a palette', to: '/contact/' }),
    h.reviews('single'),
    h.faq('split', 'soft'),
    h.promo('strip'),
  ],
});
