import type { PageDefinition, TemplateDefinition } from '@website-platform/template-contract';


const hero = { title: 'string', description: 'string', buttonText: 'string', image: 'media' } as const;
const listSection = { title: 'string', items: 'array' } as const;
const contact = { title: 'string', description: 'string', buttonText: 'string' } as const;

const ecommerceHome: PageDefinition = {
  pageType: 'home',
  name: 'Home',
  schema: {
    page: 'home',
    sections: {
      hero: { ...hero },
      features: { ...listSection },
      featuredProducts: { title: 'string', description: 'string' },
      testimonials: { ...listSection },
    },
  },
  defaultContent: {
    hero: {
      title: 'Quality products, delivered to your door',
      description: 'Browse our collection and find something you will love.',
      buttonText: 'Shop now',
    },
    features: {
      title: 'Why shop with us',
      items: [
        { title: 'Fast delivery', description: 'Quick and reliable shipping.' },
        { title: 'Easy returns', description: 'Changed your mind? No problem.' },
        { title: 'Secure checkout', description: 'Your payment details stay protected.' },
      ],
    },
    featuredProducts: { title: 'Featured products', description: 'Our most popular picks.' },
    testimonials: { title: 'What customers say', items: [] },
  },
};

const businessHome: PageDefinition = {
  pageType: 'home',
  name: 'Home',
  schema: {
    page: 'home',
    sections: {
      hero: { ...hero },
      about: { title: 'string', description: 'string', image: 'media' },
      services: { ...listSection },
      contact: { ...contact },
    },
  },
  defaultContent: {
    hero: {
      title: 'Professional services you can rely on',
      description: 'We help businesses and individuals get results.',
      buttonText: 'Get in touch',
    },
    about: { title: 'About us', description: 'Learn more about who we are and what we do.' },
    services: {
      title: 'Our services',
      items: [
        { title: 'Consulting', description: 'Expert advice tailored to you.' },
        { title: 'Delivery', description: 'Reliable, on-time execution.' },
        { title: 'Support', description: 'Help whenever you need it.' },
      ],
    },
    contact: { title: 'Contact us', description: 'We would love to hear from you.', buttonText: 'Send message' },
  },
};

const restaurantHome: PageDefinition = {
  pageType: 'home',
  name: 'Home',
  schema: {
    page: 'home',
    sections: {
      hero: { ...hero },
      about: { title: 'string', description: 'string', image: 'media' },
      menuHighlights: { ...listSection },
      hours: { ...listSection },
      contact: { ...contact },
    },
  },
  defaultContent: {
    hero: {
      title: 'Fresh food, made with care',
      description: 'Join us for a meal you will remember.',
      buttonText: 'Reserve a table',
    },
    about: { title: 'Our story', description: 'A family-run kitchen serving food we are proud of.' },
    menuHighlights: { title: 'From the menu', items: [] },
    hours: { title: 'Opening hours', items: [] },
    contact: { title: 'Find us', description: 'Come visit or call to book.', buttonText: 'Call now' },
  },
};

const portfolioHome: PageDefinition = {
  pageType: 'home',
  name: 'Home',
  schema: {
    page: 'home',
    sections: {
      hero: { ...hero },
      about: { title: 'string', description: 'string', image: 'media' },
      projects: { ...listSection },
      contact: { ...contact },
    },
  },
  defaultContent: {
    hero: {
      title: 'Designer and maker of things',
      description: 'A selection of recent work.',
      buttonText: 'View projects',
    },
    about: { title: 'About me', description: 'A short introduction to my background and approach.' },
    projects: { title: 'Selected work', items: [] },
    contact: { title: 'Let us work together', description: 'Available for new projects.', buttonText: 'Email me' },
  },
};

const ecommerceFeatures = ['products', 'categories', 'cart', 'search'];

/** Simple single-page templates. They run through the same system-design pipeline as every other template. */
export const LEGACY_TEMPLATE_DEFINITIONS: TemplateDefinition[] = [
  {
    metadata: { id: 'ecommerce-02', name: 'Everyday Market', category: 'ecommerce', version: '1.0.0', description: 'Bright, dense catalogue layout for larger inventories.', features: ecommerceFeatures },
    pages: [ecommerceHome],
  },
  {
    metadata: { id: 'ecommerce-03', name: 'Minimal Shop', category: 'ecommerce', version: '1.0.0', description: 'Clean, minimal store for small curated collections.', features: ecommerceFeatures },
    pages: [ecommerceHome],
  },
  {
    metadata: { id: 'business-01', name: 'Corporate Clean', category: 'business', version: '1.0.0', description: 'Credible, professional site for service businesses and agencies.', features: ['services', 'contact'] },
    pages: [businessHome],
  },
  {
    metadata: { id: 'restaurant-01', name: 'Table & Fork', category: 'restaurant', version: '1.0.0', description: 'Appetising site with menu highlights and opening hours.', features: ['menu', 'hours', 'contact'] },
    pages: [restaurantHome],
  },
  {
    metadata: { id: 'portfolio-01', name: 'Folio', category: 'portfolio', version: '1.0.0', description: 'Showcase for freelancers and creatives.', features: ['projects', 'contact'] },
    pages: [portfolioHome],
  },
];

