import { applySystemDesign, resolveSystemDesign } from './System_design_and_optimization';
import { TEMPLATE_MODULES } from './modules';
import type { BuildContext, BuildOptions, SiteData, SiteFile } from './types';

/**
 * THE single entry point for rendering a site, used by both the dashboard preview and deployments.
 *
 *   template module (design + content)  ->  System_design_and_optimization pipeline  ->  files
 *
 * Because every template goes through here, CDN support, caching headers, security headers/CSP, SEO,
 * minification, lazy images, pagination helpers, rate limiting and resilience are inherited
 * automatically by every current and future template.
 */
export function buildSite(site: SiteData, options: BuildOptions = {}): SiteFile[] {
  const module = TEMPLATE_MODULES[site.config.templateId];
  if (!module) throw new Error(`Unknown template "${site.config.templateId}"`);

  const ctx: BuildContext = {
    mode: options.mode ?? 'production',
    basePath: (options.basePath ?? '').replace(/\/+$/, ''),
    siteUrl: options.siteUrl?.replace(/\/+$/, ''),
    sd: resolveSystemDesign(options.systemDesign),
  };
  return applySystemDesign(module.build(site, ctx), site, ctx);
}

export const hasTemplate = (templateId: string) => templateId in TEMPLATE_MODULES;
