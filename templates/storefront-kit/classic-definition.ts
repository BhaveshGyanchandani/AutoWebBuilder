import type { PageDefinition, TemplateDefinition } from '@website-platform/template-contract';

/**
 * The content fields of the "classic" store design (home · shop · about · contact · site-wide), shared by
 * every template that uses it. Each passes its own name and, optionally, different default wording.
 * `{{company}}` is replaced with the company name at build time.
 */

const media = 'media' as const;
const string = 'string' as const;
const array = 'array' as const;

const global: PageDefinition = {
  pageType: 'global',
  name: 'Site-wide',
  schema: {
    page: 'global',
    sections: {
      announcement: { text: string },
      footer: { description: string, email: string, phone: string, address: string, instagram: string, facebook: string, twitter: string },
      policies: { shipping: string, returns: string },
      checkout: { notice: string },
    },
  },
  defaultContent: {
    announcement: { text: 'Free delivery on orders over $75 · Easy 30-day returns' },
    footer: {
      description: 'Thoughtfully made things for everyday life, shipped with care.',
      email: '',
      phone: '',
      address: '',
      instagram: '',
      facebook: '',
      twitter: '',
    },
    policies: {
      shipping: 'Orders are packed within 1–2 business days. Delivery usually takes 3–7 business days depending on your location. You will receive tracking details as soon as your order ships.',
      returns: 'Not completely happy? Return unused items in their original packaging within 30 days and we will make it right with a refund or exchange.',
    },
    checkout: {
      notice: 'We will confirm your order and share payment instructions after you place it. No payment is taken on this page.',
    },
  },
};

const home: PageDefinition = {
  pageType: 'home',
  name: 'Home',
  schema: {
    page: 'home',
    sections: {
      hero: { eyebrow: string, title: string, description: string, buttonText: string, secondaryButtonText: string, image: media },
      categories: { title: string, description: string },
      featuredProducts: { title: string, description: string },
      benefits: { title: string, items: array },
      promo: { title: string, description: string, buttonText: string },
      testimonials: { title: string, items: array },
      faq: { title: string, items: array },
    },
  },
  hints: {
    'benefits.items': 'Exactly 4 objects: {"title","description","icon"}; icon is one of truck, shield, refresh, heart, star, gift. Descriptions under 90 characters.',
    'testimonials.items': 'Exactly 3 objects: {"name","role","quote"}. Plausible but clearly generic; never invent famous people or specific statistics.',
    'faq.items': 'Exactly 5 objects: {"question","answer"} covering shipping, returns, payment, sizing/care and contact.',
    'hero.eyebrow': 'A very short label, 2-4 words.',
    'hero.title': 'A confident headline, at most 9 words.',
  },
  defaultContent: {
    hero: {
      eyebrow: 'New season · {{company}}',
      title: 'Everyday pieces, made to last.',
      description: 'Discover a carefully chosen collection of products designed to look good, feel good and stay with you for years.',
      buttonText: 'Shop the collection',
      secondaryButtonText: 'Our story',
    },
    categories: { title: 'Shop by category', description: 'Find exactly what you are looking for.' },
    featuredProducts: { title: 'Featured products', description: 'Our most-loved pieces, picked just for you.' },
    benefits: {
      title: 'Why shop with us',
      items: [
        { title: 'Fast, tracked delivery', description: 'Packed quickly and shipped with full tracking.', icon: 'truck' },
        { title: 'Secure ordering', description: 'Your details are protected end to end.', icon: 'shield' },
        { title: '30-day returns', description: 'Change your mind? Send it back, no fuss.', icon: 'refresh' },
        { title: 'Made with care', description: 'Every item is checked before it leaves us.', icon: 'heart' },
      ],
    },
    promo: {
      title: 'Free delivery on orders over $75',
      description: 'Treat yourself or someone special. Your order ships free when you spend $75 or more.',
      buttonText: 'Start shopping',
    },
    testimonials: {
      title: 'Loved by our customers',
      items: [
        { name: 'Amelia R.', role: 'Verified buyer', quote: 'Beautiful quality and it arrived faster than expected. Exactly as pictured.' },
        { name: 'Daniel K.', role: 'Verified buyer', quote: 'Great service from start to finish. I have already recommended it to friends.' },
        { name: 'Priya S.', role: 'Verified buyer', quote: 'Packaging was lovely and the product feels premium. Will definitely order again.' },
      ],
    },
    faq: {
      title: 'Questions, answered',
      items: [
        { question: 'How long does delivery take?', answer: 'Most orders arrive within 3–7 business days. You will get tracking details as soon as your parcel ships.' },
        { question: 'What is your returns policy?', answer: 'Return unused items within 30 days of delivery for a refund or exchange.' },
        { question: 'How do I pay?', answer: 'After you place your order we will confirm it and share the available payment options.' },
        { question: 'How do I look after my purchase?', answer: 'Care instructions are listed on each product page. If you are unsure, just ask us.' },
        { question: 'How can I contact you?', answer: 'Use the contact page and we will get back to you within one business day.' },
      ],
    },
  },
};

const shop: PageDefinition = {
  pageType: 'shop',
  name: 'Shop',
  schema: { page: 'shop', sections: { header: { title: string, description: string } } },
  defaultContent: { header: { title: 'Shop all products', description: 'Browse the full collection. Filter, sort and find your favourites.' } },
};

const about: PageDefinition = {
  pageType: 'about',
  name: 'About',
  schema: {
    page: 'about',
    sections: {
      hero: { title: string, description: string, image: media },
      story: { title: string, description: string },
      values: { title: string, items: array },
    },
  },
  hints: { 'values.items': 'Exactly 3 objects: {"title","description"} describing what the business stands for.' },
  defaultContent: {
    hero: { title: 'About {{company}}', description: 'We make it easy to find things you will love and keep using.' },
    story: {
      title: 'Our story',
      description: 'We started {{company}} with a simple idea: good products should be easy to find, fairly priced and made to last. Today we are a small team that cares about every order we send out.',
    },
    values: {
      title: 'What we stand for',
      items: [
        { title: 'Quality first', description: 'We would rather offer fewer products that are genuinely great.' },
        { title: 'Honest pricing', description: 'No gimmicks. The price you see is the price you pay.' },
        { title: 'People over everything', description: 'Real humans answer your questions and fix problems fast.' },
      ],
    },
  },
};

const contact: PageDefinition = {
  pageType: 'contact',
  name: 'Contact',
  schema: {
    page: 'contact',
    sections: { header: { title: string, description: string }, details: { email: string, phone: string, address: string, hours: string } },
  },
  defaultContent: {
    header: { title: 'Get in touch', description: 'Questions about an order or a product? We would love to help.' },
    details: { email: '', phone: '', address: '', hours: 'Mon–Fri, 9am–5pm' },
  },
};

/** Default wording to replace, as page -> section -> fields. */
export type ClassicCopy = Record<string, Record<string, Record<string, unknown>>>;

export function classicDefinition(metadata: TemplateDefinition['metadata'], copy: ClassicCopy = {}): TemplateDefinition {
  const pages = [home, shop, about, contact, global].map((p): PageDefinition => {
    const own = copy[p.pageType];
    if (!own) return p;
    const defaultContent = Object.fromEntries(Object.entries(p.defaultContent).map(([section, fields]) => [section, { ...fields, ...own[section] }]));
    return { ...p, defaultContent: defaultContent as PageDefinition['defaultContent'] };
  });
  return { metadata, pages };
}
