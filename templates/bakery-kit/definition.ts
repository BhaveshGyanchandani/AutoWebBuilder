import type { PageDefinition, TemplateDefinition } from '@website-platform/template-contract';

/**
 * The editable content every bakery template shares, so switching between bakery designs keeps the same
 * fields: Home · Service · Product · Gallery · Contact (+ site-wide announcement, footer and policies).
 * Product detail, category, cart, checkout and 404 pages are generated from the catalogue.
 */

const string = 'string' as const;
const array = 'array' as const;
const media = 'media' as const;

/** The words that give each bakery template its own voice. */
export interface BakeryCopy {
  announcement: string;
  footer: string;
  hero: { eyebrow: string; title: string; description: string; buttonText: string; secondaryButtonText: string };
  story: { title: string; description: string };
  featured: { title: string; description: string };
  productHeader: { title: string; description: string };
  gallery: { title: string; description: string };
}

export function bakeryDefinition(
  metadata: Omit<TemplateDefinition['metadata'], 'category' | 'version' | 'features'>,
  copy: BakeryCopy,
): TemplateDefinition {
  const home: PageDefinition = {
    pageType: 'home',
    name: 'Home',
    schema: {
      page: 'home',
      sections: {
        hero: { eyebrow: string, title: string, description: string, buttonText: string, secondaryButtonText: string, image: media },
        highlights: { title: string, items: array },
        categories: { title: string, description: string },
        featured: { title: string, description: string },
        story: { title: string, description: string, image: media },
        testimonials: { title: string, items: array },
        cta: { title: string, description: string, buttonText: string },
      },
    },
    hints: {
      'highlights.items': 'Exactly 3 objects: {"title","description","icon"}; icon is one of bread, cake, cupcake, coffee, leaf, truck, heart, clock.',
      'testimonials.items': 'Exactly 3 objects: {"name","quote"}. Plausible but clearly generic customers of a neighbourhood bakery.',
    },
    defaultContent: {
      hero: copy.hero,
      highlights: {
        title: 'Why people keep coming back',
        items: [
          { title: 'Baked every morning', description: 'Ovens on before sunrise, shelves filled by opening time.', icon: 'clock' },
          { title: 'Honest ingredients', description: 'Real butter, good flour and nothing you cannot pronounce.', icon: 'leaf' },
          { title: 'Made to order', description: 'Celebration cakes designed around your day.', icon: 'cake' },
        ],
      },
      categories: { title: 'What would you like today?', description: 'Pick a shelf and start choosing.' },
      featured: copy.featured,
      story: copy.story,
      testimonials: {
        title: 'Kind words from our regulars',
        items: [
          { name: 'Meera K.', quote: 'The first thing gone at every family breakfast.' },
          { name: 'Rahul D.', quote: 'Our birthday cake looked beautiful and tasted even better.' },
          { name: 'Sana P.', quote: 'Warm, friendly and always fresh. My weekend ritual.' },
        ],
      },
      cta: { title: 'Planning a celebration?', description: 'Tell us the date and the dream. We will take care of the cake.', buttonText: 'See our services' },
    },
  };

  const service: PageDefinition = {
    pageType: 'service',
    name: 'Service',
    schema: {
      page: 'service',
      sections: {
        header: { title: string, description: string },
        services: { title: string, items: array },
        steps: { title: string, items: array },
        faq: { title: string, items: array },
      },
    },
    hints: {
      'services.items': '4 to 6 objects: {"title","description","price","icon"}; price is a short label such as "On request"; never invent exact prices. icon is one of cake, cupcake, bread, coffee, truck, calendar, gift.',
      'steps.items': 'Exactly 3 objects: {"title","description"} for how ordering works.',
      'faq.items': '4 objects: {"question","answer"} about notice period, delivery, allergens and customisation.',
    },
    defaultContent: {
      header: { title: 'Our services', description: 'From one warm loaf to a table for two hundred.' },
      services: {
        title: 'What we can bake for you',
        items: [
          { title: 'Custom cakes', description: 'Birthdays, weddings and everything worth celebrating.', price: 'On request', icon: 'cake' },
          { title: 'Party catering', description: 'Cupcakes, savouries and dessert tables for your guests.', price: 'On request', icon: 'cupcake' },
          { title: 'Daily bread', description: 'Your favourite loaf set aside for you, every day or every week.', price: 'Ask in store', icon: 'bread' },
          { title: 'Café & office orders', description: 'Reliable morning supply for cafés, offices and events.', price: 'Bulk pricing', icon: 'coffee' },
          { title: 'Gift boxes', description: 'Cookies and treats, boxed and tied with a ribbon.', price: 'On request', icon: 'gift' },
          { title: 'Local delivery', description: 'Careful delivery across town, timed around your plans.', price: 'By distance', icon: 'truck' },
        ],
      },
      steps: {
        title: 'How ordering works',
        items: [
          { title: 'Tell us what you need', description: 'Send the date, servings and any flavours you love.' },
          { title: 'We confirm the details', description: 'Design, price and pick-up or delivery time.' },
          { title: 'Enjoy it fresh', description: 'Baked on the day and ready when you are.' },
        ],
      },
      faq: {
        title: 'Good to know',
        items: [
          { question: 'How much notice do you need?', answer: 'Two to three days for most cakes, and a week or more for large or tiered designs.' },
          { question: 'Do you deliver?', answer: 'Yes, locally. Delivery charges depend on distance and are confirmed with your order.' },
          { question: 'What about allergens?', answer: 'Our kitchen handles wheat, dairy, eggs and nuts. Tell us about any allergy before ordering.' },
          { question: 'Can I change the design?', answer: 'Of course. Share a photo or an idea and we will work from there.' },
        ],
      },
    },
  };

  const product: PageDefinition = {
    pageType: 'product',
    name: 'Product',
    schema: { page: 'product', sections: { header: { title: string, description: string } } },
    defaultContent: { header: copy.productHeader },
  };

  const gallery: PageDefinition = {
    pageType: 'gallery',
    name: 'Gallery',
    schema: { page: 'gallery', sections: { header: { title: string, description: string }, photos: { items: array } } },
    hints: { 'photos.items': '6 objects: {"title"} naming bakery moments. Never include image URLs.' },
    defaultContent: {
      header: copy.gallery,
      photos: {
        items: [
          { title: 'Morning loaves' }, { title: 'Butter croissants' }, { title: 'Celebration cake' },
          { title: 'Frosted cupcakes' }, { title: 'Cookie tray' }, { title: 'Sunday doughnuts' },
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
      header: { title: 'Visit or write to us', description: 'Orders, questions or a cake idea: we would love to hear it.' },
      details: { email: '', phone: '', address: '', hours: 'Daily, 7am–9pm' },
    },
  };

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
      announcement: { text: copy.announcement },
      footer: { description: copy.footer, email: '', phone: '', address: '', instagram: '', facebook: '', twitter: '' },
      policies: {
        shipping: 'Order by the evening for next-day pick-up or local delivery. We will confirm your time slot after you order.',
        returns: 'Everything is baked fresh. If something is not right, tell us the same day and we will replace it or refund you.',
      },
      checkout: { notice: 'We will confirm your order and pick-up or delivery time. No payment is taken on this page.' },
    },
  };

  return {
    metadata: {
      ...metadata,
      category: 'ecommerce',
      version: '1.0.0',
      features: ['bakery', 'products', 'gallery', 'services', 'search', 'cart', 'checkout', 'seo'],
    },
    pages: [home, service, product, gallery, contact, global],
  };
}
