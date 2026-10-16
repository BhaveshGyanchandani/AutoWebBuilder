import type { TemplateModule } from '../types';
import { buildEcommerce01 } from './build';
import { ecommerce01Definition } from './definition';

export { ecommerce01Definition };

/** ecommerce-01 "Atelier": complete multi-page storefront. See README.md in this folder. */
export const ecommerce01: TemplateModule = {
  definition: ecommerce01Definition,
  build: buildEcommerce01,
};
