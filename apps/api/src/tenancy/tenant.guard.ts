import { CanActivate, ExecutionContext, Injectable, NotFoundException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import type { AuthenticatedUser } from '@website-platform/types';
import { PrismaService } from '../prisma/prisma.service';
import { OWNED_RESOURCE_KEY, type OwnedResourceMeta } from './owned-resource.decorator';

/**
 * Third step of the request flow (docs/ARCHITECTURE.md): the tenant comes from the verified
 * token (AuthGuard), and every id in the URL that @OwnedResource names must belong to that
 * tenant. Controllers therefore never run for another tenant's records.
 *
 * This is defence in depth: repositories additionally use PrismaService.forTenant(), which pins
 * every query to the tenant even if a guard annotation is forgotten.
 */
@Injectable()
export class TenantGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const checks = this.reflector.getAllAndMerge<OwnedResourceMeta[]>(OWNED_RESOURCE_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!checks?.length) return true;

    const req = context.switchToHttp().getRequest<Request & { user?: AuthenticatedUser }>();
    const tenantId = req.user?.tenantId;
    if (!tenantId) throw new NotFoundException(); // a non-public route reached without identity: fail closed

    for (const { model, param } of checks) {
      const id = req.params[param];
      if (typeof id !== 'string' || !(await this.owns(model, id, tenantId))) {
        throw new NotFoundException('Resource not found');
      }
    }
    return true;
  }

  private async owns(model: OwnedResourceMeta['model'], id: string, tenantId: string): Promise<boolean> {
    const where = { id, tenantId };
    const db = this.prisma.forTenant(tenantId);
    switch (model) {
      case 'website':
        return (await db.website.count({ where })) > 0;
      case 'page':
        return (await db.page.count({ where })) > 0;
      case 'product':
        return (await db.product.count({ where })) > 0;
      case 'category':
        return (await db.category.count({ where })) > 0;
      case 'media':
        return (await db.media.count({ where })) > 0;
      case 'order':
        return (await db.order.count({ where })) > 0;
      case 'importJob':
        return (await db.importJob.count({ where })) > 0;
      case 'deployment':
        return (await db.deployment.count({ where })) > 0;
    }
  }
}
