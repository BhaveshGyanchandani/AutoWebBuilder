import type { TemplateDefinition } from '@website-platform/template-contract';
import { ecommerce01Definition } from './ecommerce-01/definition';
import { LEGACY_TEMPLATE_DEFINITIONS } from './legacy/definitions';

/** Every template available to customers. Seeded into the `templates` / `page_schemas` tables. */
export const TEMPLATE_DEFINITIONS: TemplateDefinition[] = [ecommerce01Definition, ...LEGACY_TEMPLATE_DEFINITIONS];

export function getTemplateDefinition(templateId: string): TemplateDefinition | undefined {
  return TEMPLATE_DEFINITIONS.find((t) => t.metadata.id === templateId);
}
