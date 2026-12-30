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
import { salon01 } from './salon-01';
import { jewel01 } from './jewel-01';
import { books01 } from './books-01';
import { decor01 } from './decor-01';
import { sweets01 } from './sweets-01';
import { studio01 } from './studio-01';
import { STUDIO_DESIGNS } from './designs';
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
  'salon-01': salon01,
  'jewel-01': jewel01,
  'books-01': books01,
  'decor-01': decor01,
  'sweets-01': sweets01,
  'studio-01': studio01,
  ...Object.fromEntries(STUDIO_DESIGNS.map((d) => [d.definition.metadata.id, d])),
  ...Object.fromEntries(LEGACY_TEMPLATE_DEFINITIONS.map((d) => [d.metadata.id, legacyModule(d)])),
};
