/**
 * The platform tree: parent site -> branch (a kind of shop) -> leaf (a website template).
 * To add a branch or leaf, edit this list; the sign-up flow reads it.
 */
export const VERTICALS = [
  { id: 'bakery', label: 'Bakery', description: 'Breads, cakes, pastries and custom orders.', templates: ['bakery-01', 'bakery-02', 'bakery-03'] },
  { id: 'instruments', label: 'Music instruments', description: 'Instruments, accessories and studio gear.', templates: ['instrument-01', 'instrument-02'] },
  { id: 'cafe', label: 'Café', description: 'Coffee, food and things to take home.', templates: ['cafe-01'] },
  { id: 'fashion', label: 'Clothing', description: 'Boutiques, apparel and accessories.', templates: ['fashion-01'] },
  { id: 'flowers', label: 'Florist', description: 'Bouquets, plants and gifts.', templates: ['flowers-01'] },
  { id: 'grocery', label: 'Grocery', description: 'Daily needs and local delivery.', templates: ['grocery-01'] },
  { id: 'salon', label: 'Salon and spa', description: 'Haircuts, care and calm.', templates: ['salon-01'] },
  { id: 'jewellery', label: 'Jewellery', description: 'Rings, chains and pieces made to keep.', templates: ['jewel-01'] },
  { id: 'books', label: 'Bookshop', description: 'Books, stationery and quiet corners.', templates: ['books-01'] },
  { id: 'decor', label: 'Home and decor', description: 'Things that make a room feel lived in.', templates: ['decor-01'] },
  { id: 'sweets', label: 'Sweet shop', description: 'Sweets and snacks for every celebration.', templates: ['sweets-01'] },
  { id: 'portfolio', label: 'Services and studios', description: 'For makers, studios and service businesses.', templates: ['studio-01'] },
  { id: 'custom', label: 'Build your own', description: 'Start from an empty page and design it yourself.', templates: ['custom-01'] },
  { id: 'general', label: 'Other shop', description: 'A store for anything else you sell.', templates: ['ecommerce-01', 'ecommerce-02', 'ecommerce-03'] },
] as const;

export type VerticalId = (typeof VERTICALS)[number]['id'];
