import { Injectable, NotFoundException } from '@nestjs/common';
import type { PageSchema } from '@website-platform/database';
import type { PageSchemaDefinition } from '@website-platform/template-contract';
import { pageSchemaDefinitionSchema } from '@website-platform/validation';
import { TemplatesRepository, type TemplateWithSchemas } from './templates.repository';

export interface TemplateSummaryDto {
  id: string;
  name: string;
  category: string;
  version: string;
  description: string;
  features: string[];
  pageTypes: string[];
}

export interface TemplateDetailDto extends TemplateSummaryDto {
  pages: Array<{ pageType: string; version: string; schema: PageSchemaDefinition }>;
}

/** One schema per pageType: the newest ACTIVE version. */
export function latestSchemas(t: TemplateWithSchemas): PageSchema[] {
  const byType = new Map<string, PageSchema>();
  for (const s of t.pageSchemas) {
    const cur = byType.get(s.pageType);
    if (!cur || s.version.localeCompare(cur.version, undefined, { numeric: true }) > 0) byType.set(s.pageType, s);
  }
  return [...byType.values()];
}

export function parseSchema(raw: unknown): PageSchemaDefinition {
  return pageSchemaDefinitionSchema.parse(raw) as PageSchemaDefinition;
}

@Injectable()
export class TemplatesService {
  constructor(private readonly repo: TemplatesRepository) {}

  async list(): Promise<TemplateSummaryDto[]> {
    return (await this.repo.findAllActive()).map((t) => this.summary(t));
  }

  async get(templateId: string): Promise<TemplateDetailDto> {
    const t = await this.repo.findActive(templateId);
    if (!t) throw new NotFoundException('Template not found');
    return {
      ...this.summary(t),
      pages: latestSchemas(t).map((s) => ({ pageType: s.pageType, version: s.version, schema: parseSchema(s.schema) })),
    };
  }

  private summary(t: TemplateWithSchemas): TemplateSummaryDto {
    const meta = (t.metadata ?? {}) as { description?: string; features?: string[] };
    return {
      id: t.templateId,
      name: t.name,
      category: t.category,
      version: t.version,
      description: meta.description ?? '',
      features: meta.features ?? [],
      pageTypes: latestSchemas(t).map((s) => s.pageType),
    };
  }
}
