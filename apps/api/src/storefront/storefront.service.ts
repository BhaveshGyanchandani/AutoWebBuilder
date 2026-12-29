import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import type { WebsiteSettings } from '@website-platform/template-contract';
import type { CheckoutInput } from '@website-platform/validation';
import { PrismaService } from '../prisma/prisma.service';

/**
 * Public (unauthenticated) storefront API used by published sites. The tenant is derived from
 * the website record, never from the caller, and prices always come from the database.
 *
 * Payments: docs/DECISIONS.md 019 is still open (merchant of record vs tenant gateway). Until it
 * is decided, checkout creates a PENDING order ("pay on delivery / invoice") and reserves stock.
 */
@Injectable()
export class StorefrontService {
  constructor(private readonly prisma: PrismaService) {}

  async checkout(websiteId: string, input: CheckoutInput): Promise<{ orderId: string; status: string; total: string; currency: string }> {
    // The master directory is how the owner is discovered; everything after reads only their data.
    const entry = await this.prisma.siteDirectory.findUnique({ where: { websiteId } });
    if (!entry) throw new NotFoundException('Store not found');
    const tenantId = entry.tenantId;
    const db = this.prisma.forTenant(tenantId);
    const website = await db.website.findUnique({ where: { id: websiteId } });
    if (!website || website.status !== 'PUBLISHED') throw new NotFoundException('Store not found');
    const currency = (website.configuration as unknown as WebsiteSettings).currency ?? 'USD';

    // Merge duplicate lines for the same product.
    const wanted = new Map<string, number>();
    for (const i of input.items) wanted.set(i.productId, (wanted.get(i.productId) ?? 0) + i.quantity);

    const products = await db.product.findMany({ where: { id: { in: [...wanted.keys()] }, status: 'ACTIVE' } });
    if (products.length !== wanted.size) {
      throw new BadRequestException({ message: 'Some products are unavailable', details: [{ path: 'items', message: 'Unknown or inactive product' }] });
    }

    return db.$transaction(async (tx) => {
      let subtotalCents = 0;
      const lines = products.map((p) => {
        const quantity = wanted.get(p.id)!;
        const unit = p.discountPrice ?? p.price;
        const totalCents = Math.round(Number(unit.toFixed(2)) * 100) * quantity;
        subtotalCents += totalCents;
        return { p, quantity, unit: unit.toFixed(2), total: (totalCents / 100).toFixed(2) };
      });

      for (const l of lines) {
        // Guarded reservation: only succeeds if enough unreserved stock remains (no overselling under concurrency).
        const reserved = await tx.$executeRaw`
          UPDATE "inventory" SET "reservedQuantity" = "reservedQuantity" + ${l.quantity}, "updatedAt" = NOW()
          WHERE "productId" = ${l.p.id} AND "tenantId" = ${tenantId}
            AND "quantity" - "reservedQuantity" >= ${l.quantity}`;
        if (reserved !== 1) throw new ConflictException(`"${l.p.name}" does not have enough stock`);
      }

      const customer = await tx.customer.upsert({
        where: { tenantId_email: { tenantId, email: input.customer.email } },
        create: { tenantId, name: input.customer.name, email: input.customer.email, phone: input.customer.phone ?? null },
        update: { name: input.customer.name, ...(input.customer.phone ? { phone: input.customer.phone } : {}) },
      });
      const subtotal = (subtotalCents / 100).toFixed(2);
      const order = await tx.order.create({
        data: {
          tenantId, customerId: customer.id, subtotal, total: subtotal, currency,
          shippingAddress: input.shippingAddress, notes: input.notes ?? null,
          items: { create: lines.map((l) => ({ productId: l.p.id, productName: l.p.name, quantity: l.quantity, unitPrice: l.unit, total: l.total })) },
        },
      });
      return { orderId: order.id, status: order.status, total: subtotal, currency };
    });
  }
}
