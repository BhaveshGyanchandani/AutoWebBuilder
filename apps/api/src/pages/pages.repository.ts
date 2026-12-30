import { Injectable } from '@nestjs/common';
import type { Page, PageContent, PageSchema, PageSection, Prisma } from '@website-platform/database';
import type { ContentUpdate } from '@website-platform/template-contract';
import { PrismaService } from '../prisma/prisma.service';

export type PageFull = Page & { schema: PageSchema; sections: PageSection[] };

@Injectable()
export class PagesRepository {
  constructor(private readonly prisma: PrismaService) {}

  findAll(tenantId: string, websiteId: string): Promise<Page[]> {
    return this.prisma.forTenant(tenantId).page.findMany({ where: { websiteId }, orderBy: { sortOrder: 'asc' } });
  }

  /** Scoped by tenant AND website, so a page id from another website of the same tenant doesn't match either. */
  findFull(tenantId: string, websiteId: string, pageId: string): Promise<PageFull | null> {
    return this.prisma.forTenant(tenantId).page.findFirst({
      where: { id: pageId, websiteId },
      include: { schema: true, sections: { orderBy: { sortOrder: 'asc' } } },
    });
  }

  findContent(tenantId: string, pageId: string): Promise<PageContent[]> {
    return this.prisma.forTenant(tenantId).pageContent.findMany({ where: { pageId, sectionKey: { notIn: ['_history', '_saved'] } } });
  }

  /**
   * Field-level upserts in one transaction (all-or-nothing). Untouched fields keep their rows
   * and versions; touched fields get `version + 1`.
   */
  async upsertContent(
    tenantId: string,
    page: PageFull,
    updates: Array<ContentUpdate & { fieldType: string }>,
  ): Promise<void> {
    const sectionIds = new Map(page.sections.map((s) => [s.sectionKey, s.id]));
    await this.prisma.forTenant(tenantId).$transaction(async (tx) => {
      for (const u of updates) {
        const sectionId = sectionIds.get(u.section);
        if (!sectionId) throw new Error(`Page ${page.id} has no section row for "${u.section}"`);
        const value = u.value as Prisma.InputJsonValue;
        await tx.pageContent.upsert({
          where: {
            tenantId_pageId_sectionKey_fieldKey: {
              tenantId,
              pageId: page.id,
              sectionKey: u.section,
              fieldKey: u.field,
            },
          },
          create: {
            tenantId,
            websiteId: page.websiteId,
            pageId: page.id,
            sectionId,
            sectionKey: u.section,
            fieldKey: u.field,
            fieldType: u.fieldType,
            value,
          },
          update: { value, fieldType: u.fieldType, version: { increment: 1 } },
        });
      }
    });
  }
}
