import type { TemplateDefinition } from '@website-platform/template-contract';
import { bakery01Definition } from './bakery-01';
import { bakery02Definition } from './bakery-02';
import { bakery03Definition } from './bakery-03';
import { ecommerce01Definition } from './ecommerce-01/definition';
import { LEGACY_TEMPLATE_DEFINITIONS } from './legacy/definitions';

/** Every template available to customers. Seeded into the `templates` / `page_schemas` tables. */
export const TEMPLATE_DEFINITIONS: TemplateDefinition[] = [
  ecommerce01Definition,
  bakery01Definition,
  bakery02Definition,
  bakery03Definition,
  ...LEGACY_TEMPLATE_DEFINITIONS,
];

export function getTemplateDefinition(templateId: string): TemplateDefinition | undefined {
  return TEMPLATE_DEFINITIONS.find((t) => t.metadata.id === templateId);
}
