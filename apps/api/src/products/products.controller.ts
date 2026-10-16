import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query } from '@nestjs/common';
import type { AuthenticatedUser } from '@website-platform/types';
import {
  createProductSchema,
  listProductsQuery,
  updateProductSchema,
  type CreateProductInput,
  type ListProductsQuery,
  type UpdateProductInput,
} from '@website-platform/validation';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe';
import { OwnedResource } from '../tenancy/owned-resource.decorator';
import { ProductsService, type ProductDto } from './products.service';

@Controller('products')
export class ProductsController {
  constructor(private readonly products: ProductsService) {}

  @Get()
  list(@CurrentUser() u: AuthenticatedUser, @Query(new ZodValidationPipe(listProductsQuery)) q: ListProductsQuery) {
    return this.products.list(u.tenantId, q);
  }

  @Post()
  @Roles('TENANT_OWNER', 'TENANT_ADMIN')
  create(
    @CurrentUser() u: AuthenticatedUser,
    @Body(new ZodValidationPipe(createProductSchema)) body: CreateProductInput,
  ): Promise<ProductDto> {
    return this.products.create(u.tenantId, body);
  }

  @Get(':id')
  @OwnedResource('product', 'id')
  get(@CurrentUser() u: AuthenticatedUser, @Param('id') id: string): Promise<ProductDto> {
    return this.products.get(u.tenantId, id);
  }

  @Patch(':id')
  @Roles('TENANT_OWNER', 'TENANT_ADMIN')
  @OwnedResource('product', 'id')
  update(
    @CurrentUser() u: AuthenticatedUser,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(updateProductSchema)) body: UpdateProductInput,
  ): Promise<ProductDto> {
    return this.products.update(u.tenantId, id, body);
  }

  @Delete(':id')
  @HttpCode(204)
  @Roles('TENANT_OWNER', 'TENANT_ADMIN')
  @OwnedResource('product', 'id')
  remove(@CurrentUser() u: AuthenticatedUser, @Param('id') id: string): Promise<void> {
    return this.products.remove(u.tenantId, id);
  }
}
