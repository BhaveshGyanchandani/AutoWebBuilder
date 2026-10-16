import { Inject, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { createHash, randomBytes } from 'node:crypto';
import { USER_ROLES, type AccessTokenClaims, type AuthenticatedUser } from '@website-platform/types';
import { APP_CONFIG } from '../config/config.module';
import type { AppConfig } from '../config/env';

@Injectable()
export class TokenService {
  constructor(
    private readonly jwt: JwtService,
    @Inject(APP_CONFIG) private readonly config: AppConfig,
  ) {}

  get accessTtlSeconds(): number {
    return this.config.JWT_ACCESS_EXPIRES_IN_SECONDS;
  }

  signAccess(user: AuthenticatedUser): Promise<string> {
    const claims: AccessTokenClaims = { sub: user.userId, tenantId: user.tenantId, role: user.role };
    return this.jwt.signAsync(claims, {
      secret: this.config.JWT_ACCESS_SECRET,
      algorithm: 'HS256',
      expiresIn: this.accessTtlSeconds,
    });
  }

  /** Returns the identity inside a valid access token, or null for anything else. */
  async verifyAccess(token: string): Promise<AuthenticatedUser | null> {
    try {
      const claims = await this.jwt.verifyAsync<Partial<AccessTokenClaims>>(token, {
        secret: this.config.JWT_ACCESS_SECRET,
        algorithms: ['HS256'], // pin the algorithm: never accept "none" or a key-confusion swap
      });
      if (
        typeof claims.sub !== 'string' ||
        typeof claims.tenantId !== 'string' ||
        !USER_ROLES.includes(claims.role as AccessTokenClaims['role'])
      ) {
        return null;
      }
      return { userId: claims.sub, tenantId: claims.tenantId, role: claims.role as AccessTokenClaims['role'] };
    } catch {
      return null;
    }
  }

  /** Read-only link for the website-runtime preview. Audience-bound so it can never act as an access token. */
  signPreview(websiteId: string, tenantId: string, ttlSeconds: number): Promise<string> {
    return this.jwt.signAsync(
      { sub: websiteId, tenantId },
      { secret: this.config.JWT_ACCESS_SECRET, algorithm: 'HS256', expiresIn: ttlSeconds, audience: 'preview' },
    );
  }

  async verifyPreview(token: string): Promise<{ websiteId: string; tenantId: string } | null> {
    try {
      const c = await this.jwt.verifyAsync<{ sub?: string; tenantId?: string }>(token, {
        secret: this.config.JWT_ACCESS_SECRET,
        algorithms: ['HS256'],
        audience: 'preview',
      });
      return typeof c.sub === 'string' && typeof c.tenantId === 'string' ? { websiteId: c.sub, tenantId: c.tenantId } : null;
    } catch {
      return null;
    }
  }

  /** Opaque 256-bit random refresh token. Only its SHA-256 is stored, so a DB leak can't be replayed. */
  newRefreshToken(): { raw: string; hash: string } {
    const raw = randomBytes(32).toString('base64url');
    return { raw, hash: this.hashRefreshToken(raw) };
  }

  hashRefreshToken(raw: string): string {
    return createHash('sha256').update(raw).digest('hex');
  }
}
