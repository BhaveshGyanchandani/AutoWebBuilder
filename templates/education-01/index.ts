import { studioTemplate } from '../studio-kit/design';
import { legalPages } from '../studio-kit/legal';
import { textAbout } from '../studio-kit/text-about';

/**
 * A tuition centre. A parent or student wants one thing first: is there a batch for this class at a time
 * we can manage, and what does it cost? So the timetable comes straight after the opening, then the fees.
 * Ruled tables, 4px corners, blue ink on white with marigold as the only surface colour.
 */
type Row = [string, string, string];
const TIMETABLE: Row[] = [
  ['Class 9 and 10, all subjects', 'Mon, Wed, Fri · Room 1', '4 to 6 pm'],
  ['Class 11 and 12, maths', 'Tue, Thu, Sat · Room 1', '4 to 6 pm'],
  ['Science entrance', 'Mon to Fri · Room 2', '6 to 8 pm'],
  ['Commerce and accounts', 'Mon, Wed, Fri · Room 3', '6 to 8 pm'],
  ['Spoken English', 'Saturday · Room 3', '3 to 5 pm'],
  ['Saturday test, every batch', 'Saturday · All rooms', '6 to 7 pm'],
];
const FEES: Row[] = [
  ['One subject', '₹1,600 a month', 'Three classes a week; Notes; Saturday test'],
  ['All subjects for your class', '₹2,800 a month', 'Every class for your year; Notes and tests; Sunday catch-up hour'],
  ['Entrance batch', '₹5,200 a month', 'Five evenings a week; Mock exams; One to one once a month'],
];
const TEACHERS: Array<[string, string]> = [
  ['[Teacher name]', 'Physics · [qualification] · [years] years of teaching'],
  ['[Teacher name]', 'Mathematics · [qualification] · [years] years of teaching'],
  ['[Teacher name]', 'Chemistry · [qualification] · [years] years of teaching'],
  ['[Teacher name]', 'English and commerce · [qualification] · [years] years of teaching'],
];

export const education01 = studioTemplate({
  id: 'education-01',
  name: 'Second Bell Academy',
  description: 'A tuition centre with the weekly timetable and fees up front, teachers, how a week runs and a free trial class.',
  kind: 'education',
  plain: true,
  outline: true,
  schemaType: 'EducationalOrganization',
  listing: 'Courses',
  enquire: 'Try a class',
  words: { all: 'All courses', search: 'Search courses', one: 'course', many: 'courses', ready: 'Seats open', assure: ['Two free classes first', 'Twenty to a batch', 'Notes included'] },
  theme: { primary: '#24308f', accent: '#ffb81c', bg: '#ffffff', surface: '#ffffff', alt: '#fff3cf', ink: '#161b42', muted: '#4b5173', line: '#cfd3e6', dark: '#161b42', radius: '4px' },
  accentInk: '#24308f',
  head: 'bricolageGrotesque',
  body: 'figtree',
  header: 'bar',
  footer: 'ledger',
  card: 'line',
  view: 'list',
  contact: 'split',
  about: 'letter',
  css: `h1,h2,h3{font-weight:800;letter-spacing:-.03em}:root{--fs-hero:clamp(2.6rem,5.4vw,4.6rem);--fs-h2:clamp(1.8rem,3vw,2.6rem);--fs-page:clamp(2.3rem,5vw,3.8rem)}
.b-section h2{font-size:1.5rem}.b-section .b-hero-title~* h2{margin-top:1em}
.sec{padding-block:clamp(48px,6.4vw,88px)}.sec-head,.sec-head.center{text-align:left}.sec-head .lead{margin-inline:0}
.b-rows,.b-faq{max-width:none}.hy-facts{border-top:6px solid var(--accent)}.hy{padding-bottom:clamp(32px,4vw,56px)}
.pl-rows .b-rows{border:2px solid var(--ink);gap:0}.pl-rows .b-rows li{display:grid;gap:4px 24px;padding:16px 18px;border:0;border-bottom:1px solid var(--line)}.pl-rows .b-rows li:last-child{border:0;background:var(--alt)}
.pl-rows .b-rows li>span:first-child{display:contents}.pl-rows .b-rows strong{max-width:none;font:700 1.15rem/1.35 var(--serif)}.pl-rows .b-rows small{color:var(--muted);align-self:center;margin:0}.pl-rows .b-rows li>span:last-child{font-weight:700;text-align:left;font-variant-numeric:tabular-nums;align-self:center}
@media(min-width:760px){.pl-rows .b-rows li{grid-template-columns:5fr 4fr 2fr}.pl-rows .b-rows li>span:last-child{text-align:right}}
.pn-rows .b-plans{gap:0;border-top:2px solid var(--ink)}.pn-rows .b-plans article{border-bottom:1px solid var(--line);border-radius:0}
.sp-grid .b-steps li::before{color:var(--accent-ink);opacity:1;font:800 1.5rem/1 var(--serif)}
.fq-split .wrap{display:grid;gap:16px}@media(min-width:900px){.fq-split .wrap{grid-template-columns:4fr 8fr;gap:64px}}
.pl-rows .b-rows small{opacity:1}.tm-rows .b-initial{display:none}
.b-visit .visit-in{grid-template-columns:1fr}.b-visit .visit-art{display:none}`,
  copy: {
    announcement: 'New batches begin on the first Monday of the month',
    footer: 'Classes 9 to 12 and entrance exams, in batches of twenty.',
    hero: { eyebrow: 'Coaching for classes 9 to 12 and entrance exams', title: 'Small batches, a test every Saturday.', text: 'Find your class in the timetable below. Sit in on two classes before paying anything.', button: 'Try two classes free', second: 'Courses and fees' },
    categories: ['Courses', ''],
    featured: ['Every course', 'Monthly fees, with notes and Saturday tests included.'],
    reasons: { title: 'What happens when a student falls behind', items: [
      ['Doubts first', 'The first fifteen minutes of every class are for last week’s questions.', ''],
      ['Catch-up on Sunday', 'A missed class is recorded for a week, and there is an hour on Sunday.', ''],
      ['A note to parents', 'One message a month: what is solid, what is shaky, what we are doing about it.', ''],
    ] },
    promo: ['Not sure which batch?', 'Bring the last report card and we will say which one fits.', 'Ask us'],
    reviews: { title: 'What families say', items: [['[Student name], class 12', '[A real review goes here: what was hard, and what changed.]'], ['[Parent name]', '[A real review goes here, in the parent’s own words.]']] },
    faq: { title: 'Parents and students ask', items: [
      ['Can we try before joining?', 'Yes, two classes, free. Come with a notebook.'],
      ['What if my child misses a class?', 'There is a recording for a week, and a catch-up hour on Sunday.'],
      ['Do you promise marks or ranks?', 'No. We promise the teaching, the tests and an honest monthly note.'],
      ['Is there help with fees?', '[Placeholder] A few seats in each batch are at a reduced fee. Write to us in confidence.'],
    ] },
    listing: ['All courses', '[Placeholder fees] Monthly, with notes and Saturday tests included.'],
    about: ['A tuition centre near you', 'Who teaches, how we teach and what we do not promise.'],
    story: ['Six students and a dining table', 'The first class of {{company}} was held at a dining table. There were six students.\n\nThere are more rooms now. A batch still stops at twenty, because past that the back row stops asking questions.\n\n[Placeholder] Registration: [number].'],
    values: [['Understanding, then speed', 'In that order.'], ['No toppers on posters', 'A student’s marks belong to the student.'], ['Home by eight', 'No class runs later.']],
    contact: ['Book a free class', 'Tell us the class, the subject and what is proving difficult.'],
    hours: 'Monday to Saturday, 3 to 8 pm\nSunday catch-up, 10 to 11 am',
    policies: ['We confirm a seat by message, with the date and what to bring.', 'Fees are monthly. Tell us before the first of the month if you would like to stop.'],
  },
  pages: [
    {
      slug: 'timetable', title: 'Timetable', menu: 'Timetable', intro: '[Placeholder timetable] The same slots all year. Exam months add revision hours.',
      blocks: (h) => [
        h.prices('rows', 'plain', 'This term', TIMETABLE),
        h.hours('split', 'soft', 'The year', [['New batches', 'First Monday of each month'], ['Revision hours', 'January to March'], ['Closed', '[Placeholder] festival dates']]),
      ],
    },
    {
      slug: 'fees', title: 'Fees and admission', menu: 'Fees', intro: '[Placeholder fees] What it costs, what is included and how to join.',
      blocks: (h) => [
        h.plans('rows', 'plain', 'Monthly fees', FEES, 'Try a class'),
        h.steps('grid', 'soft', 'Joining', [['Ask', 'Send the class and subject.'], ['Sit in', 'Two free classes.'], ['Join', 'Fill one form and pay the first month.']]),
      ],
    },
    ...legalPages({ collect: 'The student’s name, class and school, a parent’s name and phone number, attendance and test marks.', cancel: 'Fees are monthly. Tell us before the first of the month to stop.' }),
  ],
  aboutPage: textAbout('Try two classes free'),
  home: (h) => [
    h.hero('brief', { to: '/contact/', second: '/fees/', points: ['Next batches|First Monday of the month', 'Batch size|20 students at most', 'Trial|Two classes, no payment', 'Office|Monday to Saturday, 3 to 8 pm'] }),
    h.prices('rows', 'plain', 'This term’s timetable|[Placeholder timetable] Same slot all year', TIMETABLE),
    h.plans('rows', 'soft', 'Fees, per month|[Placeholder fees] Notes and tests included', FEES, 'Try a class'),
    h.steps('grid', 'plain', 'How a week runs', [['Questions', 'Each class opens with what was not clear last time.'], ['Teaching', 'New work, then problems done in the room.'], ['Saturday test', 'Forty minutes on the week’s work.'], ['Sunday note', 'Marked paper back, with three problems to redo.']]),
    h.reasons('grid', 'soft'),
    h.team('rows', 'plain', 'Who teaches', TEACHERS),
    h.products('list', 8, 'plain'),
    h.reviews('grid', 'soft'),
    h.faq('split', 'plain'),
    h.visit('soft', 'Come and see a class', 'Parents are welcome to sit at the back for the first one.', [['Address', '12 Sample Street, Your City'], ['Office', 'Monday to Saturday, 3 to 8 pm'], ['Phone', '+91 00000 00000']], { button: 'Book a free class' }),
  ],
});
