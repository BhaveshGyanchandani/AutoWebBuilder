import type { TemplateMetadata } from './config';
import type { PageContentMap, PageSchemaDefinition } from './schema';

export interface PageDefinition {
  /** Becomes Page.slug and PageSchema.pageType. */
  pageType: string;
  name: string;
  schema: PageSchemaDefinition;
  /** Extra guidance for AI content generation, keyed `section.field` (e.g. the item shape of an array). */
  hints?: Record<string, string>;
  /** Used when AI generation is unavailable or fails validation (docs/AI.md). Partial is fine. */
  defaultContent: PageContentMap;
}

export interface TemplateDefinition {
  metadata: TemplateMetadata;
  pages: PageDefinition[];
}
