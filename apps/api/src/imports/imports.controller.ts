import { Body, Controller, Get, HttpCode, Param, Post, Query, UploadedFile, UseInterceptors } from '@nestjs/common';
import { RATE_LIMIT_PRESETS } from '@website-platform/templates';
import { FileInterceptor } from '@nestjs/platform-express';
import { Throttle } from '@nestjs/throttler';
import type { AuthenticatedUser } from '@website-platform/types';
import { pageQuery, type PageQuery } from '@website-platform/validation';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe';
import { OwnedResource } from '../tenancy/owned-resource.decorator';
import { ImportsService, type ImportJobDto } from './imports.service';

@Controller()
@Roles('TENANT_OWNER', 'TENANT_ADMIN')
export class ImportsController {
  constructor(private readonly imports: ImportsService) {}

  @Post('products/import')
  @Throttle({ default: { limit: RATE_LIMIT_PRESETS.import, ttl: 60_000 } })
  @UseInterceptors(FileInterceptor('file'))
  upload(@CurrentUser() u: AuthenticatedUser, @UploadedFile() file: Express.Multer.File | undefined) {
    return this.imports.upload(u.tenantId, file);
  }

  @Post('imports/:id/validate')
  @HttpCode(200)
  @OwnedResource('importJob', 'id')
  validate(@CurrentUser() u: AuthenticatedUser, @Param('id') id: string, @Body() body: { mapping?: unknown }) {
    return this.imports.validate(u.tenantId, id, body?.mapping);
  }

  @Post('imports/:id/confirm')
  @HttpCode(200)
  @OwnedResource('importJob', 'id')
  confirm(@CurrentUser() u: AuthenticatedUser, @Param('id') id: string): Promise<ImportJobDto> {
    return this.imports.confirm(u.tenantId, id);
  }

  @Get('imports/:id')
  @OwnedResource('importJob', 'id')
  get(@CurrentUser() u: AuthenticatedUser, @Param('id') id: string): Promise<ImportJobDto> {
    return this.imports.get(u.tenantId, id);
  }

  @Get('imports/:id/errors')
  @OwnedResource('importJob', 'id')
  errors(@CurrentUser() u: AuthenticatedUser, @Param('id') id: string, @Query(new ZodValidationPipe(pageQuery)) q: PageQuery) {
    return this.imports.errors(u.tenantId, id, q.page, q.pageSize);
  }
}
