import type { INestApplication } from '@nestjs/common';
import { UnauthorizedException } from '@nestjs/common';
import request from 'supertest';
import { GoogleVerifier } from '../src/auth/google-verifier';
import { PrismaService } from '../src/prisma/prisma.service';
import { createTestApp, registerTenant } from './helpers';

/** Stands in for Google: the "credential" is just sub|email|name. */
const fakeGoogle = {
  verify: async (c: string) => {
    const [sub, email, name] = c.split('|');
    if (!sub || !email || !name) throw new UnauthorizedException();
    return { sub, email, name };
  },
};

describe('Google customers with their own schema (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  const run = Date.now();
  const http = () => request(app.getHttpServer());
  const bearer = (token: string) => ({ Authorization: `Bearer ${token}` });
  const signIn = async (who: string) => {
    const res = await http().post('/api/auth/google').send({ credential: `sub-${who}-${run}|${who}${run}@example.com|${who} Bakes` }).expect(200);
    return { token: res.body.accessToken as string, id: res.body.user.tenant.id as string };
  };

  beforeAll(async () => {
    process.env.SEED_ADMIN_EMAIL = `owner${run}@example.com`;
    ({ app, prisma } = await createTestApp((b) => b.overrideProvider(GoogleVerifier).useValue(fakeGoogle)));
  }, 60_000);
  afterAll(async () => {
    await app.close();
  });

  let a: { token: string; id: string };
  let b: { token: string; id: string };

  it('issues a customer id, records the Google identity and reuses it on the next sign-in', async () => {
    a = await signIn('asha');
    expect(a.id).toMatch(/^cust_[a-f0-9]{20}$/);
    expect((await signIn('asha')).id).toBe(a.id);
    expect(await prisma.customerAccount.findUnique({ where: { customerId: a.id } })).toMatchObject({ googleSub: `sub-asha-${run}` });
    b = await signIn('bela');
    expect(b.id).not.toBe(a.id);
  }, 120_000);

  it('stores the chosen branch and leaf, and keeps the site only in that customer schema', async () => {
    await http().post('/api/onboarding').set(bearer(a.token)).send({ vertical: 'bakery', templateId: 'instrument-01', businessName: 'Asha Bakes' }).expect(400);
    const res = await http().post('/api/onboarding').set(bearer(a.token)).send({ vertical: 'bakery', templateId: 'bakery-01', businessName: 'Asha Bakes' }).expect(201);
    const websiteId = res.body.websiteId as string;
    expect(await prisma.customerAccount.findUnique({ where: { customerId: a.id } })).toMatchObject({ vertical: 'bakery', templateId: 'bakery-01', websiteId });
    expect(await prisma.website.count({ where: { id: websiteId } })).toBe(0); // not in the master schema
    expect(await prisma.forTenant(a.id).website.count()).toBe(1);
    expect(await prisma.forTenant(b.id).website.count()).toBe(0);
    await http().get(`/api/websites/${websiteId}`).set(bearer(a.token)).expect(200);
    await http().get(`/api/websites/${websiteId}`).set(bearer(b.token)).expect(404);
  }, 60_000);

  it('takes an order on a published site, finding the owner through the directory', async () => {
    const websiteId = (await prisma.forTenant(a.id).website.findFirstOrThrow()).id;
    const product = await http().post('/api/products').set(bearer(a.token)).send({ name: 'Rye', sku: 'R-1', price: 100, status: 'ACTIVE', stock: 3 }).expect(201);
    await http().post('/api/ai/generate-content').set(bearer(a.token)).send({ websiteId }).expect((r) => expect(r.status).toBeLessThan(300));
    await prisma.forTenant(a.id).website.update({ where: { id: websiteId }, data: { status: 'PUBLISHED' } });
    await http()
      .post(`/api/public/sites/${websiteId}/orders`)
      .send({ items: [{ productId: product.body.id, quantity: 2 }], customer: { name: 'Ravi', email: 'ravi@example.com' }, shippingAddress: { line1: '1 Main St', city: 'Pune', postalCode: '411001', country: 'IN' } })
      .expect(201);
    expect(await prisma.forTenant(a.id).order.count()).toBe(1);
    expect((await prisma.forTenant(a.id).inventory.findFirstOrThrow()).reservedQuantity).toBe(2);
    expect(await prisma.order.count({ where: { tenantId: a.id } })).toBe(0);
  }, 60_000);

  it('makes the configured platform owner an admin through Google only', async () => {
    const email = `owner${run}@example.com`;
    const signIn = () => http().post('/api/auth/google').send({ credential: `sub-owner-${run}|${email}|Owner` }).expect(200);
    expect((await signIn()).body.user.role).toBe('PLATFORM_ADMIN');
    // The second sign-in finds the account by its Google id and keeps the role.
    expect((await signIn()).body.user.role).toBe('PLATFORM_ADMIN');

    const other = await http().post('/api/auth/google').send({ credential: `sub-other-${run}|other${run}@example.com|Other` }).expect(200);
    expect(other.body.user.role).toBe('TENANT_OWNER');
  });

  it('linking a password account to Google drops the old password', async () => {
    const t = await registerTenant(app);
    await http().post('/api/auth/google').send({ credential: `sub-link-${run}|${t.email}|Linked` }).expect(200);
    expect((await prisma.user.findUniqueOrThrow({ where: { id: t.userId } })).passwordHash).toBeNull();
    await http().post('/api/auth/login').send({ email: t.email, password: 'correct horse battery' }).expect(401);
  });

  it('accepts enquiries and keeps them private', async () => {
    await http().post('/api/enquiries').send({ name: 'Nia', email: 'nia@example.com', message: 'I want a shop site.' }).expect(201);
    await http().get('/api/enquiries').expect(401);
    await http().get('/api/enquiries').set(bearer(a.token)).expect(403);
  });
});
