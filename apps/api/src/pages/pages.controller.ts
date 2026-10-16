import { Body, Controller, Get, Param, Patch } from '@nestjs/common';
import type { ContentUpdate } from '@website-platform/template-contract';
import type { AuthenticatedUser } from '@website-platform/types';
import { contentPatchSchema } from '@website-platform/validation';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe';
import { OwnedResource } from '../tenancy/owned-resource.decorator';
import { PagesService, type PageDetailDto, type PageSummaryDto } from './pages.service';

@Controller('websites/:websiteId/pages')
@OwnedResource('website', 'websiteId')
export class PagesController {
  constructor(private readonly pages: PagesService) {}

  @Get()
  list(@CurrentUser() user: AuthenticatedUser, @Param('websiteId') websiteId: string): Promise<PageSummaryDto[]> {
    return this.pages.list(user.tenantId, websiteId);
  }

  @Get(':pageId')
  @OwnedResource('page', 'pageId')
  get(
    @CurrentUser() user: AuthenticatedUser,
    @Param('websiteId') websiteId: string,
    @Param('pageId') pageId: string,
  ): Promise<PageDetailDto> {
    return this.pages.get(user.tenantId, websiteId, pageId);
  }

  @Patch(':pageId/content')
  @Roles('TENANT_OWNER', 'TENANT_ADMIN', 'TENANT_EDITOR')
  @OwnedResource('page', 'pageId')
  updateContent(
    @CurrentUser() user: AuthenticatedUser,
    @Param('websiteId') websiteId: string,
    @Param('pageId') pageId: string,
    @Body(new ZodValidationPipe(contentPatchSchema)) updates: ContentUpdate[],
  ): Promise<PageDetailDto> {
    return this.pages.applyUpdates(user.tenantId, websiteId, pageId, updates);
  }
}
