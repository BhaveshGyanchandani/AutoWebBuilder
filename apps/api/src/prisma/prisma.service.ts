import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient, scopedToTenant } from '@website-platform/database';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  /**
   * The ONLY way tenant-owned modules should touch the database: every query on a tenant-owned
   * model is pinned to `tenantId`, which must come from the verified token (CurrentUser).
   */
  forTenant(tenantId: string): PrismaClient {
    return scopedToTenant(this, tenantId);
  }

  async onModuleInit(): Promise<void> {
    await this.$connect();
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }
}
