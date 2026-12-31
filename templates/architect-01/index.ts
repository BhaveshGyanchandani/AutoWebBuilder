import { studioTemplate } from '../studio-kit/design';
import type { Composer } from '../studio-kit/home';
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

/** Sample projects: [name, year, place, type, status, photograph]. All of it is made up. */
const PROJECTS: Array<[string, string, string, string, string, PhotoName]> = [
  ['Long house with a pool', '2025', 'Hill site', 'New house', 'Built', 'poolHouse'],
  ['Gallery stair', '2024', 'Old town', 'Adaptation', 'Built', 'steelStair'],
  ['Concrete flat', '2024', 'City centre', 'Flat refit', 'Built', 'concreteFlat'],
  ['Room under the roof', '2023', 'North suburb', 'Loft conversion', 'Built', 'atticRoom'],
  ['Stair tower', '2025', 'Lake road', 'Extension', 'On site', 'spiralStair'],
  ['Curved stair hall', '2026', 'Old town', 'Repair', 'On site', 'plasterStair'],
  ['Courtyard window', '2022', 'City centre', 'Flat repair', 'Built', 'balconyWindow'],
  ['Stone wall house', '2026', 'Village edge', 'New house', 'In design', 'stoneWall'],
  ['Stepped forecourt', '2026', 'Civic quarter', 'Public space', 'Awaiting approval', 'stepsDetail'],
  ['Room for one window', '2026', 'Hill site', 'Exhibition study', 'In design', 'slitWall'],
];
const numbered = (i: number) => `${String(i + 1).padStart(2, '0')}  ${PROJECTS[i]![0]}`;

/** The index as ruled rows: number and name, then year, place and type, then status. */
const projectIndex = (h: Composer, count = PROJECTS.length) =>
  h.prices('rows', 'plain', 'Project index|Sample projects: year, place, type and status are made up', PROJECTS.slice(0, count).map(([, year, place, type, status], i): [string, string, string] => [numbered(i), `${year} · ${place} · ${type}`, status]));

/** Large photographs of the projects at these places in the index. */
const plates = (h: Composer, title: string, picks: number[], link: string) =>
  h.show('grid', 'plain', title, picks.map((i): [string, string, string, undefined, string] => {
    const [, year, place, type, status, name] = PROJECTS[i]!;
    return [numbered(i), 'Placeholder photograph, sample details.', `${year} · ${place} · ${type} · ${status}`, undefined, photo(name)];
  }), link);

/**
 * A small architecture practice. The visitor wants to see what has been built, find something like
 * their own project, understand the fee stages and then write.
 * Ruled grid, one grotesque, black, white and greys, square, the photographs as large as they will go.
 */
export const architect01 = studioTemplate({
  id: 'architect-01',
  name: 'Orvane Studio',
  description: 'An architecture practice with a numbered project index, large photographs, services, fee stages and project enquiries.',
  kind: 'general',
  schemaType: 'ProfessionalService',
  listing: 'Services',
  enquire: 'Enquire',
  theme: { primary: '#111111', accent: '#111111', bg: '#f7f7f6', surface: '#ffffff', alt: '#e8e8e6', ink: '#111111', muted: '#4c4c4c', line: '#bdbdbb', dark: '#161616', radius: '0px' },
  accentInk: '#111111',
  head: 'archivo',
  body: 'archivo',
  header: 'split',
  footer: 'slim',
  card: 'square',
  view: 'wide',
  contact: 'panel',
  about: 'wide',
  gallery: 'wide',
  assets,
  css: `.sec-head,.story-copy,.show-item,.benefit,.b-steps li,.b-plans article{animation:none}
h1,h2,h3{font-weight:500;letter-spacing:-.02em}:root{--fs-h2:clamp(1.6rem,2.6vw,2.4rem);--fs-page:clamp(2.2rem,4.6vw,3.8rem);--pic:0px}
.sec{padding-block:clamp(48px,6vw,88px)}.sec-head,.sec-head.center{text-align:left;margin-bottom:28px}.sec-head .lead{margin-inline:0}
.hero{background:none;padding:clamp(48px,7vw,112px) 0 clamp(24px,3vw,48px)}.hero .b-stack{justify-items:start;text-align:left;gap:0}.hero-copy h1{font-size:clamp(2.3rem,5.4vw,4.6rem);line-height:1.03;max-width:17ch}.hero .lead{margin-inline:0;max-width:52ch}.hero .cta-row{justify-content:flex-start}
.b-section.pad-large>.b-block>.lead:only-child{font-size:clamp(1.3rem,2vw,1.8rem)}
.b-rows,.b-faq{max-width:none}.b-rows li{border-top:0;padding:16px 0}.b-rows strong{font-weight:500;white-space:pre-wrap;font-variant-numeric:tabular-nums}
.pl-rows .b-rows{border-top:2px solid var(--ink)}.pl-rows .b-rows li>span:first-child{flex:1;display:grid;gap:2px 24px}
@media(min-width:760px){.pl-rows .b-rows li{display:grid;grid-template-columns:minmax(0,10fr) minmax(0,2fr);gap:24px}.pl-rows .b-rows li>span:first-child{grid-template-columns:1fr 1fr}.pl-rows .b-rows strong{max-width:none}}
.show-grid{gap:40px 16px}.show-pic{background:var(--alt)}.show-grid .show-pic{aspect-ratio:4/3}.show-item:only-child .show-pic{aspect-ratio:16/9}
.show-cap{border-top:1px solid var(--ink);margin-top:10px;padding-top:8px}.show-cap strong{font:500 1.15rem/1.3 var(--serif);white-space:pre-wrap}
.story-art img,.visit-art img{width:100%;aspect-ratio:4/3;object-fit:cover}
.card-media{background:var(--alt);aspect-ratio:4/3}.link-arrow .ic,.ct-list .ic{display:none}
.gl-wide .shot{aspect-ratio:4/3}@media(min-width:800px){.gl-wide li:nth-child(5n+1) .shot{aspect-ratio:16/9}}
.cat-list a,.lightbox img,.lb-close{border-radius:0}
.promo{background:var(--dark)}`,
  copy: {
    announcement: '',
    footer: 'Architecture for houses, flats and small public buildings.',
    hero: { title: 'Houses, alterations and small public buildings.', text: 'A small architecture practice. We draw, get approvals and follow the work on site. The projects and photographs here are samples.', button: 'Enquire about a project', second: 'See the projects' },
    categories: ['Kinds of work', ''],
    featured: ['Services', 'What we are asked to do, with starting fees. [Placeholder prices]'],
    reasons: { title: 'How we work', items: [
      ['One architect throughout', 'The person who draws the project also visits the site.', ''],
      ['Fees by stage', 'Each stage is priced and agreed before it starts.', ''],
      ['Drawings you can follow', 'Plans, sections and models, explained in plain words.', ''],
      ['Costs checked early', 'We compare the design with your budget at each stage.', ''],
    ] },
    promo: ['Have a site or a building in mind?', 'Tell us where it is, what you need and when you hope to start.', 'Enquire about a project'],
    reviews: { title: 'From clients', items: [] },
    faq: { title: 'Common questions', items: [
      ['When should we get in touch?', 'Before you buy or draw anything, if you can. A short visit can show what a site or building will allow.'],
      ['What does a first visit cost?', 'It has a fixed fee, listed under Services. [Placeholder: say whether it is taken off later fees.]'],
      ['Do you handle approvals?', 'We prepare the drawings and answer the authority’s questions. The authority decides, and we cannot promise a date.'],
      ['Do you build it?', 'No. We help you choose a contractor, then visit the site and check the work against the drawings.'],
      ['Do you take small projects?', 'Yes, including single rooms and lofts, when we can give them proper attention.'],
    ] },
    listing: ['Services', 'Kinds of project, with starting fees. [Placeholder prices and photographs]'],
    about: ['The practice', 'A small studio working on houses, alterations and modest public buildings.'],
    story: ['Who does the work', '{{company}} is a small practice. You speak to the architect who is drawing your project.\n\nWe would rather keep a sound wall than replace it, and we say early when an idea costs more than it is worth.\n\n[Placeholder] Principal architect: [name]. Council of Architecture registration: [number].'],
    values: [['Look first', 'We measure and study what is there before drawing.'], ['Plain materials', 'Chosen for how they wear and how they can be repaired.'], ['Say the cost', 'Budget and design are discussed together.']],
    contact: ['Enquire about a project', 'Tell us where the site is, what you have in mind, a rough budget and when you hope to start.'],
    hours: 'Monday to Friday, 10 to 6\nMeetings by appointment',
    gallery: ['Gallery', 'Placeholder photographs. They do not show work by this practice.', []],
    policies: ['We reply to enquiries by message and suggest a time to talk.', 'Either side may end an appointment in writing. Work already done is charged by stage.'],
  },
  pages: [
    {
      slug: 'projects', title: 'Projects', menu: 'Projects', intro: 'Every project by number. These are samples: the details are made up and the photographs are placeholders.',
      blocks: (h) => [projectIndex(h), plates(h, 'Photographs|Placeholders, not the projects named', PROJECTS.map((_, i) => i), ''), h.promo('strip')],
    },
    ...legalPages({ collect: 'Your name, how to reach you, what you tell us about your site and budget and, if you appoint us, project documents and invoices.', cancel: 'Either side may end the appointment in writing. Stages already worked on are charged in proportion.' }),
  ],
  aboutPage: (h, ctx) => [
    h.b('Section', { tone: 'plain', padding: 'small', content: [
      h.b('Heading', { title: ctx.text('about', 'hero', 'title'), size: 'hero', align: 'left' }),
      h.b('Text', { text: ctx.text('about', 'hero', 'description'), format: 'paragraph', size: 'large', align: 'left' }),
    ] }),
    h.feature(ctx.text('about', 'story', 'title'), `${ctx.text('about', 'story', 'description')}\n\n(Placeholder photograph.)`, { image: ctx.media('about', 'hero', 'image')?.url ?? photo('plasterStair'), side: 'right' }),
    h.b('Cards', { title: ctx.text('about', 'values', 'title'), layout: 'grid', tone: 'soft', items: ctx.list('about', 'values', 'items').map((v) => ({ icon: '', title: String(v.title ?? ''), text: String(v.description ?? '') })) }),
    h.reasons('rows', 'plain'),
    h.promo('strip'),
  ],
  home: (h) => [
    h.hero('centered', { to: '/contact/', second: '/projects/' }),
    projectIndex(h, 8),
    h.b('Button', { label: 'All projects', link: '/projects/', variant: 'outline', secondLabel: '', secondLink: '', align: 'left' }),
    plates(h, '', [0], '/projects/'),
    plates(h, '', [1, 2, 4], '/projects/'),
    h.products('list', 6, 'plain'),
    h.prices('split', 'soft', 'Fee stages|[Placeholder] Share of the full design fee, billed stage by stage', [
      ['1. Brief and site study', 'Measured survey, what the rules allow, budget', '10%'],
      ['2. Concept design', 'Plans and a model to decide from', '15%'],
      ['3. Approval drawings', 'Submission and replies to the authority', '20%'],
      ['4. Construction drawings', 'Details, specification and tender', '30%'],
      ['5. Site visits', 'Checking the work until handover', '25%'],
    ]),
    h.steps('grid', 'plain', 'How a project runs|Times depend on the size of the work and on approvals', [['First talk', 'You describe the site, the need and the budget.'], ['Visit', 'We look, measure and say what seems possible.'], ['Design', 'Options first, then one design developed with you.'], ['Approval and tender', 'Drawings go to the authority and then to contractors.'], ['Site and handover', 'Regular visits, a list of defects and a final check.']]),
    h.feature('The practice', 'A small studio. The architect you meet draws the project and visits the site. (Placeholder photograph.)', { image: photo('steelStair'), side: 'right', button: 'About the practice', to: '/about/' }),
    h.visit('soft', 'Studio', 'Visits are by appointment. The photograph is a placeholder.', [['Address', '12 Sample Street, Your City'], ['Open', 'Monday to Friday, 10 to 6'], ['Meetings', 'At the studio or on your site']], { button: 'Enquire about a project', image: photo('balconyWindow') }),
    h.faq('split', 'plain'),
    h.promo('strip'),
  ],
});

export const architect01Definition = architect01.definition;
