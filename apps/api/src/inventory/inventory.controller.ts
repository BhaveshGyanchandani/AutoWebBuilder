import { Body, Controller, Get, Param, Patch, Query } from '@nestjs/common';
import type { AuthenticatedUser } from '@website-platform/types';
import {
  adjustInventorySchema,
  listInventoryQuery,
  type AdjustInventoryInput,
  type ListInventoryQuery,
} from '@website-platform/validation';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe';
import { OwnedResource } from '../tenancy/owned-resource.decorator';
import { InventoryService, type InventoryDto } from './inventory.service';

@Controller('inventory')
export class InventoryController {
  constructor(private readonly inventory: InventoryService) {}

  @Get()
  list(@CurrentUser() u: AuthenticatedUser, @Query(new ZodValidationPipe(listInventoryQuery)) q: ListInventoryQuery) {
    return this.inventory.list(u.tenantId, q);
  }

  @Patch(':productId')
  @Roles('TENANT_OWNER', 'TENANT_ADMIN')
  @OwnedResource('product', 'productId')
  adjust(
    @CurrentUser() u: AuthenticatedUser,
    @Param('productId') productId: string,
    @Body(new ZodValidationPipe(adjustInventorySchema)) body: AdjustInventoryInput,
  ): Promise<InventoryDto> {
    return this.inventory.adjust(u.tenantId, productId, body);
  }
}
