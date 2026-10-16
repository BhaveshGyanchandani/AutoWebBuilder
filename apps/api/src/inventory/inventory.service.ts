import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import type { AdjustInventoryInput, ListInventoryQuery } from '@website-platform/validation';
import { PrismaService } from '../prisma/prisma.service';

export interface InventoryDto {
  productId: string;
  name: string;
  sku: string;
  quantity: number;
  reservedQuantity: number;
  available: number;
  lowStockThreshold: number;
  low: boolean;
}

const include = { product: { select: { name: true, sku: true } } } as const;

interface Row {
  productId: string;
  quantity: number;
  reservedQuantity: number;
  lowStockThreshold: number;
  product: { name: string; sku: string };
}

const toDto = (r: Row): InventoryDto => ({
  productId: r.productId,
  name: r.product.name,
  sku: r.product.sku,
  quantity: r.quantity,
  reservedQuantity: r.reservedQuantity,
  available: r.quantity - r.reservedQuantity,
  lowStockThreshold: r.lowStockThreshold,
  low: r.quantity - r.reservedQuantity <= r.lowStockThreshold,
});

@Injectable()
export class InventoryService {
  constructor(private readonly prisma: PrismaService) {}

  async list(tenantId: string, q: ListInventoryQuery) {
    const rows = await this.prisma.forTenant(tenantId).inventory.findMany({ include, orderBy: { product: { name: 'asc' } } });
    // Prisma can't compare two columns, so the low-stock filter runs in memory (inventory per tenant is small).
    const items = rows.map(toDto).filter((i) => !q.lowStockOnly || i.low);
    return {
      items: items.slice((q.page - 1) * q.pageSize, q.page * q.pageSize),
      total: items.length,
      page: q.page,
      pageSize: q.pageSize,
    };
  }

  async adjust(tenantId: string, productId: string, input: AdjustInventoryInput): Promise<InventoryDto> {
    const db = this.prisma.forTenant(tenantId);
    if (!(await db.inventory.findUnique({ where: { productId } }))) throw new NotFoundException('Inventory not found');

    await db.$transaction(async (tx) => {
      if (input.lowStockThreshold !== undefined) {
        await tx.inventory.update({ where: { productId }, data: { lowStockThreshold: input.lowStockThreshold } });
      }
      if (input.set !== undefined) {
        const { count } = await tx.inventory.updateMany({
          where: { productId, reservedQuantity: { lte: input.set } },
          data: { quantity: input.set },
        });
        if (count !== 1) throw new ConflictException('Stock cannot be set below the reserved quantity');
      }
      if (input.adjust !== undefined) {
        // Single guarded UPDATE: atomic under concurrent orders, never drops stock below what is reserved.
        const count = await tx.$executeRaw`
          UPDATE "inventory" SET "quantity" = "quantity" + ${input.adjust}, "updatedAt" = NOW()
          WHERE "productId" = ${productId} AND "tenantId" = ${tenantId}
            AND "quantity" + ${input.adjust} >= "reservedQuantity"`;
        if (count !== 1) throw new ConflictException('Adjustment would take stock below the reserved quantity');
      }
    });

    return toDto(await db.inventory.findUniqueOrThrow({ where: { productId }, include }));
  }
}
