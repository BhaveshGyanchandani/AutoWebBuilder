/** Server side of the page builder: which designs support it, and what the editor needs to draw them. */
import { resolveSystemDesign } from '../System_design_and_optimization';
import { TEMPLATE_MODULES } from '../modules';
import { makeCtx, type CtxOptions, type Listing } from '../storefront-kit/context';
import type { ShopKind } from '../storefront-kit/scenes';
import type { SiteData } from '../types';
import type { LayoutDocument } from './blocks';

export interface BuilderSupport {
  css(site: SiteData): string;
  defaultLayout(ctx: ReturnType<typeof makeCtx>): LayoutDocument;
  nav: Array<[string, string, string]>;
  /** Where this design lists products, and which drawings suit it. */
  listing: Listing;
  kind: ShopKind;
  /** What makeCtx needs to say things the way this design does. */
  options: CtxOptions;
}

export function builderFor(site: SiteData): (Omit<BuilderSupport, 'css' | 'defaultLayout'> & { css: string; defaultLayout: LayoutDocument }) | null {
  const module = TEMPLATE_MODULES[site.config.templateId];
  if (!module?.builder) return null;
  const { nav, listing, kind, options } = module.builder;
  const ctx = makeCtx(site, { mode: 'preview', basePath: '', sd: resolveSystemDesign() }, module.definition, listing, options);
  return { css: module.builder.css(site), defaultLayout: module.builder.defaultLayout(ctx), nav, listing, kind, options };
}
