import { Body, Controller, HttpCode, Param, Post } from '@nestjs/common';
import { RATE_LIMIT_PRESETS } from '@website-platform/templates';
import { Throttle } from '@nestjs/throttler';
import { checkoutSchema, type CheckoutInput } from '@website-platform/validation';
import { Public } from '../common/decorators/public.decorator';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe';
import { StorefrontService } from './storefront.service';

@Controller('public/sites/:websiteId')
export class StorefrontController {
  constructor(private readonly storefront: StorefrontService) {}

  @Public()
  @Post('orders')
  @HttpCode(201)
  @Throttle({ default: { limit: () => Number(process.env.RATE_LIMIT_CHECKOUT_PER_MIN) || RATE_LIMIT_PRESETS.checkout, ttl: 60_000 } })
  checkout(@Param('websiteId') websiteId: string, @Body(new ZodValidationPipe(checkoutSchema)) body: CheckoutInput) {
    return this.storefront.checkout(websiteId, body);
  }
}
