import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import type { WebsiteConfig, WebsiteSettings } from '@website-platform/template-contract';
import { getTemplateDefinition, type PublicCategory, type PublicProduct, type SiteData } from '@website-platform/templates';
import { APP_CONFIG } from '../config/config.module';
import type { AppConfig } from '../config/env';
import { PrismaService } from '../prisma/prisma.service';

/**
 * Builds the PUBLIC view of a website (config + published content + active products) that
 * templates render. Used for previews and as the input to static deployments, so it must never
 * include anything private: no stock counts, no tenant/user ids, no credentials.
 */
@Injectable()
export class SiteSnapshotService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(APP_CONFIG) private readonly config: AppConfig,
  ) {}

  async build(tenantId: string, websiteId: string): Promise<SiteData> {
    const db = this.prisma.forTenant(tenantId);
    const website = await db.website.findUnique({ where: { id: websiteId } });
    if (!website) throw new NotFoundException('Website not found');

    const settings = website.configuration as unknown as WebsiteSettings;
    const rows = await db.pageContent.findMany({ where: { websiteId, sectionKey: { notIn: ['_history', '_saved'] } }, include: { page: { select: { slug: true } } } });
    const content: WebsiteConfig['content'] = {};
    for (const r of rows) ((content[r.page.slug] ??= {})[r.sectionKey] ??= {})[r.fieldKey] = r.value;

    const category = getTemplateDefinition(website.templateId)?.metadata.category;
    let products: PublicProduct[] = [];
    let categories: PublicCategory[] = [];
    if (category === 'ecommerce') {
      const active = await db.product.findMany({
        where: { status: 'ACTIVE' },
        include: { inventory: true, category: true, media: { orderBy: { sortOrder: 'asc' }, take: 8 } },
        orderBy: { createdAt: 'desc' },
        take: 300,
      });
      products = active.map((p): PublicProduct => {
        const available = p.inventory ? p.inventory.quantity - p.inventory.reservedQuantity : 0;
        const images = p.media.map((m) => ({ url: m.url, alt: m.altText ?? p.name }));
        const attrs = p.attributes && typeof p.attributes === 'object' && !Array.isArray(p.attributes) ? (p.attributes as PublicProduct['attributes']) : null;
        return {
          id: p.id,
          slug: p.slug,
          name: p.name,
          description: p.description,
          sku: p.sku,
          price: p.price.toFixed(2),
          discountPrice: p.discountPrice ? p.discountPrice.toFixed(2) : null,
          image: images[0] ?? null,
          images,
          category: p.category ? { id: p.category.id, name: p.category.name, slug: p.category.slug } : null,
          attributes: attrs,
          inStock: available > 0,
          // Coarse level only: exact stock numbers stay private.
          stock: available <= 0 ? 'out' : p.inventory && available <= p.inventory.lowStockThreshold ? 'low' : 'in',
          createdAt: p.createdAt.toISOString(),
        };
      });
      const cats = await db.category.findMany({ orderBy: { name: 'asc' } });
      categories = cats.map((c) => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        description: c.description,
        count: products.filter((p) => p.category?.id === c.id).length,
      }));
    }

    return {
      websiteId: website.id,
      apiUrl: this.config.API_URL,
      products,
      categories,
      config: { ...settings, theme: settings.theme ?? {}, templateId: website.templateId, content },
    };
  }
}
