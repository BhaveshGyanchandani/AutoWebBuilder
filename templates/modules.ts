import { bakery01 } from './bakery-01';
import { bakery02 } from './bakery-02';
import { bakery03 } from './bakery-03';
import { instrument01 } from './instrument-01';
import { instrument02 } from './instrument-02';
import { ecommerce01 } from './ecommerce-01';
import { ecommerce02 } from './ecommerce-02';
import { ecommerce03 } from './ecommerce-03';
import { cafe01 } from './cafe-01';
import { fashion01 } from './fashion-01';
import { flowers01 } from './flowers-01';
import { grocery01 } from './grocery-01';
import { custom01 } from './custom-01';
import { legacyModule } from './legacy/module';
import { LEGACY_TEMPLATE_DEFINITIONS } from './legacy/definitions';
import type { TemplateModule } from './types';

/**
 * templateId -> module. To add a template: create its folder, export a `TemplateModule`, register it
 * here and in registry.ts. Nothing else: System_design_and_optimization is applied by `buildSite`.
 */
export const TEMPLATE_MODULES: Record<string, TemplateModule> = {
  'ecommerce-01': ecommerce01,
  'ecommerce-02': ecommerce02,
  'ecommerce-03': ecommerce03,
  'bakery-01': bakery01,
  'bakery-02': bakery02,
  'bakery-03': bakery03,
  'instrument-01': instrument01,
  'instrument-02': instrument02,
  'cafe-01': cafe01,
  'fashion-01': fashion01,
  'flowers-01': flowers01,
  'grocery-01': grocery01,
  'custom-01': custom01,
  ...Object.fromEntries(LEGACY_TEMPLATE_DEFINITIONS.map((d) => [d.metadata.id, legacyModule(d)])),
};
