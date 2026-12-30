import { randomUUID } from 'node:crypto';
import { Module } from '@nestjs/common';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { OwnPicturesInterceptor } from './common/pictures';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { LoggerModule } from 'nestjs-pino';
import { AuthGuard } from './auth/auth.guard';
import { AuthModule } from './auth/auth.module';
import { RolesGuard } from './auth/roles.guard';
import { APP_CONFIG, ConfigModule } from './config/config.module';
import type { AppConfig } from './config/env';
import { TenantGuard } from './tenancy/tenant.guard';
import { PagesModule } from './pages/pages.module';
import { TemplatesModule } from './templates/templates.module';
import { WebsitesModule } from './websites/websites.module';
import { AiModule } from './ai/ai.module';
import { CategoriesModule } from './categories/categories.module';
import { ImportsModule } from './imports/imports.module';
import { OrdersModule } from './orders/orders.module';
import { StorefrontModule } from './storefront/storefront.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { DeploymentsModule } from './deployments/deployments.module';
import { SitesModule } from './sites/sites.module';
import { InventoryModule } from './inventory/inventory.module';
import { ProductsModule } from './products/products.module';
import { StorageModule } from './storage/storage.module';
import { UploadsModule } from './uploads/uploads.module';
import { LOG_REDACT } from './common/logging';
import { HealthModule } from './health/health.module';
import { OnboardingModule } from './onboarding/onboarding.module';
import { PrismaModule } from './prisma/prisma.module';

const SAFE_REQUEST_ID = /^[\w-]{8,64}$/;

@Module({
  imports: [
    ConfigModule,
    LoggerModule.forRootAsync({
      inject: [APP_CONFIG],
      useFactory: (config: AppConfig) => ({
        pinoHttp: {
          level: config.LOG_LEVEL ?? (config.isProduction ? 'info' : 'debug'),
          // Correlate a request across logs and error responses; only trust well-formed inbound ids.
          genReqId: (req, res) => {
            const inbound = req.headers['x-request-id'];
            const id = typeof inbound === 'string' && SAFE_REQUEST_ID.test(inbound) ? inbound : randomUUID();
            res.setHeader('x-request-id', id);
            return id;
          },
          redact: LOG_REDACT,
          transport: config.isProduction || config.NODE_ENV === 'test' ? undefined : { target: 'pino-pretty' },
        },
      }),
    }),
    ThrottlerModule.forRootAsync({
      inject: [APP_CONFIG],
      useFactory: (config: AppConfig) => ({
        throttlers: [{ ttl: 60_000, limit: config.RATE_LIMIT_GLOBAL_PER_MIN }],
      }),
    }),
    PrismaModule,
    AuthModule,
    HealthModule,
    TemplatesModule,
    WebsitesModule,
    PagesModule,
    AiModule,
    StorageModule,
    UploadsModule,
    CategoriesModule,
    ProductsModule,
    InventoryModule,
    ImportsModule,
    OrdersModule,
    StorefrontModule,
    SitesModule,
    DeploymentsModule,
    DashboardModule,
    OnboardingModule,
  ],
  providers: [
    // Order matters: throttle first (cheap), authenticate, check tenant ownership, then authorize by role.
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: AuthGuard },
    { provide: APP_GUARD, useClass: TenantGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
    { provide: APP_INTERCEPTOR, useClass: OwnPicturesInterceptor },
  ],
})
export class AppModule {}
