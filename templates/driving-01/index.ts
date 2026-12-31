import { studioTemplate } from '../studio-kit/design';
import { legalPages } from '../studio-kit/legal';
import { textAbout } from '../studio-kit/text-about';

/**
 * A driving school. A learner (often with a parent paying) wants the price of a course, what is taught in
 * it and how long until the test. So the page opens with the figures, then the lessons one by one.
 * Condensed capitals-weight headings, white and asphalt, signal yellow only as a surface, 2px rules.
 */
type Row = [string, string, string];
const PRICES: Row[] = [
  ['Trial lesson', '45 minutes, in our car', '₹500'],
  ['10 lessons', 'For those who have driven before', '₹5,500'],
  ['20 lessons', 'Beginner course, with test-day car', '₹10,500'],
  ['Single extra lesson', '45 minutes', '₹600'],
  ['Two-wheeler, 10 lessons', 'Scooter or motorcycle with gears', '₹3,000'],
  ['Licence paperwork', 'Forms and appointments; government fees extra', '₹1,200'],
];
const LESSONS: Array<[string, string]> = [
  ['Seat, mirrors, controls', 'Lessons 1 and 2. Starting, stopping and stalling without panic.'],
  ['Steering and gears', 'Lessons 3 to 5 on an empty ground, then quiet lanes.'],
  ['Junctions', 'Lessons 6 to 9. Signals, right of way and roundabouts.'],
  ['Traffic', 'Lessons 10 to 13. Market roads, two-wheelers and buses.'],
  ['Parking and reversing', 'Lessons 14 to 16. Parallel, bay and a reverse S.'],
  ['Highway and night', 'Lessons 17 and 18. Overtaking, dipped lights, rain if it comes.'],
  ['Mock tests', 'Lessons 19 and 20 on the test route, marked like the real one.'],
];

export const driving01 = studioTemplate({
  id: 'driving-01',
  name: 'Clutch Point Driving School',
  description: 'A driving school with lesson prices, a lesson-by-lesson syllabus, the licence steps, instructors and booking.',
  kind: 'general',
  plain: true,
  outline: true,
  schemaType: 'EducationalOrganization',
  listing: 'Courses',
  enquire: 'Book a lesson',
  words: { all: 'All courses', search: 'Search courses', one: 'course', many: 'courses', ready: 'Slots open', assure: ['Dual-control cars', 'Same instructor', 'Pick-up nearby'] },
  theme: { primary: '#17191c', accent: '#ffc400', bg: '#ffffff', surface: '#ffffff', alt: '#f1f1ee', ink: '#17191c', muted: '#4c5056', line: '#c8c9c4', dark: '#17191c', radius: '3px' },
  accentInk: '#6d5300',
  head: 'bigShouldersDisplay',
  body: 'archivo',
  header: 'block',
  footer: 'slim',
  card: 'line',
  view: 'list',
  contact: 'split',
  about: 'half',
  css: `h1,h2,h3{font-weight:800;letter-spacing:0;line-height:1}:root{--fs-hero:clamp(3.1rem,7.4vw,6.6rem);--fs-h2:clamp(2.2rem,4vw,3.4rem);--fs-page:clamp(2.8rem,6vw,5rem);--lh-hero:.94}h3{font-size:1.5rem}
.b-section h2{font-size:1.5rem}.b-section .b-hero-title~* h2{margin-top:1em}
.sec{padding-block:clamp(48px,6vw,84px)}.sec-head,.sec-head.center{text-align:left}.sec-head .lead{margin-inline:0}.b-rows,.b-faq{max-width:none}
.hy-brief{background:var(--accent);color:#17191c}.hy-brief .eyebrow,.hy-brief .lead{color:#17191c}.hy-brief .hy-facts{background:#17191c;color:#fff;border:0;padding:6px 22px}.hy-brief .hy-facts>div{border-color:#4a4d52}.hy-brief .hy-facts>div:last-child{border:0}.hy-brief .hy-facts dd{font:800 1.8rem/1.1 var(--serif);text-align:right}.hy-brief .hy-facts>div{align-items:center;grid-template-columns:1fr auto}.hy-brief .btn.ghost{border-color:#17191c;color:#17191c}
.sp-grid .b-steps{grid-template-columns:1fr;gap:0;border-left:10px solid var(--ink)}.sp-grid .b-steps li{position:relative;display:grid;gap:4px 24px;padding:18px 0 18px 28px;border:0;border-bottom:1px solid var(--line)}.sp-grid .b-steps li::before{color:var(--ink);opacity:1;font:800 2rem/1 var(--serif)}.sp-grid .b-steps h3,.sp-grid .b-steps p{margin:0}
@media(min-width:760px){.sp-grid .b-steps li{grid-template-columns:56px 4fr 7fr;align-items:center}}
.pl-board .b-rows li>span:last-child{font:800 1.8rem/1 var(--serif);white-space:nowrap}
.pl-split .wrap,.fq-split .wrap{display:grid;gap:16px}@media(min-width:900px){.pl-split .wrap,.fq-split .wrap{grid-template-columns:4fr 8fr;gap:64px}}
.tm-rows .b-initial{display:none}.hd-block .nav a.nav-cat{display:none}@media(min-width:701px) and (max-width:1100px){.hd-block .nav a{padding-inline:8px}}
.b-visit .visit-in{grid-template-columns:1fr}.b-visit .visit-art{display:none}`,
  copy: {
    announcement: 'Early morning slots from 6 am, before college and work',
    footer: 'Car and two-wheeler lessons, with pick-up nearby.',
    hero: { eyebrow: 'Car and two-wheeler lessons in [your area]', title: 'Learn to drive, pass your test.', text: 'One instructor from the first lesson to test day, in a car with a second set of pedals.', button: 'Book a trial lesson', second: 'See what is taught' },
    categories: ['Courses', ''],
    featured: ['Courses', 'Take the full course or only the lessons you need.'],
    reasons: { title: 'In every car', items: [
      ['Dual controls', 'The instructor can brake and declutch from the other seat.', ''],
      ['The same instructor', 'So you are not starting again each lesson.', ''],
      ['A progress card', 'What you can do, what needs work, after every lesson.', ''],
    ] },
    promo: ['Already have a licence but afraid to drive?', 'Refresher lessons on the roads you actually use.', 'Ask about refreshers'],
    reviews: { title: 'From learners', items: [['[Learner name]', '[A real review goes here.]'], ['[Learner name]', '[A real review goes here.]']] },
    faq: { title: 'Questions learners ask', items: [
      ['How old do I have to be?', '[Placeholder: check your state’s rules] 18 for a car. Some two-wheelers can be learned earlier with a parent’s consent.'],
      ['How many lessons will I need?', 'Most beginners take the 20-lesson course. After the trial lesson we tell you honestly if you need fewer.'],
      ['Do you pick me up?', 'Within [number] km, yes, at no charge. Further away, meet us at the office.'],
      ['What if I fail the test?', 'Take single lessons on what was marked, and rebook when both of you are ready.'],
    ] },
    listing: ['Courses and lessons', '[Placeholder prices] All lessons are 45 minutes of driving.'],
    about: ['A school with a few cars', 'Patient instructors, checked cars and no shouting.'],
    story: ['Nobody learns while being shouted at', '{{company}} was started by an instructor who learned from an uncle and did not enjoy it.\n\nWe say what we are going to do, show it, let you try it and tell you what happened. That is the whole method.\n\n[Placeholder] Driving school licence: [number]. Vehicles insured with [insurer].'],
    values: [['Calm', 'Mistakes are what the second pedals are for.'], ['Honest', 'You are told when you are ready, and when you are not.'], ['On time', 'A late start is added to the end.']],
    contact: ['Book a lesson', 'Tell us which vehicle, where to pick you up and the hours you can manage.'],
    hours: 'Lessons: 6 am to 8 pm, every day\nOffice: Monday to Saturday, 10 to 6',
    policies: ['We confirm the slot and pick-up point by message.', 'Move a lesson free with 12 hours’ notice.'],
  },
  pages: [
    {
      slug: 'lessons', title: 'What is taught', menu: 'Lessons', intro: 'The 20-lesson beginner course, in order. A learner who has driven before starts where they need to.',
      blocks: (h) => [h.steps('grid', 'plain', 'Lesson by lesson', LESSONS)],
    },
    {
      slug: 'licence', title: 'Getting your licence', menu: 'Licence', intro: '[Placeholder] The steps and papers. Rules differ by state and change: check before you publish.',
      sections: [
        ['1. Learner’s licence', 'Proof of age and address, photographs and a short test on road signs. We fill the form with you and book the slot.'],
        ['2. The waiting period', 'You must hold the learner’s licence for [number] days before the driving test. Lessons happen now.'],
        ['3. The driving test', 'We take you in the car you learned on. Bring the learner’s licence and the appointment slip.'],
        ['Government fees', 'Paid by you to the transport office: [amounts]. They are not part of our price.'],
      ],
    },
    ...legalPages({ collect: 'Your name, age, address, phone number, licence papers and lesson records.', cancel: 'A lesson moved with less than 12 hours’ notice is counted as taken. Unused lessons are refunded less [amount].' }),
  ],
  aboutPage: textAbout('Book a trial lesson'),
  home: (h) => [
    h.hero('brief', { to: '/contact/', second: '/lessons/', points: ['Trial lesson|₹500', '20-lesson course|₹10,500', 'Two-wheeler|₹3,000', 'First slot|6 am'] }),
    h.prices('board', 'plain', 'Prices|[Placeholder prices] Fuel included, government fees extra', PRICES),
    h.steps('grid', 'soft', 'The beginner course|20 lessons, in order', LESSONS),
    h.reasons('grid', 'plain'),
    h.hours('split', 'soft', 'Lesson slots|[Placeholder] Book a week ahead', [['Early', '6 to 9 am'], ['Day', '11 am to 4 pm, usually free soonest'], ['Evening', '5 to 8 pm']]),
    h.team('rows', 'plain', 'Instructors', [['[Instructor name]', 'Car · licence [number] · speaks [languages]'], ['[Instructor name]', 'Car and two-wheeler · licence [number] · speaks [languages]']]),
    h.products('list', 6, 'soft'),
    h.reviews('grid', 'plain'),
    h.faq('split', 'soft'),
    h.visit('plain', 'Where we pick up', 'If your street is not listed, ask; we may pass it anyway.', [['Areas', '[Area one], [area two], [area three]'], ['Office', '12 Sample Street, Your City'], ['Phone', '+91 00000 00000']], { button: 'Book a lesson' }),
  ],
});
