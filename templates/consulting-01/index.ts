import { studioTemplate } from '../studio-kit/design';
import { legalPages } from '../studio-kit/legal';

/**
 * An accountant's firm. A visitor wants to know what is due, what it costs and who does it, so the page
 * opens on the dates and runs down like a ledger: one left edge, ruled columns, figures that line up.
 * No drawings. White page, one dark blue, square corners.
 */
export const consulting01 = studioTemplate({
  id: 'consulting-01',
  name: 'Clear Column',
  description: 'An accounts and tax firm with filing dates, a fee schedule, services, the people who do the work and how the first month goes.',
  version: '1.1.0',
  kind: 'consulting',
  plain: true,
  schemaType: 'AccountingService',
  listing: 'Services',
  enquire: 'Book a call',
  words: { all: 'All services', search: 'Search services', one: 'service', many: 'services', ready: 'Taking new clients', assure: ['Fee agreed in writing', 'A named person for your file', 'Papers kept confidential'] },
  theme: { primary: '#1b2f57', accent: '#1b2f57', bg: '#ffffff', surface: '#ffffff', alt: '#f1f2f4', ink: '#14171c', muted: '#4a505a', line: '#c8ccd3', dark: '#14213d', radius: '0px' },
  accentInk: '#1b2f57',
  head: 'archivo',
  body: 'archivo',
  header: 'bar',
  footer: 'columns',
  card: 'line',
  view: 'list',
  contact: 'split',
  about: 'half',
  css: `.sec-head,.story-copy,.show-item,.benefit,.b-steps li,.b-plans article{animation:none}
h1,h2,h3{font-weight:650;letter-spacing:-.015em}:root{--fs-hero:clamp(2.1rem,3.6vw,3.1rem);--fs-h2:clamp(1.45rem,2.2vw,1.85rem);--fs-page:clamp(2rem,3.4vw,2.8rem)}.b-rows,.price{font-variant-numeric:tabular-nums}
.btn{border-radius:0}
.sec{padding-block:clamp(40px,5vw,64px)}.sec-head,.sec-head.center{text-align:left;margin:0 0 16px}.sec-head .lead{margin-inline:0}.sec-head h2{max-width:none}
.hy{padding-bottom:0}.hy-brief .hy-in{grid-template-columns:1fr}.hy h1{max-width:22ch}.hy .lead{max-width:60ch}
.pl-rows .b-rows,.b-faq{max-width:none;margin:0}.pl-rows .b-rows{border-top:2px solid var(--ink)}.pl-rows .b-rows li{align-items:baseline;padding:13px 0}.pl-rows .b-rows li>span:first-child{flex:1;min-width:0}.pl-rows .b-rows li>span:last-child{flex:0 0 auto;max-width:42%}
@media(min-width:760px){.pl-rows .b-rows li>span:first-child{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,6fr);gap:24px;align-items:baseline}.pl-rows .b-rows li>span:last-child{flex-basis:11em}}
.pv-list .grid{grid-template-columns:1fr}
.b-team{display:block;max-width:none}.b-team figure{text-align:left;border-top:1px solid var(--line);padding:14px 0}.b-team .b-initial{display:none}@media(min-width:760px){.b-team figcaption{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,6fr);gap:24px}}
.cl-rows .benefit{text-align:left}
.b-visit .visit-in{grid-template-columns:1fr;max-width:var(--wrap)}.b-visit .visit-art{display:none}
.card-title{font-weight:650}`,
  copy: {
    announcement: 'Office visits are by appointment',
    footer: 'Bookkeeping, tax returns and company filings.',
    hero: { title: 'Accounts, tax and company filings', text: 'For salaried people, shops and small companies. The dates and fees are set out below.', button: 'Book a call', second: 'See fees' },
    categories: ['Services', ''],
    featured: ['Services', 'The starting fee for each. The final fee is confirmed in writing before work begins.'],
    reasons: { title: 'What we need from you each month', items: [
      ['Bank statements', 'For every account the business uses, including cards.', ''],
      ['Sales and purchase bills', 'Photographs are enough if the figures and tax numbers can be read.', ''],
      ['Salary details', 'Who joined, who left and any change in pay.', ''],
      ['Notices', 'Anything received from a tax department, on the day it arrives.', ''],
    ] },
    promo: ['Received a notice?', 'Send us a copy and the date it arrived.', 'Book a call'],
    reviews: { title: 'From clients', items: [] },
    faq: { title: 'Questions', items: [
      ['I have not filed for some years. Can you help?', 'Yes. We check which years can still be filed, what each will cost in fees and penalties, and start with the oldest of those.'],
      ['Can you take over from another accountant?', 'Yes. We ask them for the handover and check the last filed year before we start.'],
      ['Do government fees and tax come out of your fee?', 'No. Tax, late fees and government charges are paid separately and shown to you before payment.'],
      ['Can we work without visiting the office?', 'Yes. Papers can be sent online and calls arranged at a time that suits you.'],
      ['Who sees my papers?', 'The person working on your file and the person who checks it.'],
    ] },
    listing: ['Services', 'Starting fees. The final fee depends on the volume of work and is confirmed in writing.'],
    about: ['About the firm', 'Who does the work and how it is checked.'],
    story: ['How we work', '{{company}} keeps books and files returns for individuals, shops and small companies.\n\nEach client has a named person who does the work. A second person checks every return before it is filed, and you approve it first.\n\n[Placeholder] Firm registration number: [number]. Year established: [year].'],
    values: [['Approval before filing', 'Nothing is filed until you have seen it and agreed.'], ['Fees in writing', 'Any extra work is quoted before it is started.'], ['Your papers are yours', 'If you leave, we hand over your records and filing history.']],
    contact: ['Book a call', 'Tell us what kind of business you have, what you need filed and any date you are working to. Please do not send PAN, Aadhaar or bank details here.'],
    hours: 'Mon to Fri, 10 to 6\nSaturday, 10 to 1',
    policies: ['We reply within one working day with a time to speak.', 'Either side may end the engagement with [number] days’ written notice.'],
  },
  pages: [
    {
      slug: 'fees', title: 'Fees', menu: 'Fees', intro: '[Placeholder fees] Replace these with your own before publishing. Taxes and government charges are extra.',
      blocks: (h) => [
        h.prices('rows', 'plain', 'Individuals', [['Income tax return, salary', 'One employer, no capital gains', '₹2,500'], ['Income tax return with capital gains', 'Shares, funds or property', 'from ₹5,000'], ['Reply to a tax notice', 'Quoted after reading it', 'from ₹3,000']]),
        h.prices('rows', 'plain', 'Businesses', [['Monthly accounts and GST', 'Books and monthly returns', '₹6,000 a month'], ['Payroll', 'Small teams', '₹4,000 a month'], ['Hiring and HR setup', 'Letters, records and registrations', '₹15,000'], ['Growth plan review', 'One report and a meeting', '₹25,000'], ['Part-time CFO', 'Reporting, budgets and cash flow', '₹45,000 a month']]),
        h.prices('rows', 'plain', 'Companies', [['Company registration', 'Government fees extra', '₹9,500'], ['Yearly compliance', 'Registrar filings and records', '₹18,000 a year']]),
      ],
    },
    {
      slug: 'deadlines', title: 'Filing dates', menu: 'Dates', intro: '[Placeholder dates] Usual due dates in India. They are often extended or changed, and some depend on your turnover or filing scheme. Check each one against the current official notification before publishing.',
      blocks: (h) => [
        h.prices('rows', 'plain', 'Every month', [['Tax deducted at source', 'Deposit for the previous month', '7th'], ['GSTR-1', 'Outward supplies, monthly filers', '11th'], ['Provident fund and ESI', 'Employer payments', '15th'], ['GSTR-3B', 'Summary return and payment, monthly filers', '20th']]),
        h.prices('rows', 'plain', 'Every quarter', [['TDS return, April to June', 'Statement of tax deducted', '31 July'], ['TDS return, July to September', 'Statement of tax deducted', '31 October'], ['TDS return, October to December', 'Statement of tax deducted', '31 January'], ['TDS return, January to March', 'Statement of tax deducted', '31 May']]),
        h.prices('rows', 'plain', 'Every year', [['Advance tax, first instalment', '15 per cent of the year’s tax', '15 June'], ['Income tax return', 'Salaried people, no business income', '31 July'], ['Income tax return', 'Business or profession, no audit', '31 August'], ['Advance tax, second instalment', '45 per cent in total', '15 September'], ['Tax audit report', 'Businesses that need an audit', '30 September'], ['Income tax return', 'Audit cases', '31 October'], ['Advance tax, third instalment', '75 per cent in total', '15 December'], ['Advance tax, final instalment', '100 per cent in total', '15 March']]),
      ],
    },
    ...legalPages({ collect: 'Your name, how to reach you and what you write when you ask for a call. Tax and financial papers are collected separately, not through this website.', cancel: 'Either side may end the engagement with [number] days’ written notice. Work already done is charged.' }),
  ],
  aboutPage: (h, ctx) => [
    h.b('Section', { tone: 'plain', padding: 'small', content: [
      h.b('Heading', { title: ctx.text('about', 'hero', 'title'), size: 'hero', align: 'left' }),
      h.b('Text', { text: ctx.text('about', 'story', 'description'), format: 'paragraph', size: 'large', align: 'left' }),
    ] }),
    h.team('rows', 'plain', 'Who does the work|[Placeholder] Add names, qualifications and membership numbers', [['[Partner’s name]', 'Chartered accountant · Membership no. [number]'], ['[Accountant’s name]', 'Bookkeeping and GST'], ['[Company secretary’s name]', 'Company filings · Membership no. [number]']]),
    h.b('Cards', { title: ctx.text('about', 'values', 'title'), layout: 'rows', tone: 'plain', items: ctx.list('about', 'values', 'items').map((v) => ({ icon: '', title: String(v.title ?? ''), text: String(v.description ?? '') })) }),
  ],
  home: (h) => [
    h.hero('brief', { to: '/contact/', second: '/fees/' }),
    h.prices('rows', 'plain', 'Upcoming deadlines|[Placeholder dates] Check each against the current notification', [['Tax deducted at source', 'Deposit for the previous month', '7th, monthly'], ['GSTR-1', 'Sales return, monthly filers', '11th, monthly'], ['GSTR-3B', 'Summary return and payment', '20th, monthly'], ['TDS return', 'October to December quarter', '31 January'], ['Advance tax', 'Final instalment', '15 March'], ['Income tax return', 'Salaried people', '31 July']]),
    h.prices('rows', 'plain', 'Fees|[Placeholder fees] Starting figures, taxes and government charges extra', [['Income tax return', 'Salary, one employer', '₹2,500'], ['Monthly accounts and GST', 'Books and monthly returns', '₹6,000 a month'], ['Payroll', 'Small teams', '₹4,000 a month'], ['Company registration', 'Government fees extra', '₹9,500'], ['Yearly compliance', 'Registrar filings and records', '₹18,000 a year']]),
    h.products('list', 4, 'plain', 'Often asked for'),
    h.team('rows', 'plain', 'Who does the work|[Placeholder] Add names and membership numbers', [['[Partner’s name]', 'Chartered accountant · Membership no. [number]'], ['[Accountant’s name]', 'Bookkeeping and GST'], ['[Company secretary’s name]', 'Company filings · Membership no. [number]']]),
    h.steps('grid', 'plain', 'How the first month goes', [['A first call', 'What you need filed, what is overdue and what the fee will be.'], ['Engagement letter', 'The work and the fee in writing. You sign before we begin.'], ['Papers', 'We send a list. You share statements, bills and past returns.'], ['First report', 'Books brought up to date, with anything missing or late listed.']]),
    h.reasons('rows', 'plain'),
    h.faq('centre', 'plain'),
    h.visit('plain', 'Office', 'Call or write first so that the right person is in.', [['Address', '12 Sample Street, Your City'], ['Weekdays', '10 to 6'], ['Saturday', '10 to 1']], { button: 'Book a call' }),
  ],
});
