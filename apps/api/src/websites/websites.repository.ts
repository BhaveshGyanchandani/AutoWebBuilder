import { Injectable } from '@nestjs/common';
import { Prisma, type Page, type Website } from '@website-platform/database';
import { PrismaService } from '../prisma/prisma.service';

export class WebsiteSlugTakenError extends Error {}

export interface NewPage {
  slug: string;
  name: string;
  templateId: string;
  schemaId: string;
  sortOrder: number;
  sectionKeys: string[];
  schemaVersion: string;
}

/** Every method takes the caller's tenantId; queries go through the tenant-scoped client. */
@Injectable()
export class WebsitesRepository {
  constructor(private readonly prisma: PrismaService) {}

  count(tenantId: string): Promise<number> {
    return this.prisma.forTenant(tenantId).website.count();
  }

  findAll(tenantId: string): Promise<Website[]> {
    return this.prisma.forTenant(tenantId).website.findMany({ orderBy: { createdAt: 'desc' } });
  }

  findById(tenantId: string, id: string): Promise<(Website & { pages: Page[] }) | null> {
    return this.prisma.forTenant(tenantId).website.findUnique({
      where: { id },
      include: { pages: { orderBy: { sortOrder: 'asc' } } },
    });
  }

  async freeSlug(tenantId: string, base: string): Promise<string> {
    const taken = new Set(
      (await this.prisma.forTenant(tenantId).website.findMany({
        where: { slug: { startsWith: base } },
        select: { slug: true },
      })).map((w) => w.slug),
    );
    if (!taken.has(base)) return base;
    for (let i = 2; ; i++) if (!taken.has(`${base}-${i}`)) return `${base}-${i}`;
  }

  /**
   * Website + its Pages + empty PageSections in ONE transaction (docs/DATABASE.md section 40).
   * PageContent is intentionally left empty until AI generation / manual edits.
   */
  async createWithPages(
    tenantId: string,
    data: { templateId: string; name: string; slug: string; configuration: Prisma.InputJsonValue },
    pages: NewPage[],
  ): Promise<Website> {
    await this.prisma.syncReferenceData(tenantId); // templates added since sign-up
    try {
      const created = await this.prisma.forTenant(tenantId).$transaction(async (tx) => {
        const website = await tx.website.create({ data: { ...data, tenantId } });
        for (const p of pages) {
          const page = await tx.page.create({
            data: {
              tenantId,
              websiteId: website.id,
              slug: p.slug,
              name: p.name,
              templateId: p.templateId,
              schemaId: p.schemaId,
              sortOrder: p.sortOrder,
            },
          });
          await tx.pageSection.createMany({
            data: p.sectionKeys.map((key, i) => ({
              pageId: page.id,
              sectionKey: key,
              sectionType: key,
              sortOrder: i,
              schemaVersion: p.schemaVersion,
            })),
          });
        }
        return website;
      });
      await this.prisma.siteDirectory.create({ data: { websiteId: created.id, tenantId } });
      return created;
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') throw new WebsiteSlugTakenError();
      throw e;
    }
  }

  update(
    tenantId: string,
    id: string,
    data: Prisma.WebsiteUpdateInput,
  ): Promise<Website> {
    return this.prisma.forTenant(tenantId).website.update({ where: { id }, data });
  }

  async delete(tenantId: string, id: string): Promise<void> {
    await this.prisma.forTenant(tenantId).website.delete({ where: { id } });
    await this.prisma.siteDirectory.deleteMany({ where: { websiteId: id, tenantId } });
  }
}
