import { Test, type TestingModuleBuilder } from '@nestjs/testing';
import type { INestApplication, Type } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.factory';
import { PrismaService } from '../src/prisma/prisma.service';

export interface TestTenant {
  token: string;
  tenantId: string;
  userId: string;
  email: string;
}

export const PASSWORD = 'correct horse battery';

export async function createTestApp(
  customize?: (b: TestingModuleBuilder) => TestingModuleBuilder,
  extraModules: Type<unknown>[] = [],
): Promise<{ app: INestApplication; prisma: PrismaService }> {
  let builder = Test.createTestingModule({ imports: [AppModule, ...extraModules] });
  if (customize) builder = customize(builder);
  const moduleRef = await builder.compile();
  const app = moduleRef.createNestApplication();
  configureApp(app);
  await app.init();
  return { app, prisma: app.get(PrismaService) };
}

let counter = 0;

/** Registers a brand-new tenant + owner through the real API. */
export async function registerTenant(app: INestApplication, businessName = 'Test Biz'): Promise<TestTenant> {
  const email = `t${Date.now()}_${counter++}@example.com`;
  const res = await request(app.getHttpServer())
    .post('/api/auth/register')
    .send({ email, password: PASSWORD, businessName })
    .expect(201);
  return { token: res.body.accessToken, tenantId: res.body.user.tenant.id, userId: res.body.user.id, email };
}

export const auth = (t: TestTenant) => ({ Authorization: `Bearer ${t.token}` });

/** Changes a user's role and returns a TestTenant whose token carries the new role. */
export async function withRole(app: INestApplication, prisma: PrismaService, t: TestTenant, role: 'TENANT_EDITOR' | 'TENANT_ADMIN'): Promise<TestTenant> {
  await prisma.user.update({ where: { id: t.userId }, data: { role } });
  const login = await request(app.getHttpServer()).post('/api/auth/login').send({ email: t.email, password: PASSWORD }).expect(200);
  return { ...t, token: login.body.accessToken };
}

/** 1x1 PNG. */
export const PNG_1PX = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
);

export interface TestSite {
  id: string;
  slug: string;
  pages: Array<{ id: string; slug: string }>;
}

export async function createSite(
  app: INestApplication,
  t: TestTenant,
  body: object = { templateId: 'ecommerce-01', companyName: 'Shop', businessType: 'Retail' },
): Promise<TestSite> {
  const res = await request(app.getHttpServer()).post('/api/websites').set(auth(t)).send(body).expect(201);
  return res.body as TestSite;
}
