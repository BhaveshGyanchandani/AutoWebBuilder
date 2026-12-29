import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post } from '@nestjs/common';
import type { AuthenticatedUser } from '@website-platform/types';
import {
  createWebsiteSchema,
  updateWebsiteSchema,
  type CreateWebsiteInput,
  type UpdateWebsiteInput,
} from '@website-platform/validation';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe';
import { OwnedResource } from '../tenancy/owned-resource.decorator';
import { WebsitesService, type WebsiteDetailDto, type WebsiteDto } from './websites.service';

@Controller('websites')
export class WebsitesController {
  constructor(private readonly websites: WebsitesService) {}

  @Post()
  @Roles('TENANT_OWNER', 'TENANT_ADMIN')
  create(
    @CurrentUser() user: AuthenticatedUser,
    @Body(new ZodValidationPipe(createWebsiteSchema)) body: CreateWebsiteInput,
  ): Promise<WebsiteDetailDto> {
    // The admin keeps one shop per design, so the per-account cap does not apply to it.
    return this.websites.create(user.tenantId, body, user.role === 'PLATFORM_ADMIN');
  }

  @Get()
  list(@CurrentUser() user: AuthenticatedUser): Promise<WebsiteDto[]> {
    return this.websites.list(user.tenantId);
  }

  @Get(':id')
  @OwnedResource('website', 'id')
  get(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string): Promise<WebsiteDetailDto> {
    return this.websites.get(user.tenantId, id);
  }

  @Patch(':id')
  @Roles('TENANT_OWNER', 'TENANT_ADMIN')
  @OwnedResource('website', 'id')
  update(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(updateWebsiteSchema)) body: UpdateWebsiteInput,
  ): Promise<WebsiteDto> {
    return this.websites.update(user.tenantId, id, body);
  }

  @Delete(':id')
  @HttpCode(204)
  @Roles('TENANT_OWNER', 'TENANT_ADMIN')
  @OwnedResource('website', 'id')
  remove(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string): Promise<void> {
    return this.websites.remove(user.tenantId, id);
  }
}
