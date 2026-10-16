import { Body, Controller, Get, Param, Patch, Query } from '@nestjs/common';
import type { AuthenticatedUser } from '@website-platform/types';
import {
  listOrdersQuery,
  pageQuery,
  updateOrderStatusSchema,
  type ListOrdersQuery,
  type PageQuery,
} from '@website-platform/validation';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe';
import { PrismaService } from '../prisma/prisma.service';
import { OwnedResource } from '../tenancy/owned-resource.decorator';
import { OrdersService, type OrderDto } from './orders.service';

@Controller()
export class OrdersController {
  constructor(
    private readonly orders: OrdersService,
    private readonly prisma: PrismaService,
  ) {}

  @Get('orders')
  list(@CurrentUser() u: AuthenticatedUser, @Query(new ZodValidationPipe(listOrdersQuery)) q: ListOrdersQuery) {
    return this.orders.list(u.tenantId, q);
  }

  @Get('orders/:id')
  @OwnedResource('order', 'id')
  get(@CurrentUser() u: AuthenticatedUser, @Param('id') id: string): Promise<OrderDto> {
    return this.orders.get(u.tenantId, id);
  }

  @Patch('orders/:id/status')
  @Roles('TENANT_OWNER', 'TENANT_ADMIN')
  @OwnedResource('order', 'id')
  updateStatus(
    @CurrentUser() u: AuthenticatedUser,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(updateOrderStatusSchema)) body: { status: OrderDto['status'] },
  ): Promise<OrderDto> {
    return this.orders.updateStatus(u.tenantId, id, body.status);
  }

  @Get('customers')
  async customers(@CurrentUser() u: AuthenticatedUser, @Query(new ZodValidationPipe(pageQuery)) q: PageQuery) {
    const db = this.prisma.forTenant(u.tenantId);
    const [total, rows] = await Promise.all([
      db.customer.count(),
      db.customer.findMany({
        orderBy: { createdAt: 'desc' }, skip: (q.page - 1) * q.pageSize, take: q.pageSize,
        include: { _count: { select: { orders: true } } },
      }),
    ]);
    return {
      items: rows.map((c) => ({ id: c.id, name: c.name, email: c.email, phone: c.phone, orderCount: c._count.orders, createdAt: c.createdAt })),
      total, page: q.page, pageSize: q.pageSize,
    };
  }
}
