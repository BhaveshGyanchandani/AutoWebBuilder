import { studioTemplate } from '../studio-kit/design';
import { legalPages } from '../studio-kit/legal';

/**
 * A family clinic. What a patient needs, in order: is it open, what does it cost, who will see me,
 * how do I get there. No drawings; the information is the page.
 * Type 17px body, headings 700 at 1.05; 8px spacing steps; one teal; 4px corners; rules, not shadows.
 */
export const clinic01 = studioTemplate({
  id: 'clinic-01',
  name: 'Banyan Family Clinic',
  description: 'A calm family clinic with appointment requests, a fee list, doctors’ hours, first-visit guidance and clear directions.',
  version: '1.2.0',
  kind: 'clinic',
  plain: true,
  schemaType: 'MedicalClinic',
  listing: 'Services',
  enquire: 'Request a visit',
  words: { all: 'All services', search: 'Search services', one: 'service', many: 'services', ready: 'Appointments this week', assure: ['Fees shown up front', 'Same-day slots kept free', 'Records kept private'] },
  theme: { primary: '#0a5c5a', accent: '#0a5c5a', bg: '#ffffff', surface: '#ffffff', alt: '#eef4f3', ink: '#10201f', muted: '#465958', line: '#cdd9d8', dark: '#0b3535', radius: '4px' },
  accentInk: '#0a5c5a',
  head: 'figtree',
  body: 'figtree',
  header: 'desk',
  footer: 'sheet',
  card: 'line',
  view: 'list',
  contact: 'split',
  category: {
    layout: 'ledger',
    panel: { title: 'Before you come', facts: [['hours', 'Open'], ['phone', 'Call'], ['address', 'Find us'], ['booking', 'Appointments'], ['changes', 'If you cannot come']], links: [['All fees', '/fees/']] },
  },
  about: 'half',
  css: `h1,h2,h3{font-weight:700;letter-spacing:-.025em}:root{--fs-hero:clamp(2.4rem,4.6vw,3.8rem);--fs-h2:clamp(1.7rem,2.6vw,2.2rem);--fs-page:clamp(2.2rem,4vw,3.2rem)}body{font-size:17px}
.sec{padding-block:clamp(48px,6vw,80px)}.sec-head,.sec-head.center{text-align:left;margin-bottom:24px}.sec-head .lead{margin-inline:0}
.b-rows,.b-faq{max-width:none}.pl-split .wrap,.fq-split .wrap{display:grid;gap:16px}@media(min-width:900px){.pl-split .wrap,.fq-split .wrap{grid-template-columns:4fr 8fr;gap:64px}}
.b-team{grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr));max-width:none;gap:0}.b-team figure{display:flex;gap:16px;align-items:center;text-align:left;border-top:1px solid var(--line);padding:16px 0}.b-initial,.b-team img{width:56px;height:56px;margin:0;font-size:1.3rem;border-radius:4px}
.b-visit .visit-in{grid-template-columns:1fr;max-width:var(--wrap)}.b-visit .visit-art{display:none}
.card-title{font-weight:700}
.cg-head{padding-bottom:4px}.cg-ledger .cg-panel{background:var(--alt);padding:20px 24px}.cg-ledger .cg-panel dl>div:last-child{border:0}`,
  copy: {
    announcement: 'In an emergency, go straight to the nearest hospital',
    footer: 'Everyday care for every age, close to home.',
    hero: { title: 'A family doctor, with time to listen.', text: 'Fevers, check-ups, children, blood pressure and the thing you have been meaning to ask about. Places are kept free each morning for people who wake up unwell.', button: 'Request a visit', second: 'See fees' },
    categories: ['Services', ''],
    featured: ['Most asked for', 'The usual fee is shown. We tell you before anything costs more.'],
    reasons: { title: 'What a visit is like', items: [
      ['Fifteen minutes, not five', 'Long enough to say the second thing, which is often the important one.', ''],
      ['Explained in your language', 'What it is, what to do and when to worry, written down to take home.', ''],
      ['Tests under one roof', 'Blood tests, ECG and X-ray on site. Results by message, the same day where possible.', ''],
      ['Private', 'Your records are seen by the people treating you, and nobody else.', ''],
    ] },
    promo: ['When did you last have a check-up?', 'One morning, one blood test, one conversation.', 'Request a check-up'],
    reviews: { title: 'From our patients', items: [] },
    faq: { title: 'Before you come', items: [
      ['Do I need an appointment?', 'It helps. For a same-day visit, call after eight in the morning.'],
      ['What should I bring?', 'Your medicines or a photograph of them, any recent reports, and a relative if you would like one with you.'],
      ['Do you accept insurance?', 'We give an itemised bill that you can claim with. Ask us about your insurer.'],
      ['What counts as an emergency?', 'Chest pain, trouble breathing, heavy bleeding, sudden weakness or confusion. Do not book here. Go to the nearest hospital.'],
    ] },
    listing: ['Services and fees', 'The usual fee for each. We tell you before anything costs more.'],
    about: ['About the clinic', 'A neighbourhood practice: doctors, nurses and a receptionist who knows the diary.'],
    story: ['One room and a bench', '{{company}} opened as one room with a bench under the tree outside. Some of the children vaccinated in that first year now bring their own.\n\nWe have more rooms and better equipment. The habit of asking how everybody else at home is doing has not changed.'],
    values: [['Listen first', 'Most answers arrive in the first two minutes.'], ['No test without a reason', 'We will tell you what it is for.'], ['Say when we do not know', 'And send you to somebody who does.']],
    contact: ['Request a visit', 'Tell us who it is for and which mornings or evenings suit you. Please do not send medical details here.'],
    hours: 'Mon to Sat, 8 to 1 and 5 to 8.30\nSunday, 9 to 12',
    policies: ['We confirm every visit by message or call.', 'Please let us know two hours ahead if you cannot come, so that somebody else can.'],
  },
  pages: [
    {
      slug: 'fees', title: 'Fees', menu: 'Fees', intro: '[Placeholder prices] Replace these with your own before publishing.',
      blocks: (h) => [
        h.prices('split', 'plain', 'Consultations|Payable at the desk', [['General consultation', '15 minutes', '₹500'], ['Follow-up within seven days', 'Same complaint', '₹200'], ['Child visit and vaccination', 'Vaccine charged separately', '₹600'], ['Skin consultation', 'Saturdays', '₹700']]),
        h.prices('split', 'soft', 'Tests and treatment|Fasting for blood sugar and lipids', [['Full body check-up', 'Blood, ECG and a conversation', '₹2,200'], ['Sugar and diabetes review', 'Fasting and after food', '₹700'], ['Physiotherapy session', '30 minutes', '₹800'], ['Dressing and minor wounds', 'Materials included', '₹400']]),
      ],
    },
    ...legalPages({ collect: 'Your name, how to reach you, and what you write when you ask for a visit. Medical records are held at the clinic, not on this website.', cancel: 'Please tell us at least two hours ahead if you cannot come.' }),
  ],
  aboutPage: (h, ctx) => [
    h.b('Section', { tone: 'plain', padding: 'small', content: [
      h.b('Heading', { title: ctx.text('about', 'hero', 'title'), size: 'hero', align: 'left' }),
      h.b('Text', { text: ctx.text('about', 'story', 'description'), format: 'paragraph', size: 'large', align: 'left' }),
    ] }),
    h.team('rows', 'plain', 'Doctors and staff|[Placeholder] Add names and registration numbers', [['Doctor’s name', 'General medicine · Reg. no. [number]'], ['Doctor’s name', 'Children · Reg. no. [number]'], ['Nurse’s name', 'Vaccinations and dressings'], ['Receptionist’s name', 'Appointments']]),
    h.b('Cards', { title: ctx.text('about', 'values', 'title'), layout: 'grid', tone: 'soft', items: ctx.list('about', 'values', 'items').map((v) => ({ icon: '', title: String(v.title ?? ''), text: String(v.description ?? '') })) }),
  ],
  home: (h) => [
    h.hero('brief', { to: '/contact/', second: '/fees/', points: ['Mornings|Mon to Sat, 8 to 1', 'Evenings|Mon to Sat, 5 to 8.30', 'Sunday|9 to 12', 'Walk-ins|Before 9 am'] }),
    h.products('list', 5, 'plain'),
    h.hours('split', 'soft', 'Who is in, and when|Call to check on public holidays', [['General medicine', 'Mon to Sat, 8 to 1 and 5 to 8.30'], ['Children', 'Mon, Wed and Fri, 5 to 8'], ['Physiotherapy', 'Tue, Thu and Sat, 9 to 1'], ['Dental', 'Mon to Fri, 10 to 1'], ['Skin', 'Saturday, 10 to 1'], ['Blood tests', 'Every morning, 7.30 to 10']]),
    h.reasons('rows', 'plain'),
    h.steps('grid', 'soft', 'Your first visit', [['Ask for a time', 'By message or by phone. Same day if you are unwell.'], ['Come ten minutes early', 'Bring your medicines and old reports.'], ['Leave with a plan', 'Written down, with a number to call if something changes.']]),
    h.team('rows', 'plain', 'Who you will see|[Placeholder] Your doctors’ names and registration numbers', [['Doctor’s name', 'General medicine'], ['Doctor’s name', 'Children'], ['Nurse’s name', 'Vaccinations and dressings']]),
    h.prices('split', 'soft', 'Tests and results|[Placeholder] How long you will wait', [['Blood sugar and lipids', 'Come without breakfast', 'Same day'], ['Full blood count', 'Any morning', 'Same day'], ['ECG', 'No preparation', 'At the visit'], ['X-ray', 'Tell us if you may be pregnant', 'Next morning']]),
    h.visit('plain', 'Finding us', 'Ground floor, with a ramp and a parking space kept for people who cannot walk far.', [['Address', '12 Sample Street, Your City'], ['By bus', 'Stop outside the gate'], ['By car', 'Six spaces, one reserved'], ['Pharmacy', 'Next door, open until 10']], { button: 'Request a visit' }),
    h.faq('split', 'soft'),
  ],
});
