import type { TemplateDefinition } from '@website-platform/template-contract';
import type { BuildContext, SiteData, TemplateFile, TemplateModule } from '../types';
import { renderPageToHtml } from './render';

/**
 * Adapter that lets the older single-page templates (ecommerce-02/03, business-01, restaurant-01,
 * portfolio-01) flow through the same system-design pipeline as every other template.
 */
export function legacyModule(definition: TemplateDefinition): TemplateModule {
  return {
    definition,
    build(site: SiteData, ctx: BuildContext): TemplateFile[] {
      const files: TemplateFile[] = [];
      for (const page of definition.pages) {
        const content = site.config.content[page.pageType];
        if (!content) continue;
        const hero = (content.hero ?? {}) as { title?: unknown; description?: unknown };
        files.push({
          path: page.pageType === 'home' ? 'index.html' : `${page.pageType}/index.html`,
          kind: 'page',
          content: renderPageToHtml(site, { pageSlug: page.pageType, preview: ctx.mode === 'preview' }),
          meta: {
            title: site.config.companyName,
            description: typeof hero.description === 'string' ? hero.description : undefined,
            priority: page.pageType === 'home' ? 1 : 0.6,
          },
        });
      }
      return files;
    },
  };
}
