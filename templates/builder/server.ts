/** Server side of the page builder: which designs support it, and what the editor needs to draw them. */
import { resolveSystemDesign } from '../System_design_and_optimization';
import { TEMPLATE_MODULES } from '../modules';
import { makeCtx } from '../storefront-kit/context';
import type { SiteData } from '../types';
import type { LayoutDocument } from './blocks';

export interface BuilderSupport {
  css(site: SiteData): string;
  defaultLayout(ctx: ReturnType<typeof makeCtx>): LayoutDocument;
  nav: Array<[string, string, string]>;
}

export function builderFor(site: SiteData): { css: string; defaultLayout: LayoutDocument; nav: Array<[string, string, string]> } | null {
  const module = TEMPLATE_MODULES[site.config.templateId];
  if (!module?.builder) return null;
  const ctx = makeCtx(site, { mode: 'preview', basePath: '', sd: resolveSystemDesign() }, module.definition, { path: '/product/', page: 'product', label: 'Products' });
  return { css: module.builder.css(site), defaultLayout: module.builder.defaultLayout(ctx), nav: module.builder.nav };
}
