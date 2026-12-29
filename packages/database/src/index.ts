import { PrismaClient } from '@prisma/client';

export * from '@prisma/client';
export * from './customer-schema';
export { scopedToTenant, scopeArgs, TENANT_MODELS } from './tenant-scope';

/**
 * Single shared Prisma client. In dev, reuse it across hot reloads so we don't
 * exhaust Postgres connections.
 */
const globalForPrisma = globalThis as unknown as { __prisma?: PrismaClient };

export const prisma: PrismaClient = globalForPrisma.__prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.__prisma = prisma;
}
