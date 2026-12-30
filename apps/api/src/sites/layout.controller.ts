import { BadRequestException, Body, Controller, Delete, Get, HttpCode, NotFoundException, Param, Post, Put, Query } from '@nestjs/common';
import type { Prisma } from '@website-platform/database';
import { builderFor, customPages, menuFor, starterPage, type SiteData } from '@website-platform/templates';
import type { AuthenticatedUser } from '@website-platform/types';
import { saveLayoutSchema, saveSectionsSchema, saveSettingsSchema, saveSiteSchema, saveStyleSchema, type SaveLayoutInput, type SaveSectionsInput, type SaveSettingsInput, type SaveSiteInput, type SaveStyleInput } from '@website-platform/validation';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe';
import { PrismaService } from '../prisma/prisma.service';
import { OwnedResource } from '../tenancy/owned-resource.decorator';
import { SiteSnapshotService } from './site-snapshot.service';

/** Reserved section key: not in any page schema, so the field-by-field content API cannot write it. */
const SECTION = '_layout';
const FIELD = 'document';
/** Earlier states of everything above, newest kept. Never part of the public site. */
const HISTORY = '_history';
const KEEP = 20;
/** The owner's reusable designs. Kept apart so restoring a version never takes them away. */
const SAVED = '_saved';

/** Key order does not survive the database, so compare with keys sorted. */
const stable = (v: unknown): string =>
  Array.isArray(v) ? `[${v.map(stable).join(',')}]`
  : v && typeof v === 'object' ? `{${Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, x]) => `${JSON.stringify(k)}:${stable(x)}`).join(',')}}`
  : JSON.stringify(v) ?? 'null';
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
    return { layout: isDefault ? starting : saved, isDefault, css: builder.css, listing: builder.listing, kind: builder.kind, options: builder.options, site, pages, menu: menuFor(builder.nav, pages, fields.menu), style: fields.style ?? {}, settings: fields.settings ?? {}, saved: await this.savedSections(u.tenantId, websiteId) };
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
    const title = this.titleOf(pages, page);
    await this.record(u.tenantId, websiteId, `Before saving "${title}"`);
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
    const { pages, builder, fields } = await this.load(u.tenantId, websiteId);
    const kept = new Set(body.pages.map((p) => p.slug));
    const removed = pages.filter((p) => !kept.has(p.slug)).map((p) => fieldFor(p.slug));
    await this.record(u.tenantId, websiteId, 'Before changing pages and menu');
    // A copied page starts with whatever the page it came from shows now.
    for (const p of body.pages) {
      if (!p.copyOf || pages.some((old) => old.slug === p.slug)) continue;
      const from = p.copyOf === 'home' ? builder.defaultLayout : starterPage(pages.find((old) => old.slug === p.copyOf)?.title ?? p.title);
      await this.write(u.tenantId, websiteId, fieldFor(p.slug), fields[fieldFor(p.copyOf)] ?? from);
    }
    await this.write(u.tenantId, websiteId, 'pages', body.pages.map(({ slug, title }) => ({ slug, title })));
    await this.write(u.tenantId, websiteId, 'menu', body.menu);
    if (removed.length) await this.remove(u.tenantId, websiteId, removed);
    const next = customPages(body.pages.map(({ slug, title }) => ({ slug, title })));
    return { pages: next, menu: menuFor(builder.nav, next, body.menu) };
  }

  /** Back to the starting version of one page. The words and pictures saved field by field are untouched. */
  @Delete()
  @HttpCode(204)
  @Roles('TENANT_OWNER', 'TENANT_ADMIN', 'TENANT_EDITOR')
  async reset(@CurrentUser() u: AuthenticatedUser, @Param('websiteId') websiteId: string, @Query('page') page = 'home'): Promise<void> {
    const { pages } = await this.load(u.tenantId, websiteId);
    const title = this.titleOf(pages, page);
    await this.record(u.tenantId, websiteId, `Before starting "${title}" again`);
    await this.remove(u.tenantId, websiteId, [fieldFor(page)]);
  }

  @Put('style')
  @Roles('TENANT_OWNER', 'TENANT_ADMIN', 'TENANT_EDITOR')
  async saveStyle(
    @CurrentUser() u: AuthenticatedUser,
    @Param('websiteId') websiteId: string,
    @Body(new ZodValidationPipe(saveStyleSchema)) body: SaveStyleInput,
  ) {
    await this.load(u.tenantId, websiteId);
    await this.record(u.tenantId, websiteId, 'Before changing the style');
    await this.write(u.tenantId, websiteId, 'style', body);
    return { style: body };
  }

  @Put('settings')
  @Roles('TENANT_OWNER', 'TENANT_ADMIN', 'TENANT_EDITOR')
  async saveSettings(
    @CurrentUser() u: AuthenticatedUser,
    @Param('websiteId') websiteId: string,
    @Body(new ZodValidationPipe(saveSettingsSchema)) body: SaveSettingsInput,
    @Query('page') page = 'home',
  ) {
    const { pages, fields } = await this.load(u.tenantId, websiteId);
    this.titleOf(pages, page);
    const old = (fields.settings ?? {}) as { seo?: Record<string, unknown> };
    const settings = { whatsapp: body.whatsapp, seo: { ...old.seo, [page]: { title: body.title, description: body.description } } };
    await this.record(u.tenantId, websiteId, 'Before changing page settings');
    await this.write(u.tenantId, websiteId, 'settings', settings);
    return { settings };
  }

  @Put('sections')
  @Roles('TENANT_OWNER', 'TENANT_ADMIN', 'TENANT_EDITOR')
  async saveSections(
    @CurrentUser() u: AuthenticatedUser,
    @Param('websiteId') websiteId: string,
    @Body(new ZodValidationPipe(saveSectionsSchema)) body: SaveSectionsInput,
  ) {
    await this.load(u.tenantId, websiteId);
    await this.write(u.tenantId, websiteId, 'sections', body.sections, SAVED);
    return { sections: body.sections };
  }

  @Get('history')
  @Roles('TENANT_OWNER', 'TENANT_ADMIN', 'TENANT_EDITOR')
  async history(@CurrentUser() u: AuthenticatedUser, @Param('websiteId') websiteId: string) {
    const rows = await this.versions(u.tenantId, websiteId);
    return rows.map((r) => ({ id: r.id, at: r.createdAt, label: (r.value as { label?: string }).label ?? 'Earlier version' }));
  }

  /** Puts every page, the menu and the style back. The state being replaced is kept, so this can be undone. */
  @Post('history/:versionId/restore')
  @HttpCode(204)
  @Roles('TENANT_OWNER', 'TENANT_ADMIN', 'TENANT_EDITOR')
  async restore(@CurrentUser() u: AuthenticatedUser, @Param('websiteId') websiteId: string, @Param('versionId') versionId: string): Promise<void> {
    const version = (await this.versions(u.tenantId, websiteId)).find((v) => v.id === versionId);
    if (!version) throw new NotFoundException('Version not found');
    const state = (version.value as { state?: Record<string, unknown> }).state ?? {};
    const current = await this.state(u.tenantId, websiteId);
    await this.record(u.tenantId, websiteId, 'Before restoring an earlier version');
    for (const [field, value] of Object.entries(state)) await this.write(u.tenantId, websiteId, field, value);
    const extra = Object.keys(current).filter((f) => !(f in state));
    if (extra.length) await this.remove(u.tenantId, websiteId, extra);
  }

  private titleOf(pages: Array<{ slug: string; title: string }>, page: string): string {
    if (page === 'home') return 'Home';
    const found = pages.find((p) => p.slug === page);
    if (!found) throw new NotFoundException('Page not found');
    return found.title;
  }

  private async state(tenantId: string, websiteId: string): Promise<Record<string, unknown>> {
    const page = await this.homePage(tenantId, websiteId);
    const rows = await this.prisma.forTenant(tenantId).pageContent.findMany({ where: { pageId: page.id, sectionKey: SECTION } });
    return Object.fromEntries(rows.map((r) => [r.fieldKey, r.value]));
  }

  private async savedSections(tenantId: string, websiteId: string): Promise<unknown> {
    const page = await this.homePage(tenantId, websiteId);
    const row = await this.prisma.forTenant(tenantId).pageContent.findFirst({ where: { pageId: page.id, sectionKey: SAVED, fieldKey: 'sections' } });
    return row?.value ?? [];
  }

  private async versions(tenantId: string, websiteId: string) {
    const page = await this.homePage(tenantId, websiteId);
    return this.prisma.forTenant(tenantId).pageContent.findMany({ where: { pageId: page.id, sectionKey: HISTORY }, orderBy: { fieldKey: 'desc' } });
  }

  /** Keeps the current state before it is changed. */
  private async record(tenantId: string, websiteId: string, label: string): Promise<void> {
    const state = await this.state(tenantId, websiteId);
    const versions = await this.versions(tenantId, websiteId);
    if (versions[0] && stable((versions[0].value as { state?: unknown }).state) === stable(state)) return;
    // The field name sorts by time.
    await this.write(tenantId, websiteId, `${new Date().toISOString()}-${Math.random().toString(36).slice(2, 6)}`, { label, state }, HISTORY);
    const old = versions.slice(KEEP - 1).map((v) => v.fieldKey);
    if (old.length) await this.remove(tenantId, websiteId, old, HISTORY);
  }

  private async write(tenantId: string, websiteId: string, field: string, data: unknown, sectionKey = SECTION): Promise<void> {
    const db = this.prisma.forTenant(tenantId);
    const page = await this.homePage(tenantId, websiteId);
    const section = await db.pageSection.upsert({
      where: { pageId_sectionKey: { pageId: page.id, sectionKey } },
      create: { pageId: page.id, sectionKey, sectionType: sectionKey, sortOrder: 1000, schemaVersion: '1' },
      update: {},
    });
    const value = data as Prisma.InputJsonValue;
    await db.pageContent.upsert({
      where: { tenantId_pageId_sectionKey_fieldKey: { tenantId, pageId: page.id, sectionKey, fieldKey: field } },
      create: { tenantId, websiteId, pageId: page.id, sectionId: section.id, sectionKey, fieldKey: field, fieldType: Array.isArray(data) ? 'array' : 'object', value },
      update: { value, version: { increment: 1 } },
    });
  }

  private async remove(tenantId: string, websiteId: string, fields: string[], sectionKey = SECTION): Promise<void> {
    const page = await this.homePage(tenantId, websiteId);
    await this.prisma.forTenant(tenantId).pageContent.deleteMany({ where: { pageId: page.id, sectionKey, fieldKey: { in: fields } } });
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
