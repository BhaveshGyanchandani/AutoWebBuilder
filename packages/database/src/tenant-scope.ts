import { Prisma, PrismaClient } from '@prisma/client';

/**
 * Every model that has a `tenantId` column. A tenant-scoped client forces that column on every
 * query against these models, so forgetting `where: { tenantId }` cannot leak data
 * (docs/SECURITY.md, BUILD_PLAN Step 4).
 *
 * Limits: nested writes/relation filters (e.g. `include`, `data: { items: { create } }`) are not
 * rewritten; scope the parent and keep child lookups going through a scoped parent query.
 * Models without a tenantId (OrderItem, PageSection, Template, PageSchema) must be reached via
 * a scoped parent.
 */
export const TENANT_MODELS: ReadonlySet<string> = new Set(
  Prisma.dmmf.datamodel.models.filter((m) => m.fields.some((f) => f.name === 'tenantId')).map((m) => m.name),
);

const WHERE_OPS = new Set([
  'findFirst', 'findFirstOrThrow', 'findMany', 'findUnique', 'findUniqueOrThrow',
  'count', 'aggregate', 'groupBy', 'update', 'updateMany', 'updateManyAndReturn', 'delete', 'deleteMany',
]);
const WRITE_OPS = new Set(['update', 'updateMany', 'updateManyAndReturn', 'upsert']);

type Args = Record<string, unknown> & { where?: Record<string, unknown>; data?: unknown; create?: unknown; update?: unknown };

function stripTenant(data: unknown): unknown {
  if (data && typeof data === 'object' && !Array.isArray(data)) {
    const { tenantId: _ignored, tenant: _ignoredRel, ...rest } = data as Record<string, unknown>;
    return rest;
  }
  return data;
}

export function scopeArgs(operation: string, tenantId: string, input: unknown): unknown {
  const args: Args = { ...((input as Args) ?? {}) };

  if (WHERE_OPS.has(operation) || operation === 'upsert') {
    args.where = { ...(args.where ?? {}), tenantId };
  }
  if (operation === 'create') {
    args.data = { ...stripTenant(args.data) as object, tenantId };
  } else if (operation === 'createMany' || operation === 'createManyAndReturn') {
    const rows = Array.isArray(args.data) ? args.data : [args.data];
    args.data = rows.map((r) => ({ ...stripTenant(r) as object, tenantId }));
  } else if (operation === 'upsert') {
    args.create = { ...stripTenant(args.create) as object, tenantId };
    args.update = stripTenant(args.update);
  }
  if (WRITE_OPS.has(operation) && operation !== 'upsert') {
    args.data = stripTenant(args.data); // a tenant can never be re-assigned
  }
  return args;
}

/**
 * Returns a Prisma client whose queries on tenant-owned models are pinned to `tenantId`.
 * Typed as PrismaClient for ergonomics; `$transaction`, `$connect` etc. are not available on
 * extended clients' callbacks beyond what Prisma supports.
 */
export function scopedToTenant(prisma: PrismaClient, tenantId: string): PrismaClient {
  if (!tenantId) throw new Error('scopedToTenant requires a tenantId');
  return prisma.$extends({
    name: 'tenant-scope',
    query: {
      $allModels: {
        $allOperations({ model, operation, args, query }) {
          if (!TENANT_MODELS.has(model)) return query(args);
          return query(scopeArgs(operation, tenantId, args) as typeof args);
        },
      },
    },
  }) as unknown as PrismaClient;
}
