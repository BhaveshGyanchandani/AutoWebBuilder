import { execSync } from 'node:child_process';
import path from 'node:path';
import { PrismaClient } from '@website-platform/database';

/** Creates the test database if needed and applies all migrations to it. */
export default async function globalSetup(): Promise<void> {
  const testUrl =
    process.env.TEST_DATABASE_URL ??
    'postgresql://postgres:postgres@localhost:5432/website_platform_test?schema=public';
  const dbName = new URL(testUrl).pathname.slice(1);
  if (!/^[a-z0-9_]+$/i.test(dbName)) throw new Error(`Unsafe test database name: ${dbName}`);
  if (!/test/i.test(dbName)) throw new Error(`Refusing to run tests against non-test database "${dbName}"`);

  const admin = new URL(testUrl);
  admin.pathname = '/postgres';
  const client = new PrismaClient({ datasources: { db: { url: admin.toString() } } });
  try {
    const rows = await client.$queryRaw<unknown[]>`SELECT 1 FROM pg_database WHERE datname = ${dbName}`;
    if (rows.length === 0) await client.$executeRawUnsafe(`CREATE DATABASE "${dbName}"`);
  } finally {
    await client.$disconnect();
  }

  execSync('pnpm exec prisma migrate deploy', {
    cwd: path.resolve(__dirname, '../../../packages/database'),
    env: { ...process.env, DATABASE_URL: testUrl, DATABASE_URL_UNPOOLED: testUrl },
    stdio: 'pipe',
  });

  // Start every run from a clean slate (the DB name check above guarantees this is a test DB).
  const reset = new PrismaClient({ datasources: { db: { url: testUrl } } });
  try {
    await reset.$executeRawUnsafe('TRUNCATE TABLE "tenants" CASCADE');
    // Schemas of customers created by earlier runs (test database only; checked above).
    const stale = await reset.$queryRaw<Array<{ nspname: string }>>`SELECT nspname FROM pg_namespace WHERE nspname ~ '^cust_[a-f0-9]{20}$'`;
    for (const { nspname } of stale) await reset.$executeRawUnsafe(`DROP SCHEMA "${nspname}" CASCADE`);
  } finally {
    await reset.$disconnect();
  }

  // Template registry is reference data the API needs (Step 5).
  execSync('pnpm exec tsx prisma/seed.ts', {
    cwd: path.resolve(__dirname, '../../../packages/database'),
    env: { ...process.env, DATABASE_URL: testUrl, DATABASE_URL_UNPOOLED: testUrl },
    stdio: 'pipe',
  });
}
