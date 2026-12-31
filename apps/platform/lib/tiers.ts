/** Which designs are the Luxury ones: restrained, picture-led, made for premium trades. Every other design is Normal. */
const LUXURY = new Set([
  'bakery-03', 'tasting-01', 'restaurant-02', 'fashion-01', 'salon-01', 'jewel-01', 'atelier-01', 'architect-01',
  'ethnic-01', 'beauty-01', 'furniture-01', 'interior-01', 'photography-01', 'hotel-01',
]);

export const TIERS = ['Normal', 'Luxury'] as const;
export type Tier = (typeof TIERS)[number];
export const tierOf = (id: string): Tier => (LUXURY.has(id) ? 'Luxury' : 'Normal');
