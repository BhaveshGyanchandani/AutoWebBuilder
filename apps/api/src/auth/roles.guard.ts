import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { AuthenticatedUser, UserRole } from '@website-platform/types';
import { ROLES_KEY } from '../common/decorators/roles.decorator';

/** Enforces @Roles(...). Runs after AuthGuard; routes without @Roles allow any authenticated user. */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<UserRole[] | undefined>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!required?.length) return true;

    const user = context.switchToHttp().getRequest<{ user?: AuthenticatedUser }>().user;
    // The platform admin can also run shops in its own tenant; tenant scoping still applies.
    const allowed = user?.role === 'PLATFORM_ADMIN' ? required.some((r) => r === 'PLATFORM_ADMIN' || r === 'TENANT_OWNER') : !!user && required.includes(user.role);
    if (!allowed) {
      throw new ForbiddenException('Insufficient permissions');
    }
    return true;
  }
}
