import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, type Category } from '@website-platform/database';
import type { CategoryInput } from '@website-platform/validation';
import { pickFreeSlug, slugify } from '../common/slug';
import { PrismaService } from '../prisma/prisma.service';

export interface CategoryDto {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  productCount?: number;
}

const toDto = (c: Category & { _count?: { products: number } }): CategoryDto => ({
  id: c.id,
  name: c.name,
  slug: c.slug,
  description: c.description,
  ...(c._count ? { productCount: c._count.products } : {}),
});

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  async list(tenantId: string): Promise<CategoryDto[]> {
    const rows = await this.prisma.forTenant(tenantId).category.findMany({
      orderBy: { name: 'asc' },
      include: { _count: { select: { products: true } } },
    });
    return rows.map(toDto);
  }

  async create(tenantId: string, input: CategoryInput): Promise<CategoryDto> {
    const db = this.prisma.forTenant(tenantId);
    const base = slugify(input.name);
    const taken = new Set(
      (await db.category.findMany({ where: { slug: { startsWith: base } }, select: { slug: true } })).map((c) => c.slug),
    );
    try {
      return toDto(
        await db.category.create({
          data: { tenantId, name: input.name, description: input.description ?? null, slug: pickFreeSlug(base, taken) },
        }),
      );
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
        throw new ConflictException('Category already exists');
      }
      throw e;
    }
  }

  async update(tenantId: string, id: string, input: Partial<CategoryInput>): Promise<CategoryDto> {
    const db = this.prisma.forTenant(tenantId);
    if (!(await db.category.findUnique({ where: { id } }))) throw new NotFoundException('Category not found');
    return toDto(await db.category.update({ where: { id }, data: { name: input.name, description: input.description } }));
  }

  /** Products in the category are kept and become uncategorised. */
  async remove(tenantId: string, id: string): Promise<void> {
    const db = this.prisma.forTenant(tenantId);
    if (!(await db.category.findUnique({ where: { id } }))) throw new NotFoundException('Category not found');
    await db.$transaction(async (tx) => {
      await tx.product.updateMany({ where: { categoryId: id }, data: { categoryId: null } });
      await tx.category.delete({ where: { id } });
    });
  }
}
