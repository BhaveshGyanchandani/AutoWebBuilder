import { Controller, Get, HttpCode, Param, Post } from '@nestjs/common';
import { RATE_LIMIT_PRESETS } from '@website-platform/templates';
import { Throttle } from '@nestjs/throttler';
import type { AuthenticatedUser } from '@website-platform/types';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { OwnedResource } from '../tenancy/owned-resource.decorator';
import { DeploymentsService, type DeploymentDto } from './deployments.service';

@Controller()
export class DeploymentsController {
  constructor(private readonly deployments: DeploymentsService) {}

  @Post('websites/:id/deploy')
  @HttpCode(202)
  @Throttle({ default: { limit: () => Number(process.env.RATE_LIMIT_DEPLOY_PER_MIN) || RATE_LIMIT_PRESETS.deploy, ttl: 60_000 } })
  @Roles('TENANT_OWNER', 'TENANT_ADMIN')
  @OwnedResource('website', 'id')
  deploy(@CurrentUser() u: AuthenticatedUser, @Param('id') id: string): Promise<DeploymentDto> {
    return this.deployments.start(u.tenantId, id);
  }

  @Get('deployments/:id')
  @OwnedResource('deployment', 'id')
  get(@CurrentUser() u: AuthenticatedUser, @Param('id') id: string): Promise<DeploymentDto> {
    return this.deployments.get(u.tenantId, id);
  }

  @Get('websites/:id/deployments')
  @OwnedResource('website', 'id')
  list(@CurrentUser() u: AuthenticatedUser, @Param('id') id: string): Promise<DeploymentDto[]> {
    return this.deployments.listForWebsite(u.tenantId, id);
  }
}
