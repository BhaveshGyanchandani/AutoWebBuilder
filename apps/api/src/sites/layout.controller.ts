import { BadRequestException, Body, Controller, Delete, Get, HttpCode, NotFoundException, Param, Put, Query } from '@nestjs/common';
import type { Prisma } from '@website-platform/database';
import { builderFor, customPages, menuFor, starterPage, type SiteData } from '@website-platform/templates';
import type { AuthenticatedUser } from '@website-platform/types';
import { saveLayoutSchema, saveSiteSchema, type SaveLayoutInput, type SaveSiteInput } from '@website-platform/validation';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe';
import { PrismaService } from '../prisma/prisma.service';
import { OwnedResource } from '../tenancy/owned-resource.decorator';
import { SiteSnapshotService } from './site-snapshot.service';

/** Reserved section key: not in any page schema, so the field-by-field content API cannot write it. */
const SECTION = '_layout';
const FIELD = 'document';
const fieldFor = (page: string) => (page === 'home' ? FIELD : `page-${page}`);

/** The page builder's saved pages and menu. Going live still requires publishing, like any other edit. */
@Controller('websites/:websiteId/layout')
@OwnedResource('website', 'websiteId')
export class LayoutController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly snapshots: SiteSnapshotService,
  ) {}

  @Get()
  @Roles('TENANT_OWNER', 'TENANT_ADMIN', 'TENANT_EDITOR')
  async get(@CurrentUser() u: AuthenticatedUser, @Param('websiteId') websiteId: string, @Query('page') page = 'home') {
    const { site, builder, pages, fields } = await this.load(u.tenantId, websiteId);
    const title = this.titleOf(pages, page);
    const saved = fields[fieldFor(page)] as { content?: unknown } | undefined;
    const isDefault = !Array.isArray(saved?.content);
    const starting = page === 'home' ? builder.defaultLayout : starterPage(title);
    return { layout: isDefault ? starting : saved, isDefault, css: builder.css, site, pages, menu: menuFor(builder.nav, pages, fields.menu) };
  }

  @Put()
  @Roles('TENANT_OWNER', 'TENANT_ADMIN', 'TENANT_EDITOR')
  async save(
    @CurrentUser() u: AuthenticatedUser,
    @Param('websiteId') websiteId: string,
    @Body(new ZodValidationPipe(saveLayoutSchema)) body: SaveLayoutInput,
    @Query('page') page = 'home',
  ) {
    const { pages } = await this.load(u.tenantId, websiteId);
    this.titleOf(pages, page);
    await this.write(u.tenantId, websiteId, fieldFor(page), body.layout);
    return { layout: body.layout };
  }

  /** Which extra pages exist, and what the menu says. A removed page loses its saved blocks. */
  @Put('site')
  @Roles('TENANT_OWNER', 'TENANT_ADMIN', 'TENANT_EDITOR')
  async saveSite(
    @CurrentUser() u: AuthenticatedUser,
    @Param('websiteId') websiteId: string,
    @Body(new ZodValidationPipe(saveSiteSchema)) body: SaveSiteInput,
  ) {
    const { pages, builder } = await this.load(u.tenantId, websiteId);
    const kept = new Set(body.pages.map((p) => p.slug));
    const removed = pages.filter((p) => !kept.has(p.slug)).map((p) => fieldFor(p.slug));
    await this.write(u.tenantId, websiteId, 'pages', body.pages);
    await this.write(u.tenantId, websiteId, 'menu', body.menu);
    if (removed.length) await this.remove(u.tenantId, websiteId, removed);
    const next = customPages(body.pages);
    return { pages: next, menu: menuFor(builder.nav, next, body.menu) };
  }

  /** Back to the starting version of one page. The words and pictures saved field by field are untouched. */
  @Delete()
  @HttpCode(204)
  @Roles('TENANT_OWNER', 'TENANT_ADMIN', 'TENANT_EDITOR')
  async reset(@CurrentUser() u: AuthenticatedUser, @Param('websiteId') websiteId: string, @Query('page') page = 'home'): Promise<void> {
    const { pages } = await this.load(u.tenantId, websiteId);
    this.titleOf(pages, page);
    await this.remove(u.tenantId, websiteId, [fieldFor(page)]);
  }

  private titleOf(pages: Array<{ slug: string; title: string }>, page: string): string {
    if (page === 'home') return 'Home';
    const found = pages.find((p) => p.slug === page);
    if (!found) throw new NotFoundException('Page not found');
    return found.title;
  }

  private async write(tenantId: string, websiteId: string, field: string, data: unknown): Promise<void> {
    const db = this.prisma.forTenant(tenantId);
    const page = await this.homePage(tenantId, websiteId);
    const section = await db.pageSection.upsert({
      where: { pageId_sectionKey: { pageId: page.id, sectionKey: SECTION } },
      create: { pageId: page.id, sectionKey: SECTION, sectionType: SECTION, sortOrder: 1000, schemaVersion: '1' },
      update: {},
    });
    const value = data as Prisma.InputJsonValue;
    await db.pageContent.upsert({
      where: { tenantId_pageId_sectionKey_fieldKey: { tenantId, pageId: page.id, sectionKey: SECTION, fieldKey: field } },
      create: { tenantId, websiteId, pageId: page.id, sectionId: section.id, sectionKey: SECTION, fieldKey: field, fieldType: Array.isArray(data) ? 'array' : 'object', value },
      update: { value, version: { increment: 1 } },
    });
  }

  private async remove(tenantId: string, websiteId: string, fields: string[]): Promise<void> {
    const page = await this.homePage(tenantId, websiteId);
    await this.prisma.forTenant(tenantId).pageContent.deleteMany({ where: { pageId: page.id, sectionKey: SECTION, fieldKey: { in: fields } } });
  }

  private async homePage(tenantId: string, websiteId: string) {
    const page = await this.prisma.forTenant(tenantId).page.findFirst({ where: { websiteId, slug: 'home' } });
    if (!page) throw new NotFoundException('This website has no home page');
    return page;
  }

  private async load(tenantId: string, websiteId: string) {
    const site: SiteData = await this.snapshots.build(tenantId, websiteId);
    const builder = builderFor(site);
    if (!builder) throw new BadRequestException('The page builder is not available for this design yet');
    const fields: Record<string, unknown> = site.config.content.home?.[SECTION] ?? {};
    return { site, builder, fields, pages: customPages(fields.pages) };
  }
}
