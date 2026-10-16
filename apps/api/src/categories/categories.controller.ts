import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post } from '@nestjs/common';
import type { AuthenticatedUser } from '@website-platform/types';
import { categorySchema, updateCategorySchema, type CategoryInput } from '@website-platform/validation';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe';
import { OwnedResource } from '../tenancy/owned-resource.decorator';
import { CategoriesService, type CategoryDto } from './categories.service';

@Controller('categories')
export class CategoriesController {
  constructor(private readonly categories: CategoriesService) {}

  @Get()
  list(@CurrentUser() u: AuthenticatedUser): Promise<CategoryDto[]> {
    return this.categories.list(u.tenantId);
  }

  @Post()
  @Roles('TENANT_OWNER', 'TENANT_ADMIN')
  create(
    @CurrentUser() u: AuthenticatedUser,
    @Body(new ZodValidationPipe(categorySchema)) body: CategoryInput,
  ): Promise<CategoryDto> {
    return this.categories.create(u.tenantId, body);
  }

  @Patch(':id')
  @Roles('TENANT_OWNER', 'TENANT_ADMIN')
  @OwnedResource('category', 'id')
  update(
    @CurrentUser() u: AuthenticatedUser,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(updateCategorySchema)) body: Partial<CategoryInput>,
  ): Promise<CategoryDto> {
    return this.categories.update(u.tenantId, id, body);
  }

  @Delete(':id')
  @HttpCode(204)
  @Roles('TENANT_OWNER', 'TENANT_ADMIN')
  @OwnedResource('category', 'id')
  remove(@CurrentUser() u: AuthenticatedUser, @Param('id') id: string): Promise<void> {
    return this.categories.remove(u.tenantId, id);
  }
}
