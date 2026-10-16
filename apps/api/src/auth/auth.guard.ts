import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import type { AuthenticatedUser } from '@website-platform/types';
import { IS_PUBLIC_KEY } from '../common/decorators/public.decorator';
import { TokenService } from './token.service';

/**
 * Global guard: every route requires a valid access token unless marked @Public().
 * Identity (userId / tenantId / role) comes ONLY from the verified token claims.
 */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly tokens: TokenService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const req = context.switchToHttp().getRequest<Request & { user?: AuthenticatedUser }>();
    const [scheme, token] = (req.headers.authorization ?? '').split(' ');
    if (scheme?.toLowerCase() !== 'bearer' || !token) {
      throw new UnauthorizedException('Missing access token');
    }
    const user = await this.tokens.verifyAccess(token);
    if (!user) throw new UnauthorizedException('Invalid or expired access token');

    req.user = user;
    return true;
  }
}
