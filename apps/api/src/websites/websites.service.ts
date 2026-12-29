import { ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import type { Prisma, Website } from '@website-platform/database';
import type { WebsiteSettings } from '@website-platform/template-contract';
import type { CreateWebsiteInput, UpdateWebsiteInput } from '@website-platform/validation';
import { getTemplateDefinition } from '@website-platform/templates';
import { slugify } from '../common/slug';
import { APP_CONFIG } from '../config/config.module';
import type { AppConfig } from '../config/env';
import { latestSchemas, parseSchema } from '../templates/templates.service';
import { TemplatesRepository } from '../templates/templates.repository';
import { WebsiteSlugTakenError, WebsitesRepository } from './websites.repository';

export interface WebsiteDto {
  id: string;
  templateId: string;
  name: string;
  slug: string;
  status: string;
  configuration: WebsiteSettings;
  createdAt: Date;
  updatedAt: Date;
}

export interface WebsiteDetailDto extends WebsiteDto {
  pages: Array<{ id: string; slug: string; name: string; status: string; sortOrder: number }>;
}

const titleCase = (s: string) => s.replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

@Injectable()
export class WebsitesService {
  constructor(
    private readonly repo: WebsitesRepository,
    private readonly templates: TemplatesRepository,
    @Inject(APP_CONFIG) private readonly config: AppConfig,
  ) {}

  async create(tenantId: string, input: CreateWebsiteInput, unlimited = false): Promise<WebsiteDetailDto> {
    const template = await this.templates.findActive(input.templateId);
    if (!template) throw new NotFoundException('Template not found');

    if (!unlimited && (await this.repo.count(tenantId)) >= this.config.MAX_WEBSITES_PER_TENANT) {
      throw new ConflictException(`Website limit reached (${this.config.MAX_WEBSITES_PER_TENANT})`);
    }

    const schemas = latestSchemas(template);
    const pages = schemas.map((s, i) => {
      const def = parseSchema(s.schema);
      return {
        slug: s.pageType,
        // Friendly names come from the template (e.g. "Site-wide"); fall back to the slug.
        name: getTemplateDefinition(template.templateId)?.pages.find((p) => p.pageType === s.pageType)?.name ?? titleCase(s.pageType),
        templateId: template.templateId,
        schemaId: s.id,
        sortOrder: i,
        sectionKeys: Object.keys(def.sections),
        schemaVersion: s.version,
      };
    });

    // Prices are stored without a currency, so a second shop keeps the owner's existing one.
    const [latest] = await this.repo.findAll(tenantId);
    const currency = (latest?.configuration as unknown as WebsiteSettings | undefined)?.currency;

    const configuration: WebsiteSettings = {
      ...(currency ? { currency } : {}),
      companyName: input.companyName,
      businessType: input.businessType,
      ...(input.whatTheySell ? { whatTheySell: input.whatTheySell } : {}),
      ...(input.businessGoal ? { businessGoal: input.businessGoal } : {}),
      logo: null,
      theme: {},
    };

    try {
      const website = await this.repo.createWithPages(
        tenantId,
        {
          templateId: template.templateId,
          name: input.companyName,
          slug: await this.repo.freeSlug(tenantId, slugify(input.companyName)),
          configuration: configuration as unknown as Prisma.InputJsonValue,
        },
        pages,
      );
      return this.get(tenantId, website.id);
    } catch (e) {
      if (e instanceof WebsiteSlugTakenError) throw new ConflictException('Please try again');
      throw e;
    }
  }

  async list(tenantId: string): Promise<WebsiteDto[]> {
    return (await this.repo.findAll(tenantId)).map((w) => this.toDto(w));
  }

  async get(tenantId: string, id: string): Promise<WebsiteDetailDto> {
    const website = await this.repo.findById(tenantId, id);
    if (!website) throw new NotFoundException('Website not found');
    return {
      ...this.toDto(website),
      pages: website.pages.map((p) => ({ id: p.id, slug: p.slug, name: p.name, status: p.status, sortOrder: p.sortOrder })),
    };
  }

  async update(tenantId: string, id: string, input: UpdateWebsiteInput): Promise<WebsiteDto> {
    const current = await this.repo.findById(tenantId, id);
    if (!current) throw new NotFoundException('Website not found');

    const { status, theme, resetTheme, ...settings } = input;
    const old = current.configuration as unknown as WebsiteSettings;
    const configuration: WebsiteSettings = {
      ...old,
      ...settings,
      theme: { ...(resetTheme ? {} : old.theme), ...theme },
    };
    const updated = await this.repo.update(tenantId, id, {
      configuration: configuration as unknown as Prisma.InputJsonValue,
      ...(settings.companyName ? { name: settings.companyName } : {}),
      ...(status ? { status } : {}),
    });
    return this.toDto(updated);
  }

  async remove(tenantId: string, id: string): Promise<void> {
    if (!(await this.repo.findById(tenantId, id))) throw new NotFoundException('Website not found');
    await this.repo.delete(tenantId, id);
  }

  private toDto(w: Website): WebsiteDto {
    return {
      id: w.id,
      templateId: w.templateId,
      name: w.name,
      slug: w.slug,
      status: w.status,
      configuration: w.configuration as unknown as WebsiteSettings,
      createdAt: w.createdAt,
      updatedAt: w.updatedAt,
    };
  }
}
