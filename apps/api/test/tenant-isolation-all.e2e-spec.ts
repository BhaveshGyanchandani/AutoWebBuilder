import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { PrismaService } from '../src/prisma/prisma.service';
import { auth, createSite, createTestApp, PNG_1PX, registerTenant, type TestSite, type TestTenant } from './helpers';

/**
 * BUILD_PLAN Step 15.2: the Step 4 isolation proof, re-run against EVERY module built since.
 * Tenant B owns one of everything; tenant A must not be able to see, change or reference any of it.
 */
describe('tenant isolation across all modules', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let a: TestTenant;
  let b: TestTenant;
  let bSite: TestSite;
  let bProduct: { id: string };
  let bCategory: { id: string };
  let bMedia: { id: string };
  let bOrder: { orderId: string };
  let bImport: { id: string };
  let bDeployment: { id: string };
  const http = () => request(app.getHttpServer());

  beforeAll(async () => {
    ({ app, prisma } = await createTestApp());
    a = await registerTenant(app, 'Iso A');
    b = await registerTenant(app, 'Iso B');
    bSite = await createSite(app, b);
    await http().post('/api/ai/generate-content').set(auth(b)).send({ websiteId: bSite.id }).expect(200);
    bCategory = (await http().post('/api/categories').set(auth(b)).send({ name: 'B Cat' }).expect(201)).body;
    bProduct = (
      await http().post('/api/products').set(auth(b)).send({ name: 'B Secret Product', sku: 'B-1', price: 10, stock: 5, status: 'ACTIVE', categoryId: bCategory.id }).expect(201)
    ).body;
    bMedia = (await http().post('/api/uploads').set(auth(b)).field('productId', bProduct.id).attach('file', PNG_1PX, 'b.png').expect(201)).body;
    bImport = (await http().post('/api/products/import').set(auth(b)).attach('file', Buffer.from('name,sku,price\nX,X1,1'), 'x.csv').expect(201)).body.job;

    const dep = await http().post(`/api/websites/${bSite.id}/deploy`).set(auth(b)).expect(202);
    bDeployment = dep.body;
    for (let i = 0; i < 100; i++) {
      const d = (await http().get(`/api/deployments/${dep.body.id}`).set(auth(b))).body;
      if (['LIVE', 'FAILED'].includes(d.status)) break;
      await new Promise((r) => setTimeout(r, 50));
    }
    bOrder = (
      await http().post(`/api/public/sites/${bSite.id}/orders`).send({
        customer: { name: 'B Buyer', email: 'bbuyer@example.com' },
        items: [{ productId: bProduct.id, quantity: 1 }],
        shippingAddress: { line1: 'x', city: 'y', postalCode: '1', country: 'z' },
      }).expect(201)
    ).body;
  });
  afterAll(() => app.close());

  const notFound = async (req: request.Test) => {
    const res = await req.set(auth(a));
    expect({ url: res.request.url.replace(/^.*\/api/, '/api'), status: res.status }).toMatchObject({ status: 404 });
    expect(JSON.stringify(res.body)).not.toMatch(/B Secret|bbuyer|B Cat|B Corp/);
  };

  it("A gets 404 for every B-owned id on every route", async () => {
    const pageId = bSite.pages[0]!.id;
    await notFound(http().get(`/api/products/${bProduct.id}`));
    await notFound(http().patch(`/api/products/${bProduct.id}`).send({ name: 'pwned' }));
    await notFound(http().delete(`/api/products/${bProduct.id}`));
    await notFound(http().patch(`/api/categories/${bCategory.id}`).send({ name: 'pwned' }));
    await notFound(http().delete(`/api/categories/${bCategory.id}`));
    await notFound(http().patch(`/api/inventory/${bProduct.id}`).send({ adjust: 100 }));
    await notFound(http().delete(`/api/uploads/${bMedia.id}`));
    await notFound(http().get(`/api/orders/${bOrder.orderId}`));
    await notFound(http().patch(`/api/orders/${bOrder.orderId}/status`).send({ status: 'CANCELLED' }));
    await notFound(http().get(`/api/imports/${bImport.id}`));
    await notFound(http().get(`/api/imports/${bImport.id}/errors`));
    await notFound(http().post(`/api/imports/${bImport.id}/validate`).send({ mapping: { name: 'name', sku: 'sku', price: 'price' } }));
    await notFound(http().post(`/api/imports/${bImport.id}/confirm`));
    await notFound(http().get(`/api/deployments/${bDeployment.id}`));
    await notFound(http().post(`/api/websites/${bSite.id}/deploy`));
    await notFound(http().get(`/api/websites/${bSite.id}/deployments`));
    await notFound(http().post(`/api/websites/${bSite.id}/preview`));
    await notFound(http().post(`/api/websites/${bSite.id}/pages/${pageId}/ai-edit`).send({ instruction: 'rewrite it', section: 'hero' }));
    await notFound(http().post('/api/ai/generate-content').send({ websiteId: bSite.id }));
  });

  it('A never sees B data in any list endpoint or the dashboard', async () => {
    for (const path of ['/api/products', '/api/categories', '/api/inventory', '/api/orders', '/api/customers', '/api/websites', '/api/dashboard/summary']) {
      const res = await http().get(path).set(auth(a)).expect(200);
      expect(JSON.stringify(res.body)).not.toMatch(/B Secret|bbuyer|B Buyer|B Cat|B-1|Iso B/);
    }
    const summary = (await http().get('/api/dashboard/summary').set(auth(a)).expect(200)).body;
    expect(summary).toMatchObject({ orders: { total: 0 }, products: { total: 0 }, website: null, deployment: null, lowStock: 0 });
  });

  it("A cannot attach to, reference or buy from B's records", async () => {
    await http().post('/api/uploads').set(auth(a)).field('productId', bProduct.id).attach('file', PNG_1PX, 'a.png').expect(404);
    await http().post('/api/products').set(auth(a)).send({ name: 'Mine', sku: 'A-1', price: 1, categoryId: bCategory.id }).expect(400);
    const mine = (await http().post('/api/products').set(auth(a)).send({ name: 'Mine', sku: 'A-2', price: 1 }).expect(201)).body;
    await http().patch(`/api/products/${mine.id}`).set(auth(a)).send({ categoryId: bCategory.id }).expect(400);
  });

  it("B's data is intact after A's attempts", async () => {
    expect((await http().get(`/api/products/${bProduct.id}`).set(auth(b)).expect(200)).body).toMatchObject({ name: 'B Secret Product', stock: { quantity: 5, reserved: 1 } });
    expect((await http().get(`/api/orders/${bOrder.orderId}`).set(auth(b)).expect(200)).body.status).toBe('PENDING');
    expect(await prisma.media.count({ where: { id: bMedia.id } })).toBe(1);
    expect(await prisma.category.count({ where: { id: bCategory.id } })).toBe(1);
  });

  it('public + preview endpoints do not leak across tenants', async () => {
    // A site id is a capability only for its own public checkout; A cannot read B via preview tokens
    const prev = (await http().post(`/api/websites/${bSite.id}/preview`).set(auth(b)).expect(200)).body.url as string;
    const token = new URL(prev).pathname.split('/')[3]!;
    const snap = (await http().get(`/api/public/preview/${bSite.id}?token=${token}`).expect(200)).body;
    // ids are not credentials, but nothing else should carry them: only the public image path may
    expect(JSON.stringify(snap).replace(/\/api\/files\/media\/[^"]+/g, '')).not.toContain(b.tenantId);
    expect(JSON.stringify(snap)).not.toContain('bbuyer');
    await http().get(`/api/public/preview/${bSite.id}?token=${a.token}`).expect(401);
  });
});
