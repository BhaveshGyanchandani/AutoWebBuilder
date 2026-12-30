import { BadRequestException, Body, Controller, Delete, Get, HttpCode, NotFoundException, Param, Put } from '@nestjs/common';
import type { Prisma } from '@website-platform/database';
import { builderFor, type SiteData } from '@website-platform/templates';
import type { AuthenticatedUser } from '@website-platform/types';
import { saveLayoutSchema, type SaveLayoutInput } from '@website-platform/validation';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe';
import { PrismaService } from '../prisma/prisma.service';
import { OwnedResource } from '../tenancy/owned-resource.decorator';
import { SiteSnapshotService } from './site-snapshot.service';

/** Reserved section key: not in any page schema, so the field-by-field content API cannot write it. */
const SECTION = '_layout';
const FIELD = 'document';

/** The page builder's saved home page. Going live still requires publishing, like any other edit. */
@Controller('websites/:websiteId/layout')
@OwnedResource('website', 'websiteId')
export class LayoutController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly snapshots: SiteSnapshotService,
  ) {}

  @Get()
  @Roles('TENANT_OWNER', 'TENANT_ADMIN', 'TENANT_EDITOR')
  async get(@CurrentUser() u: AuthenticatedUser, @Param('websiteId') websiteId: string) {
    const { site, builder } = await this.load(u.tenantId, websiteId);
    const saved = site.config.content.home?.[SECTION]?.[FIELD] as { content?: unknown } | undefined;
    const isDefault = !Array.isArray(saved?.content);
    return { layout: isDefault ? builder.defaultLayout : saved, isDefault, css: builder.css, site };
  }

  @Put()
  @Roles('TENANT_OWNER', 'TENANT_ADMIN', 'TENANT_EDITOR')
  async save(
    @CurrentUser() u: AuthenticatedUser,
    @Param('websiteId') websiteId: string,
    @Body(new ZodValidationPipe(saveLayoutSchema)) body: SaveLayoutInput,
  ) {
    await this.load(u.tenantId, websiteId);
    const db = this.prisma.forTenant(u.tenantId);
    const page = await this.homePage(u.tenantId, websiteId);
    const section = await db.pageSection.upsert({
      where: { pageId_sectionKey: { pageId: page.id, sectionKey: SECTION } },
      create: { pageId: page.id, sectionKey: SECTION, sectionType: SECTION, sortOrder: 1000, schemaVersion: '1' },
      update: {},
    });
    const value = body.layout as unknown as Prisma.InputJsonValue;
    await db.pageContent.upsert({
      where: { tenantId_pageId_sectionKey_fieldKey: { tenantId: u.tenantId, pageId: page.id, sectionKey: SECTION, fieldKey: FIELD } },
      create: { tenantId: u.tenantId, websiteId, pageId: page.id, sectionId: section.id, sectionKey: SECTION, fieldKey: FIELD, fieldType: 'object', value },
      update: { value, version: { increment: 1 } },
    });
    return { layout: body.layout };
  }

  /** Back to the design's own home page. The words and pictures saved field by field are untouched. */
  @Delete()
  @HttpCode(204)
  @Roles('TENANT_OWNER', 'TENANT_ADMIN', 'TENANT_EDITOR')
  async reset(@CurrentUser() u: AuthenticatedUser, @Param('websiteId') websiteId: string): Promise<void> {
    const page = await this.homePage(u.tenantId, websiteId);
    await this.prisma.forTenant(u.tenantId).pageContent.deleteMany({ where: { pageId: page.id, sectionKey: SECTION } });
  }

  private async homePage(tenantId: string, websiteId: string) {
    const page = await this.prisma.forTenant(tenantId).page.findFirst({ where: { websiteId, slug: 'home' } });
    if (!page) throw new NotFoundException('This website has no home page');
    return page;
  }

  private async load(tenantId: string, websiteId: string): Promise<{ site: SiteData; builder: NonNullable<ReturnType<typeof builderFor>> }> {
    const site = await this.snapshots.build(tenantId, websiteId);
    const builder = builderFor(site);
    if (!builder) throw new BadRequestException('The page builder is not available for this design yet');
    return { site, builder };
  }
}
