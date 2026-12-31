/** Which designs are the Luxury ones: restrained, picture-led, made for premium trades. Every other design is Normal. */
const LUXURY = new Set([
  'bakery-03', 'tasting-01', 'restaurant-02', 'fashion-01', 'salon-01', 'jewel-01', 'atelier-01', 'architect-01',
  'ethnic-01', 'beauty-01', 'furniture-01', 'interior-01', 'photography-01', 'hotel-01',
  // second editions
  'cafe-02', 'grocery-02', 'sweets-02', 'kitchen-02', 'organic-02', 'icecream-02', 'spices-02', 'footwear-02', 'barber-02', 'optical-02', 'decor-02', 'nursery-02', 'crafts-02', 'hardware-02', 'repair-02', 'removals-02', 'gym-02', 'yoga-02', 'clinic-02', 'pharmacy-02', 'sports-02', 'instrument-03', 'flowers-02', 'books-02', 'ecommerce-04', 'electronics-02', 'toys-02', 'pets-02', 'stationery-02', 'auto-02', 'studio-02', 'education-02', 'driving-02', 'events-02', 'consulting-02', 'realestate-02', 'travel-02',
]);

export const TIERS = ['Normal', 'Luxury'] as const;
export type Tier = (typeof TIERS)[number];
export const tierOf = (id: string): Tier => (LUXURY.has(id) ? 'Luxury' : 'Normal');
