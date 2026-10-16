import { Controller, Get } from '@nestjs/common';
import type { WebsiteSettings } from '@website-platform/template-contract';
import type { AuthenticatedUser } from '@website-platform/types';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { PrismaService } from '../prisma/prisma.service';
import { toOrderDto } from '../orders/orders.service';

/** Statuses that count as earned revenue (a PENDING order is not paid/confirmed yet; CANCELLED never is). */
const REVENUE_STATUSES = ['CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED'] as const;

/** docs/ADMIN.md "Dashboard": every number is computed from the caller's tenant; nothing is placeholder data. */
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('summary')
  async summary(@CurrentUser() u: AuthenticatedUser) {
    const db = this.prisma.forTenant(u.tenantId);
    const [revenue, byStatus, products, activeProducts, inventory, recent, website] = await Promise.all([
      db.order.aggregate({ where: { status: { in: [...REVENUE_STATUSES] } }, _sum: { total: true } }),
      db.order.groupBy({ by: ['status'], _count: { _all: true } }),
      db.product.count(),
      db.product.count({ where: { status: 'ACTIVE' } }),
      db.inventory.findMany({ select: { quantity: true, reservedQuantity: true, lowStockThreshold: true } }),
      db.order.findMany({ orderBy: { createdAt: 'desc' }, take: 5, include: { customer: true, items: true } }),
      db.website.findFirst({ orderBy: { createdAt: 'desc' } }),
    ]);

    const deployment = website
      ? await db.deployment.findFirst({ where: { websiteId: website.id }, orderBy: { createdAt: 'desc' } })
      : null;
    const live = website
      ? await db.deployment.findFirst({ where: { websiteId: website.id, status: 'LIVE' }, orderBy: { createdAt: 'desc' } })
      : null;
    const statusCounts = Object.fromEntries(byStatus.map((s) => [s.status, s._count._all]));

    return {
      revenue: {
        total: (revenue._sum.total ?? 0).toString() === '0' ? '0.00' : revenue._sum.total!.toFixed(2),
        currency: website ? ((website.configuration as unknown as WebsiteSettings).currency ?? 'USD') : 'USD',
      },
      orders: { total: Object.values(statusCounts).reduce((a, b) => a + b, 0), byStatus: statusCounts },
      products: { total: products, active: activeProducts },
      lowStock: inventory.filter((i) => i.quantity - i.reservedQuantity <= i.lowStockThreshold).length,
      recentOrders: recent.map(toOrderDto),
      website: website ? { id: website.id, name: website.name, status: website.status, templateId: website.templateId, subdomain: website.subdomain } : null,
      deployment: deployment
        ? { id: deployment.id, status: deployment.status, errorMessage: deployment.errorMessage, createdAt: deployment.createdAt, liveUrl: live?.deploymentUrl ?? null }
        : null,
    };
  }
}
