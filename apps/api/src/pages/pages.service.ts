import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import type { ContentUpdate, PageContentMap, PageSchemaDefinition } from '@website-platform/template-contract';
import { validateContentUpdates } from '@website-platform/validation';
import { parseSchema } from '../templates/templates.service';
import { PagesRepository, type PageFull } from './pages.repository';

export interface PageSummaryDto {
  id: string;
  slug: string;
  name: string;
  status: string;
  sortOrder: number;
}

export interface PageDetailDto extends PageSummaryDto {
  templateId: string;
  schema: PageSchemaDefinition;
  sections: Array<{ key: string; type: string; sortOrder: number }>;
  content: PageContentMap;
}

@Injectable()
export class PagesService {
  constructor(private readonly repo: PagesRepository) {}

  async list(tenantId: string, websiteId: string): Promise<PageSummaryDto[]> {
    return (await this.repo.findAll(tenantId, websiteId)).map((p) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      status: p.status,
      sortOrder: p.sortOrder,
    }));
  }

  async get(tenantId: string, websiteId: string, pageId: string): Promise<PageDetailDto> {
    const page = await this.load(tenantId, websiteId, pageId);
    return this.detail(tenantId, page);
  }

  /**
   * Validates every update against the page's schema, then writes them atomically.
   * The single write path for manual edits today and AI edits in Step 7 (AI never writes directly).
   */
  async applyUpdates(
    tenantId: string,
    websiteId: string,
    pageId: string,
    updates: ContentUpdate[],
  ): Promise<PageDetailDto> {
    const page = await this.load(tenantId, websiteId, pageId);
    const schema = parseSchema(page.schema.schema);

    const issues = validateContentUpdates(schema, updates);
    if (issues.length > 0) {
      throw new BadRequestException({ message: 'Content does not match the page schema', details: issues });
    }

    // Same field twice in one request: the last one wins.
    const latest = new Map<string, ContentUpdate>();
    for (const u of updates) latest.set(`${u.section}\u0000${u.field}`, u);

    await this.repo.upsertContent(
      tenantId,
      page,
      [...latest.values()].map((u) => ({ ...u, fieldType: schema.sections[u.section]![u.field]! })),
    );
    return this.detail(tenantId, page);
  }

  private async load(tenantId: string, websiteId: string, pageId: string): Promise<PageFull> {
    const page = await this.repo.findFull(tenantId, websiteId, pageId);
    if (!page) throw new NotFoundException('Page not found');
    return page;
  }

  private async detail(tenantId: string, page: PageFull): Promise<PageDetailDto> {
    const content: PageContentMap = {};
    for (const row of await this.repo.findContent(tenantId, page.id)) {
      (content[row.sectionKey] ??= {})[row.fieldKey] = row.value;
    }
    return {
      id: page.id,
      slug: page.slug,
      name: page.name,
      status: page.status,
      sortOrder: page.sortOrder,
      templateId: page.templateId,
      schema: parseSchema(page.schema.schema),
      sections: page.sections.map((s) => ({ key: s.sectionKey, type: s.sectionType, sortOrder: s.sortOrder })),
      content,
    };
  }
}
