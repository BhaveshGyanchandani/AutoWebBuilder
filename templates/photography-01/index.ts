import { studioTemplate } from '../studio-kit/design';
import { photoSet } from '../studio-kit/photos';
import { PHOTOS as PLACES } from '../hotel-01/photos';
import { PHOTOS as SPACES } from '../architect-01/photos';

/** Stand-in photographs, CC0; sources are in hotel-01/LICENCES.md, architect-01/LICENCES.md. */
const { assets, photo } = photoSet({ ...PLACES, ...SPACES }, ['mistLake', 'hillLake', 'boat', 'porch', 'spiralStair', 'stepsDetail']);

/** A photographer: nearly black, thin capitals, and the pictures doing all the talking. */
export const photography01 = studioTemplate({
  id: 'photography-01',
  version: '1.1.0',
  name: 'Quiet Shutter',
  description: 'A near-black photography portfolio with full-screen pictures, a wide gallery, packages and date enquiries.',
  kind: 'photography',
  schemaType: 'ProfessionalService',
  listing: 'Sessions',
  enquire: 'Check a date',
  words: { all: 'All sessions', search: 'Search sessions', one: 'session', many: 'sessions', ready: 'Dates open', assure: ['Pictures within three weeks', 'Prints you can keep', 'Backed up twice'] },
  galleryLabel: 'Portfolio',
  theme: { primary: '#e9e4da', accent: '#c98d5a', bg: '#0e0e10', surface: '#18181b', alt: '#151518', ink: '#f1ede5', muted: '#aba69c', line: '#34333a', dark: '#070708', radius: '0px' },
  night: true,
  accentInk: '#dba877',
  head: 'italiana',
  body: 'figtree',
  header: 'over',
  footer: 'centre',
  card: 'overlay',
  view: 'wide',
  contact: 'picture',
  about: 'half',
  gallery: 'wide',
  css: `h1,h2,h3{font-weight:400;letter-spacing:-.01em}:root{--fs-hero:clamp(3.6rem,9.4vw,9rem);--lh-hero:.94;--fs-h2:clamp(2.6rem,5.6vw,5rem);--fs-page:clamp(3.2rem,8vw,7rem);--wrap:1400px}.brand{font-size:1.9rem;font-weight:400}.card-title{font:400 1.7rem/1.1 var(--serif)}.show-cap h3,.benefit h3,.b-plans h3{font-size:1.7rem}.b-rows strong{font:400 1.5rem/1.2 var(--serif)}`,
  assets,
  copy: {
    announcement: 'Booking weddings for the coming winter',
    footer: 'Weddings, families and work. Mostly natural light.',
    hero: { title: 'Nobody say cheese.', text: 'I stand at the edge, I wait, and I take the picture just after the one everybody posed for.', button: 'See the sessions', second: 'Check a date' },
    categories: ['Weddings, portraits, work', ''],
    featured: ['Ways to be photographed', 'Each one ends with pictures you can hold.'],
    reasons: { title: 'What it is like', items: [
      ['No poses', 'Walk, talk, argue about the map. I will keep up.', ''],
      ['Two cameras, one person', 'You will forget I am there by the second cup of tea.', ''],
      ['Colours as they were', 'No filters that will look foolish in ten years.', ''],
    ] },
    promo: ['Is your date free?', 'Send the day and the place. I answer within a day, and I will say if somebody else would suit you better.', 'Check a date'],
    reviews: { title: 'After the album', items: [['Aditi and Kabir', 'There is one of my father laughing. We did not know that anybody had seen.'], ['Laurel & Co.', 'Our teapots have never looked so sure of themselves.'], ['Nani', 'I look like me. I had forgotten.']] },
    faq: { title: 'Before you book', items: [
      ['How many pictures do we get?', 'For a full day, about five hundred, chosen and finished. All of them yours to print.'],
      ['When do they arrive?', 'A handful the next morning. Everything within three weeks.'],
      ['We are awkward in front of a camera.', 'Everybody says so. We begin with a walk, and by the end you will have forgotten.'],
      ['Do you travel?', 'Gladly. You cover the train and a bed, and I bring the rest.'],
    ] },
    listing: ['Sessions', 'From an hour in the park to two days and a film.'],
    about: ['The person behind the pillar', 'If you do not notice me, it went well.'],
    story: ['A borrowed camera', 'My aunt lent me a camera for one wedding, and I never properly gave it back. I learned by staying late, and by missing the picture everyone else took.\n\n{{company}} is one photographer, two cameras and a very careful assistant. We do twenty weddings a year, because at twenty-one we begin to forget names.'],
    values: [['Wait', 'It is most of the work.'], ['Be kind', 'Some pictures are not for showing.'], ['Print them', 'Telephones get lost.']],
    contact: ['Check a date', 'The day, the place, and one thing you hope I will not miss.'],
    hours: 'Replies within a day, except on Saturdays',
    policies: ['A date is held for a week while you decide.', 'If your plans change, we move the date once without charge.'],
    gallery: ['Portfolio', 'Some of it. The rest belongs to the people in it.', ['Before the guests arrive', 'Sisters', 'The studio table', 'First light', 'The album, afterwards', 'The old camera', 'Rain, second day', 'Still on film']],
  },
  home: (h) => [
    h.hero('full', { image: photo('mistLake'), to: '/gallery/' }),
    h.show('mosaic', 'plain', 'Sample pictures|Stand-ins: replace them with your own work', [['Morning on the lake', 'Waiting for the light.', 'Landscape', undefined, photo('hillLake')], ['One boat', 'Nothing else needed.', 'Travel', undefined, photo('boat')], ['The porch', 'A quiet corner.', 'Homes', undefined, photo('porch')], ['A stair from below', 'Shape before colour.', 'Architecture', undefined, photo('spiralStair')]], '/gallery/'),
    h.plans('rows', 'plain', 'What it costs', [['An hour', '₹7,500', 'One place, one family; Forty finished pictures; Three prints'], ['A whole day', '₹65,000', 'From buttons to goodbyes; Five hundred pictures; Album included'], ['Two days and a film', '₹95,000', 'Everything above; Eight-minute film; Second photographer']], 'Check a date'),
    h.products('slider', 8, 'soft'),
    h.reasons('rows', 'dark'),
    h.feature('Hold it in your hands|Forty pages, sewn', 'We choose the order together, over a long table. It is printed on heavy cotton paper and bound so that it opens flat. Files are easy to lose. This will be on a shelf when your grandchildren are rude about your clothes.', { side: 'right', scene: 'item4', button: 'Ask about albums', to: '/contact/' }),
    h.pictures('feature', '', { gap: 'small' }),
    h.reviews('single', 'soft'),
    h.faq('split'),
  ],
});
