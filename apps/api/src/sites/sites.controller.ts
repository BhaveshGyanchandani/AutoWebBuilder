import { Controller, Get, HttpCode, Inject, Param, Post, Query, UnauthorizedException } from '@nestjs/common';
import { SkipThrottle } from '@nestjs/throttler';
import type { AuthenticatedUser } from '@website-platform/types';
import type { SiteData } from '@website-platform/templates';
import { TokenService } from '../auth/token.service';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Public } from '../common/decorators/public.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { APP_CONFIG } from '../config/config.module';
import type { AppConfig } from '../config/env';
import { OwnedResource } from '../tenancy/owned-resource.decorator';
import { SiteSnapshotService } from './site-snapshot.service';

@Controller()
export class SitesController {
  constructor(
    private readonly snapshots: SiteSnapshotService,
    private readonly tokens: TokenService,
    @Inject(APP_CONFIG) private readonly config: AppConfig,
  ) {}

  /** Issues a short-lived, single-website, read-only preview link for the website-runtime app. */
  @Post('websites/:id/preview')
  @HttpCode(200)
  @Roles('TENANT_OWNER', 'TENANT_ADMIN', 'TENANT_EDITOR')
  @OwnedResource('website', 'id')
  async preview(@CurrentUser() u: AuthenticatedUser, @Param('id') id: string) {
    const token = await this.tokens.signPreview(id, u.tenantId, this.config.PREVIEW_TOKEN_TTL_SECONDS);
    const base = this.config.RUNTIME_URL.replace(/\/$/, '');
    // The token travels in the PATH so every page, asset and link inside the preview keeps working.
    return { url: `${base}/preview/${encodeURIComponent(id)}/${encodeURIComponent(token)}/`, expiresIn: this.config.PREVIEW_TOKEN_TTL_SECONDS };
  }

  /** Called server-to-server by website-runtime. The signed token IS the authorization. */
  @Public()
  @SkipThrottle()
  @Get('public/preview/:websiteId')
  async publicPreview(@Param('websiteId') websiteId: string, @Query('token') token?: string): Promise<SiteData> {
    const claims = token ? await this.tokens.verifyPreview(token) : null;
    if (!claims || claims.websiteId !== websiteId) throw new UnauthorizedException('Invalid or expired preview link');
    return this.snapshots.build(claims.tenantId, websiteId);
  }
}
