import { execFile } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import path from 'node:path';
import { promisify } from 'node:util';
import { PrismaClient } from '@prisma/client';

/**
 * Customers who sign up with Google get their OWN Postgres schema holding all their business data.
 * Their customer id is the tenant id and the schema name, so finding their data needs no lookup.
 * Older accounts (any other id) keep their rows in the master schema.
 */
const CUSTOMER_ID = /^cust_[a-f0-9]{20}$/;

export const newCustomerId = (): string => `cust_${randomBytes(10).toString('hex')}`;
export const hasOwnSchema = (tenantId: string): boolean => CUSTOMER_ID.test(tenantId);

export function schemaUrl(databaseUrl: string, schema: string): string {
  const url = new URL(databaseUrl);
  url.searchParams.set('schema', schema);
  url.searchParams.set('connection_limit', '3');
  return url.toString();
}

/** Creates the schema if needed and applies every pending migration to it. */
export async function migrateCustomerSchema(databaseUrl: string, customerId: string): Promise<void> {
  if (!hasOwnSchema(customerId)) throw new Error(`Not a customer id: ${customerId}`);
  const prismaCli = require.resolve('prisma/build/index.js');
  await promisify(execFile)(process.execPath, [prismaCli, 'migrate', 'deploy', '--schema', path.join(__dirname, '../prisma/schema.prisma')], {
    env: {
      ...process.env,
      DATABASE_URL: schemaUrl(databaseUrl, customerId),
      // Same database over the direct connection, when there is a pooler in front.
      DATABASE_URL_UNPOOLED: schemaUrl(process.env.DATABASE_URL_UNPOOLED || databaseUrl, customerId),
    },
    timeout: 120_000,
  });
}

/** One small client per recently active customer; the least recently used is closed beyond the cap. */
export class CustomerClients {
  private readonly clients = new Map<string, PrismaClient>();

  constructor(
    private readonly databaseUrl: () => string,
    private readonly max = 20,
  ) {}

  get(customerId: string): PrismaClient {
    let client = this.clients.get(customerId);
    if (client) this.clients.delete(customerId);
    else client = new PrismaClient({ datasourceUrl: schemaUrl(this.databaseUrl(), customerId) });
    this.clients.set(customerId, client);
    if (this.clients.size > this.max) {
      const [oldest, stale] = this.clients.entries().next().value!;
      this.clients.delete(oldest);
      void stale.$disconnect();
    }
    return client;
  }

  async closeAll(): Promise<void> {
    await Promise.all([...this.clients.values()].map((c) => c.$disconnect()));
    this.clients.clear();
  }
}
