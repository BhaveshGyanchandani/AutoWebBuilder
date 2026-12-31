/** Starting privacy and terms pages. They are placeholders and say so: nobody's legal advice. */
import type { ExtraPage } from './design';

const NOTE: [string, string] = ['Replace before you publish', '[Placeholder] This text is a starting outline, not legal advice. Check it against the law where you trade, and fill in every part in square brackets.'];

export const legalPages = (business: { collect: string; cancel: string }): ExtraPage[] => [
  {
    slug: 'privacy', title: 'Privacy', legal: true, intro: 'What we collect, why, and how to ask us to delete it.',
    sections: [NOTE,
      ['Who we are', '[Legal business name], [registered address], [email address]. Registration or licence number: [number].'],
      ['What we collect', business.collect],
      ['Why we keep it', 'To answer you, to do the work you asked for and to keep the records the law requires. We do not sell it.'],
      ['How long', 'Enquiries are kept for [number] months. Invoices are kept for as long as tax law requires.'],
      ['Your choices', 'Ask us for a copy of what we hold, to correct it or to delete it, at [email address].'],
    ],
  },
  {
    slug: 'terms', title: 'Terms', legal: true, intro: 'The plain version of what we each agree to.',
    sections: [NOTE,
      ['Prices', 'Prices shown are a guide. The price that counts is the one we confirm to you in writing before work starts.'],
      ['Changes and cancellations', business.cancel],
      ['Payment', 'Payment is due [when]. We accept [methods]. Nothing is charged through this website.'],
      ['If something goes wrong', 'Tell us within [number] days at [email address] so that we can put it right.'],
    ],
  },
];
