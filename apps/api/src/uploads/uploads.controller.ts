import { Body, Controller, Delete, Get, HttpCode, Param, Post, UploadedFile, UseInterceptors } from '@nestjs/common';
import { RATE_LIMIT_PRESETS } from '@website-platform/templates';
import { FileInterceptor } from '@nestjs/platform-express';
import { Throttle } from '@nestjs/throttler';
import { z } from 'zod';
import type { AuthenticatedUser } from '@website-platform/types';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe';
import { OwnedResource } from '../tenancy/owned-resource.decorator';
import { UploadsService, type MediaDto } from './uploads.service';

const bodySchema = z
  .object({ productId: z.string().min(1).max(40).optional(), altText: z.string().trim().max(300).optional() })
  .strict();

@Controller('uploads')
@Roles('TENANT_OWNER', 'TENANT_ADMIN')
export class UploadsController {
  constructor(private readonly uploads: UploadsService) {}

  @Get()
  list(@CurrentUser() user: AuthenticatedUser): Promise<MediaDto[]> {
    return this.uploads.list(user.tenantId);
  }

  @Post()
  @Throttle({ default: { limit: RATE_LIMIT_PRESETS.upload, ttl: 60_000 } })
  @UseInterceptors(FileInterceptor('file'))
  upload(
    @CurrentUser() user: AuthenticatedUser,
    @UploadedFile() file: Express.Multer.File | undefined,
    @Body(new ZodValidationPipe(bodySchema)) body: z.infer<typeof bodySchema>,
  ): Promise<MediaDto> {
    return this.uploads.uploadImage(user.tenantId, file, body);
  }

  @Delete(':id')
  @HttpCode(204)
  @OwnedResource('media', 'id')
  remove(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string): Promise<void> {
    return this.uploads.remove(user.tenantId, id);
  }
}
