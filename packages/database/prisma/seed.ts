import { hash } from '@node-rs/argon2';
import { PrismaClient, UserRole, Prisma } from '@prisma/client';
import { TEMPLATE_DEFINITIONS } from '@website-platform/templates';

// Seeds the platform admin (Step 1) and the template registry (Step 5). Idempotent.
// A User must belong to a Tenant, so the admin lives in a dedicated "platform" tenant.
const PLATFORM_TENANT_SLUG = 'platform';
const DEV_DEFAULT_PASSWORD = 'ChangeMe!12345';

async function seedTemplates(prisma: PrismaClient) {
  for (const { metadata, pages } of TEMPLATE_DEFINITIONS) {
    const data = {
      name: metadata.name,
      category: metadata.category,
      version: metadata.version,
      metadata: { description: metadata.description, features: metadata.features } as Prisma.InputJsonValue,
    };
    await prisma.template.upsert({
      where: { templateId: metadata.id },
      update: data,
      create: { templateId: metadata.id, ...data },
    });
    for (const page of pages) {
      const schema = page.schema as unknown as Prisma.InputJsonValue;
      await prisma.pageSchema.upsert({
        where: {
          templateId_pageType_version: { templateId: metadata.id, pageType: page.pageType, version: metadata.version },
        },
        update: { schema },
        create: { templateId: metadata.id, pageType: page.pageType, version: metadata.version, schema },
      });
    }
  }
  console.log(`Seeded ${TEMPLATE_DEFINITIONS.length} templates`);
}

async function main() {
  const email = (process.env.SEED_ADMIN_EMAIL ?? 'admin@platform.local').toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD ?? DEV_DEFAULT_PASSWORD;

  if (process.env.NODE_ENV === 'production' && password === DEV_DEFAULT_PASSWORD) {
    throw new Error('Set SEED_ADMIN_PASSWORD before seeding a production database.');
  }

  const prisma = new PrismaClient();
  try {
    const tenant = await prisma.tenant.upsert({
      where: { slug: PLATFORM_TENANT_SLUG },
      update: {},
      create: { name: 'Platform', slug: PLATFORM_TENANT_SLUG },
    });

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      console.log(`Platform admin already exists (${email}).`);
    } else {
      await prisma.user.create({
        data: {
          tenantId: tenant.id,
          email,
          passwordHash: await hash(password),
          role: UserRole.PLATFORM_ADMIN,
        },
      });
      console.log(`Created platform admin ${email}`);
    }

    await seedTemplates(prisma);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
