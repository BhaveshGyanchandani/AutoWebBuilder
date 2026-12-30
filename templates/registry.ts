import type { TemplateDefinition } from '@website-platform/template-contract';
import { bakery01Definition } from './bakery-01';
import { bakery02Definition } from './bakery-02';
import { bakery03Definition } from './bakery-03';
import { instrument01Definition } from './instrument-01';
import { instrument02Definition } from './instrument-02';
import { ecommerce01Definition } from './ecommerce-01/definition';
import { ecommerce02Definition } from './ecommerce-02';
import { ecommerce03Definition } from './ecommerce-03';
import { cafe01Definition } from './cafe-01';
import { fashion01Definition } from './fashion-01';
import { flowers01Definition } from './flowers-01';
import { grocery01Definition } from './grocery-01';
import { custom01Definition } from './custom-01';
import { salon01Definition } from './salon-01';
import { jewel01Definition } from './jewel-01';
import { books01Definition } from './books-01';
import { decor01Definition } from './decor-01';
import { sweets01Definition } from './sweets-01';
import { studio01Definition } from './studio-01';
import { STUDIO_DESIGNS } from './designs';
import { LEGACY_TEMPLATE_DEFINITIONS } from './legacy/definitions';

/** Every template available to customers. Seeded into the `templates` / `page_schemas` tables. */
export const TEMPLATE_DEFINITIONS: TemplateDefinition[] = [
  ecommerce01Definition,
  ecommerce02Definition,
  ecommerce03Definition,
  bakery01Definition,
  bakery02Definition,
  bakery03Definition,
  instrument01Definition,
  instrument02Definition,
  cafe01Definition,
  fashion01Definition,
  flowers01Definition,
  grocery01Definition,
  custom01Definition,
  salon01Definition,
  jewel01Definition,
  books01Definition,
  decor01Definition,
  sweets01Definition,
  studio01Definition,
  ...STUDIO_DESIGNS.map((d) => d.definition),
  ...LEGACY_TEMPLATE_DEFINITIONS,
];

export function getTemplateDefinition(templateId: string): TemplateDefinition | undefined {
  return TEMPLATE_DEFINITIONS.find((t) => t.metadata.id === templateId);
}
