import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { PrismaService } from '../src/prisma/prisma.service';
import { auth, createSite, createTestApp, registerTenant, withRole, type TestSite, type TestTenant } from './helpers';

describe('storefront checkout + orders (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let t: TestTenant;
  let site: TestSite;
  const http = () => request(app.getHttpServer());

  const checkout = (items: Array<{ productId: string; quantity: number }>, over: object = {}, siteId = site.id) =>
    http()
      .post(`/api/public/sites/${siteId}/orders`)
      .send({
        customer: { name: 'Jane Buyer', email: 'Jane@Example.com' },
        items,
        shippingAddress: { line1: '1 Main St', city: 'Pune', postalCode: '411001', country: 'India' },
        ...over,
      });

  async function product(stock: number, price = 10, extra: object = {}) {
    const res = await http()
      .post('/api/products')
      .set(auth(t))
      .send({ name: 'Item', sku: `S-${Math.random().toString(36).slice(2, 9)}`, price, stock, status: 'ACTIVE', ...extra })
      .expect(201);
    return res.body as { id: string };
  }
  const inv = (id: string) => prisma.inventory.findUniqueOrThrow({ where: { productId: id } });

  beforeAll(async () => {
    ({ app, prisma } = await createTestApp());
    t = await registerTenant(app, 'Orders Co');
    site = await createSite(app, t);
    await http().patch(`/api/websites/${site.id}`).set(auth(t)).send({ currency: 'INR' }).expect(200);
    await prisma.website.update({ where: { id: site.id }, data: { status: 'PUBLISHED' } });
  });
  afterAll(() => app.close());

  it('creates an order with server-side prices, a customer, and reserved stock', async () => {
    const a = await product(10, 25.5, { discountPrice: 20 });
    const b = await product(5, 3);
    const res = await checkout([
      { productId: a.id, quantity: 2 },
      { productId: b.id, quantity: 1 },
      { productId: a.id, quantity: 1 },
    ]).expect(201);
    expect(res.body).toMatchObject({ status: 'PENDING', total: '63.00', currency: 'INR' });

    expect(await inv(a.id)).toMatchObject({ quantity: 10, reservedQuantity: 3 });
    const order = await http().get(`/api/orders/${res.body.orderId}`).set(auth(t)).expect(200);
    expect(order.body.customer).toMatchObject({ name: 'Jane Buyer', email: 'jane@example.com' });
    expect(order.body.items.find((i: { productId: string }) => i.productId === a.id)).toMatchObject({
      quantity: 3,
      unitPrice: '20.00',
      total: '60.00',
    });
    expect(order.body.shippingAddress).toMatchObject({ city: 'Pune' });

    const customers = await http().get('/api/customers').set(auth(t)).expect(200);
    expect(customers.body.items[0]).toMatchObject({ email: 'jane@example.com', orderCount: 1 });
  });

  it('ignores client-supplied prices and rejects bad payloads', async () => {
    const p = await product(5);
    await checkout([{ productId: p.id, quantity: 1 }], { total: 0 }).expect(400);
    await http()
      .post(`/api/public/sites/${site.id}/orders`)
      .send({ items: [{ productId: p.id, quantity: 1, price: 0.01 }], customer: { name: 'x', email: 'x@x.com' } })
      .expect(400);
    await checkout([]).expect(400);
    await checkout([{ productId: p.id, quantity: 0 }]).expect(400);
    await checkout([{ productId: p.id, quantity: 1 }], { customer: { name: 'x', email: 'nope' } }).expect(400);
    await checkout([{ productId: 'ghost', quantity: 1 }]).expect(400);
  });

  it('refuses inactive products, unpublished sites and unknown sites', async () => {
    const draft = await product(5, 10, { status: 'DRAFT' });
    await checkout([{ productId: draft.id, quantity: 1 }]).expect(400);
    const p = await product(5);
    const unpublished = await createSite(app, t, { templateId: 'business-01', companyName: 'Unpub', businessType: 'x' });
    await checkout([{ productId: p.id, quantity: 1 }], {}, unpublished.id).expect(404);
    await checkout([{ productId: p.id, quantity: 1 }], {}, 'nope').expect(404);
  });

  it('cannot buy products of a different tenant', async () => {
    const other = await registerTenant(app, 'Other Shop');
    const theirs = (
      await http().post('/api/products').set(auth(other)).send({ name: 'X', sku: 'X1', price: 1, stock: 5, status: 'ACTIVE' }).expect(201)
    ).body;
    await checkout([{ productId: theirs.id, quantity: 1 }]).expect(400);
    expect((await inv(theirs.id)).reservedQuantity).toBe(0);
  });

  it('never oversells, even with concurrent checkouts', async () => {
    const p = await product(3);
    const results = await Promise.all(Array.from({ length: 6 }, () => checkout([{ productId: p.id, quantity: 1 }])));
    expect(results.filter((r) => r.status === 201)).toHaveLength(3);
    expect(results.filter((r) => r.status === 409)).toHaveLength(3);
    expect(await inv(p.id)).toMatchObject({ quantity: 3, reservedQuantity: 3 });
  });

  it('a failed multi-item checkout reserves nothing (atomic)', async () => {
    const ok = await product(5);
    const scarce = await product(1);
    await checkout([
      { productId: ok.id, quantity: 2 },
      { productId: scarce.id, quantity: 2 },
    ]).expect(409);
    expect((await inv(ok.id)).reservedQuantity).toBe(0);
  });

  describe('order lifecycle', () => {
    it('enforces the state machine; cancel releases stock, ship deducts it', async () => {
      const p = await product(10);
      const mk = async (qty: number) => (await checkout([{ productId: p.id, quantity: qty }]).expect(201)).body.orderId as string;
      const move = (id: string, status: string) => http().patch(`/api/orders/${id}/status`).set(auth(t)).send({ status });

      const cancelled = await mk(4);
      expect((await inv(p.id)).reservedQuantity).toBe(4);
      await move(cancelled, 'CANCELLED').expect(200);
      expect(await inv(p.id)).toMatchObject({ quantity: 10, reservedQuantity: 0 });
      await move(cancelled, 'CONFIRMED').expect(409); // terminal

      const shipped = await mk(3);
      await move(shipped, 'SHIPPED').expect(409); // must go through CONFIRMED -> PROCESSING
      await move(shipped, 'CONFIRMED').expect(200);
      await move(shipped, 'PROCESSING').expect(200);
      await move(shipped, 'SHIPPED').expect(200);
      expect(await inv(p.id)).toMatchObject({ quantity: 7, reservedQuantity: 0 });
      const delivered = await move(shipped, 'DELIVERED').expect(200);
      expect(delivered.body.status).toBe('DELIVERED');
      await move(shipped, 'CANCELLED').expect(409);
      await move(shipped, 'BOGUS').expect(400);
    });

    it('lists and filters orders; editors cannot change status; other tenants get 404', async () => {
      const list = await http().get('/api/orders?status=PENDING&pageSize=2').set(auth(t)).expect(200);
      expect(list.body.items.length).toBeLessThanOrEqual(2);
      expect(list.body.items.every((o: { status: string }) => o.status === 'PENDING')).toBe(true);

      const id = list.body.items[0].id;
      const t2 = await registerTenant(app, 'Orders Editor');
      await http().patch(`/api/orders/${id}/status`).set(auth(t2)).send({ status: 'CONFIRMED' }).expect(404);
      await http().get(`/api/orders/${id}`).set(auth(t2)).expect(404);
      const editor = await withRole(app, prisma, t, 'TENANT_EDITOR');
      await http().patch(`/api/orders/${id}/status`).set(auth(editor)).send({ status: 'CONFIRMED' }).expect(403);
      await prisma.user.update({ where: { id: t.userId }, data: { role: 'TENANT_OWNER' } });
    });
  });
});
