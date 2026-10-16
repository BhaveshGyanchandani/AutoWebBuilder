import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, type Inventory, type Media, type Product } from '@website-platform/database';
import type { CreateProductInput, ListProductsQuery, UpdateProductInput } from '@website-platform/validation';
import { pickFreeSlug, slugify } from '../common/slug';
import { PrismaService } from '../prisma/prisma.service';
import { StorageService } from '../storage/storage.service';
import { toMediaDto, type MediaDto } from '../uploads/uploads.service';

export interface ProductDto {
  id: string;
  name: string;
  slug: string;
  sku: string;
  description: string | null;
  price: string;
  discountPrice: string | null;
  status: string;
  categoryId: string | null;
  attributes: unknown;
  stock: { quantity: number; reserved: number; available: number; lowStockThreshold: number } | null;
  images: MediaDto[];
  createdAt: Date;
  updatedAt: Date;
}

type Full = Product & { inventory: Inventory | null; media: Media[] };
const include = { inventory: true, media: { orderBy: { sortOrder: 'asc' as const } } };

export const toProductDto = (p: Full): ProductDto => ({
  id: p.id,
  name: p.name,
  slug: p.slug,
  sku: p.sku,
  description: p.description,
  price: p.price.toFixed(2),
  discountPrice: p.discountPrice ? p.discountPrice.toFixed(2) : null,
  status: p.status,
  categoryId: p.categoryId,
  attributes: p.attributes,
  stock: p.inventory
    ? {
        quantity: p.inventory.quantity,
        reserved: p.inventory.reservedQuantity,
        available: p.inventory.quantity - p.inventory.reservedQuantity,
        lowStockThreshold: p.inventory.lowStockThreshold,
      }
    : null,
  images: p.media.map(toMediaDto),
  createdAt: p.createdAt,
  updatedAt: p.updatedAt,
});

const isUnique = (e: unknown) => e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002';
const invalid = (path: string, message: string) =>
  new BadRequestException({ message: 'Validation failed', details: [{ path, message }] });

@Injectable()
export class ProductsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
  ) {}

  async list(tenantId: string, q: ListProductsQuery) {
    const db = this.prisma.forTenant(tenantId);
    const where: Prisma.ProductWhereInput = {
      ...(q.status ? { status: q.status } : {}),
      ...(q.categoryId ? { categoryId: q.categoryId } : {}),
      ...(q.search
        ? { OR: [{ name: { contains: q.search, mode: 'insensitive' } }, { sku: { contains: q.search, mode: 'insensitive' } }] }
        : {}),
    };
    const [total, rows] = await Promise.all([
      db.product.count({ where }),
      db.product.findMany({ where, include, orderBy: { createdAt: 'desc' }, skip: (q.page - 1) * q.pageSize, take: q.pageSize }),
    ]);
    return { items: rows.map(toProductDto), total, page: q.page, pageSize: q.pageSize };
  }

  async get(tenantId: string, id: string): Promise<ProductDto> {
    const p = await this.prisma.forTenant(tenantId).product.findUnique({ where: { id }, include });
    if (!p) throw new NotFoundException('Product not found');
    return toProductDto(p);
  }

  async create(tenantId: string, input: CreateProductInput): Promise<ProductDto> {
    const db = this.prisma.forTenant(tenantId);
    await this.assertCategory(tenantId, input.categoryId);
    const base = slugify(input.name);
    const taken = new Set(
      (await db.product.findMany({ where: { slug: { startsWith: base } }, select: { slug: true } })).map((p) => p.slug),
    );
    try {
      const id = await db.$transaction(async (tx) => {
        const product = await tx.product.create({
          data: {
            tenantId,
            name: input.name,
            slug: pickFreeSlug(base, taken),
            sku: input.sku,
            description: input.description ?? null,
            price: input.price,
            discountPrice: input.discountPrice ?? null,
            categoryId: input.categoryId ?? null,
            status: input.status,
            attributes: (input.attributes ?? undefined) as Prisma.InputJsonValue | undefined,
          },
        });
        // Every product gets its Inventory row (BUILD_PLAN Step 10.3).
        await tx.inventory.create({
          data: { tenantId, productId: product.id, quantity: input.stock, lowStockThreshold: input.lowStockThreshold },
        });
        return product.id;
      });
      return this.get(tenantId, id);
    } catch (e) {
      if (isUnique(e)) throw new ConflictException(`SKU "${input.sku}" already exists`);
      throw e;
    }
  }

  async update(tenantId: string, id: string, input: UpdateProductInput): Promise<ProductDto> {
    const db = this.prisma.forTenant(tenantId);
    const current = await db.product.findUnique({ where: { id } });
    if (!current) throw new NotFoundException('Product not found');
    await this.assertCategory(tenantId, input.categoryId);

    const price = input.price ?? current.price.toFixed(2);
    const discount = input.discountPrice === undefined ? (current.discountPrice?.toFixed(2) ?? null) : input.discountPrice;
    if (discount !== null && Number(discount) > Number(price)) {
      throw invalid('discountPrice', 'Discount price cannot exceed price');
    }
    try {
      await db.product.update({
        where: { id },
        data: {
          name: input.name,
          sku: input.sku,
          description: input.description,
          price: input.price,
          discountPrice: input.discountPrice,
          categoryId: input.categoryId,
          status: input.status,
          ...(input.attributes !== undefined
            ? { attributes: (input.attributes ?? Prisma.JsonNull) as Prisma.InputJsonValue }
            : {}),
        },
      });
    } catch (e) {
      if (isUnique(e)) throw new ConflictException(`SKU "${input.sku}" already exists`);
      throw e;
    }
    return this.get(tenantId, id);
  }

  /** Products referenced by orders can't be deleted (order history must stay intact): archive instead. */
  async remove(tenantId: string, id: string): Promise<void> {
    const db = this.prisma.forTenant(tenantId);
    const product = await db.product.findUnique({
      where: { id },
      include: { media: true, _count: { select: { orderItems: true } } },
    });
    if (!product) throw new NotFoundException('Product not found');
    if (product._count.orderItems > 0) throw new ConflictException('This product has orders; archive it instead of deleting');
    await db.product.delete({ where: { id } });
    await Promise.all(product.media.map((m) => this.storage.delete(m.storageKey).catch(() => undefined)));
  }

  private async assertCategory(tenantId: string, categoryId: string | null | undefined): Promise<void> {
    if (!categoryId) return;
    if (!(await this.prisma.forTenant(tenantId).category.findUnique({ where: { id: categoryId } }))) {
      throw invalid('categoryId', 'Unknown category');
    }
  }
}
