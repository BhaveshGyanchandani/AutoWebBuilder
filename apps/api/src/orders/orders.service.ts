import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import type { Customer, Order, OrderItem } from '@website-platform/database';
import {
  ORDER_TRANSITIONS,
  type ListOrdersQuery,
  type OrderStatusName,
} from '@website-platform/validation';
import { PrismaService } from '../prisma/prisma.service';

export interface OrderDto {
  id: string;
  status: OrderStatusName;
  subtotal: string;
  discount: string;
  tax: string;
  shipping: string;
  total: string;
  currency: string;
  customer: { id: string; name: string; email: string; phone: string | null };
  items: Array<{ id: string; productId: string; productName: string; quantity: number; unitPrice: string; total: string }>;
  shippingAddress: unknown;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
}

type Full = Order & { customer: Customer; items: OrderItem[] };

export const toOrderDto = (o: Full): OrderDto => ({
  id: o.id,
  status: o.status,
  subtotal: o.subtotal.toFixed(2),
  discount: o.discount.toFixed(2),
  tax: o.tax.toFixed(2),
  shipping: o.shipping.toFixed(2),
  total: o.total.toFixed(2),
  currency: o.currency,
  customer: { id: o.customer.id, name: o.customer.name, email: o.customer.email, phone: o.customer.phone },
  items: o.items.map((i) => ({
    id: i.id, productId: i.productId, productName: i.productName, quantity: i.quantity,
    unitPrice: i.unitPrice.toFixed(2), total: i.total.toFixed(2),
  })),
  shippingAddress: o.shippingAddress,
  notes: o.notes,
  createdAt: o.createdAt,
  updatedAt: o.updatedAt,
});

const include = { customer: true, items: true } as const;

@Injectable()
export class OrdersService {
  constructor(private readonly prisma: PrismaService) {}

  async list(tenantId: string, q: ListOrdersQuery) {
    const db = this.prisma.forTenant(tenantId);
    const where = q.status ? { status: q.status } : {};
    const [total, rows] = await Promise.all([
      db.order.count({ where }),
      db.order.findMany({ where, include, orderBy: { createdAt: 'desc' }, skip: (q.page - 1) * q.pageSize, take: q.pageSize }),
    ]);
    return { items: rows.map(toOrderDto), total, page: q.page, pageSize: q.pageSize };
  }

  async get(tenantId: string, id: string): Promise<OrderDto> {
    const o = await this.prisma.forTenant(tenantId).order.findUnique({ where: { id }, include });
    if (!o) throw new NotFoundException('Order not found');
    return toOrderDto(o);
  }

  /**
   * Status machine + inventory side effects, in one transaction:
   *   -> CANCELLED  releases the reserved stock
   *   -> SHIPPED    deducts the stock from the shelf and from the reservation
   */
  async updateStatus(tenantId: string, id: string, to: OrderStatusName): Promise<OrderDto> {
    const db = this.prisma.forTenant(tenantId);
    const order = await db.order.findUnique({ where: { id }, include: { items: true } });
    if (!order) throw new NotFoundException('Order not found');
    const from = order.status as OrderStatusName;
    if (!ORDER_TRANSITIONS[from].includes(to)) {
      throw new ConflictException(`An order that is ${from} cannot become ${to}`);
    }

    await db.$transaction(async (tx) => {
      // Compare-and-set on the current status so two admins can't both apply the same transition.
      const { count } = await tx.order.updateMany({ where: { id, status: from }, data: { status: to } });
      if (count !== 1) throw new ConflictException('The order was changed by someone else; reload and retry');

      for (const item of order.items) {
        if (to === 'CANCELLED') {
          await tx.$executeRaw`UPDATE "inventory" SET "reservedQuantity" = GREATEST("reservedQuantity" - ${item.quantity}, 0), "updatedAt" = NOW()
            WHERE "productId" = ${item.productId} AND "tenantId" = ${tenantId}`;
        } else if (to === 'SHIPPED') {
          await tx.$executeRaw`UPDATE "inventory" SET "quantity" = GREATEST("quantity" - ${item.quantity}, 0),
            "reservedQuantity" = GREATEST("reservedQuantity" - ${item.quantity}, 0), "updatedAt" = NOW()
            WHERE "productId" = ${item.productId} AND "tenantId" = ${tenantId}`;
        }
      }
    });
    return this.get(tenantId, id);
  }
}
