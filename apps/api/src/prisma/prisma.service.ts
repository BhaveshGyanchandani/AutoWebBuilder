import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { CustomerClients, PrismaClient, hasOwnSchema, migrateCustomerSchema, scopedToTenant } from '@website-platform/database';

/**
 * `this` is the MASTER database: accounts, sign-in, templates, the site directory and enquiries.
 * Business data is reached only through forTenant(), which opens the customer's own schema.
 */
@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);
  private readonly customers = new CustomerClients(() => process.env.DATABASE_URL!);

  /**
   * The ONLY way tenant-owned modules should touch the database. `tenantId` must come from the
   * verified token or the site directory, never from the caller.
   */
  forTenant(tenantId: string): PrismaClient {
    return scopedToTenant(hasOwnSchema(tenantId) ? this.customers.get(tenantId) : this, tenantId);
  }

  /** Creates a new customer's schema and gives it the reference rows its tables point to. */
  async provisionCustomer(customerId: string): Promise<void> {
    await migrateCustomerSchema(process.env.DATABASE_URL!, customerId);
    await this.syncReferenceData(customerId);
  }

  /** Copies the customer's own tenant row and the template catalogue (same ids) into their schema. */
  async syncReferenceData(customerId: string): Promise<void> {
    if (!hasOwnSchema(customerId)) return;
    const db = this.customers.get(customerId);
    const tenant = await this.tenant.findUniqueOrThrow({ where: { id: customerId } });
    await db.tenant.upsert({ where: { id: customerId }, create: tenant, update: { name: tenant.name, status: tenant.status } });
    for (const { metadata, ...t } of await this.template.findMany()) {
      const data = { ...t, metadata: metadata ?? undefined };
      await db.template.upsert({ where: { id: t.id }, create: data, update: data });
    }
    for (const { schema, ...s } of await this.pageSchema.findMany()) {
      const data = { ...s, schema: schema as object };
      await db.pageSchema.upsert({ where: { id: s.id }, create: data, update: data });
    }
  }

  async onModuleInit(): Promise<void> {
    await this.$connect();
    await this.upgradeCustomerSchemas();
  }

  /** After a platform update, bring existing customer schemas up to the master's migration level. */
  private async upgradeCustomerSchemas(): Promise<void> {
    const accounts = await this.customerAccount.findMany({ select: { customerId: true } });
    if (!accounts.length) return;
    const applied = async (db: PrismaClient) =>
      Number((await db.$queryRaw<Array<{ n: bigint }>>`SELECT count(*) AS n FROM "_prisma_migrations" WHERE "finished_at" IS NOT NULL`)[0]!.n);
    const latest = await applied(this);
    for (const { customerId } of accounts) {
      try {
        if ((await applied(this.customers.get(customerId))) < latest) await this.provisionCustomer(customerId);
      } catch (e) {
        this.logger.error({ err: e, customerId }, 'could not upgrade a customer schema');
      }
    }
  }

  async onModuleDestroy(): Promise<void> {
    await this.customers.closeAll();
    await this.$disconnect();
  }
}
