/**
 * The platform tree: parent site -> branch (a kind of shop) -> leaf (a website template).
 * To add a branch or leaf, edit this list; the sign-up flow reads it.
 */
export const VERTICALS = [
  { id: 'bakery', label: 'Bakery', description: 'Breads, cakes, pastries and custom orders.', templates: ['bakery-01', 'bakery-02', 'bakery-03'] },
  { id: 'instruments', label: 'Music instruments', description: 'Instruments, accessories and studio gear.', templates: ['instrument-01', 'instrument-02'] },
  { id: 'general', label: 'Other shop', description: 'A store for anything else you sell.', templates: ['ecommerce-01', 'ecommerce-02', 'ecommerce-03'] },
] as const;

export type VerticalId = (typeof VERTICALS)[number]['id'];
