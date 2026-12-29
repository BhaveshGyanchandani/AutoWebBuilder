import { bakery01 } from './bakery-01';
import { bakery02 } from './bakery-02';
import { bakery03 } from './bakery-03';
import { ecommerce01 } from './ecommerce-01';
import { legacyModule } from './legacy/module';
import { LEGACY_TEMPLATE_DEFINITIONS } from './legacy/definitions';
import type { TemplateModule } from './types';

/**
 * templateId -> module. To add a template: create its folder, export a `TemplateModule`, register it
 * here and in registry.ts. Nothing else: System_design_and_optimization is applied by `buildSite`.
 */
export const TEMPLATE_MODULES: Record<string, TemplateModule> = {
  'ecommerce-01': ecommerce01,
  'bakery-01': bakery01,
  'bakery-02': bakery02,
  'bakery-03': bakery03,
  ...Object.fromEntries(LEGACY_TEMPLATE_DEFINITIONS.map((d) => [d.metadata.id, legacyModule(d)])),
};
