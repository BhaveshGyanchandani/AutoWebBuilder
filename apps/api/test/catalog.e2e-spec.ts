import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { PrismaService } from '../src/prisma/prisma.service';
import { auth, createTestApp, PNG_1PX, registerTenant, withRole, type TestTenant } from './helpers';

describe('categories, products, inventory, uploads (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let t: TestTenant;
  const http = () => request(app.getHttpServer());

  beforeAll(async () => {
    ({ app, prisma } = await createTestApp());
    t = await registerTenant(app, 'Catalog Co');
  });
  afterAll(() => app.close());

  const newProduct = (over: object = {}) =>
    http().post('/api/products').set(auth(t)).send({ name: 'Oak Chair', sku: `SKU-${Math.random().toString(36).slice(2, 8)}`, price: 49.9, stock: 10, ...over });

  describe('categories', () => {
    it('CRUD with unique slugs; deleting keeps products uncategorised', async () => {
      const a = await http().post('/api/categories').set(auth(t)).send({ name: 'Chairs' }).expect(201);
      const b = await http().post('/api/categories').set(auth(t)).send({ name: 'Chairs' }).expect(201);
      expect([a.body.slug, b.body.slug]).toEqual(['chairs', 'chairs-2']);

      const p = await newProduct({ categoryId: a.body.id }).expect(201);
      await http().patch(`/api/categories/${a.body.id}`).set(auth(t)).send({ name: 'Seating' }).expect(200);
      const list = await http().get('/api/categories').set(auth(t)).expect(200);
      expect(list.body.find((c: { id: string }) => c.id === a.body.id)).toMatchObject({ name: 'Seating', productCount: 1 });

      await http().delete(`/api/categories/${a.body.id}`).set(auth(t)).expect(204);
      const after = await http().get(`/api/products/${p.body.id}`).set(auth(t)).expect(200);
      expect(after.body.categoryId).toBeNull();
    });
  });

  describe('products', () => {
    it('creates a product with an inventory row and money as 2dp strings', async () => {
      const res = await newProduct({ price: '12.5', discountPrice: 10, stock: 7, lowStockThreshold: 2, attributes: { color: 'oak', weight: 4.5 } }).expect(201);
      expect(res.body).toMatchObject({
        name: 'Oak Chair', slug: expect.stringMatching(/^oak-chair/), price: '12.50', discountPrice: '10.00', status: 'DRAFT',
        stock: { quantity: 7, reserved: 0, available: 7, lowStockThreshold: 2 }, attributes: { color: 'oak', weight: 4.5 },
      });
      expect(await prisma.inventory.count({ where: { productId: res.body.id } })).toBe(1);
    });

    it('rejects bad input: negative/odd money, discount > price, bad sku, unknown keys, foreign category', async () => {
      const bad = [{ price: -1 }, { price: 1.234 }, { price: 'abc' }, { price: 10, discountPrice: 11 }, { sku: 'bad sku!' }, { name: '' }, { stock: -3 }, { tenantId: 'x' }];
      for (const b of bad) await newProduct(b).expect(400);
      await newProduct({ categoryId: 'does-not-exist' }).expect(400);
    });

    it('enforces SKU uniqueness per tenant only', async () => {
      await newProduct({ sku: 'DUP-1' }).expect(201);
      await newProduct({ sku: 'DUP-1' }).expect(409);
      const other = await registerTenant(app, 'Other Catalog');
      await http().post('/api/products').set(auth(other)).send({ name: 'Same SKU', sku: 'DUP-1', price: 1 }).expect(201);
    });

    it('lists with search, status filter and pagination', async () => {
      const t2 = await registerTenant(app, 'List Co');
      for (let i = 0; i < 5; i++) {
        await http().post('/api/products').set(auth(t2)).send({ name: `Widget ${i}`, sku: `W-${i}`, price: 1 + i, status: i < 2 ? 'ACTIVE' : 'DRAFT' }).expect(201);
      }
      const page = await http().get('/api/products?pageSize=2&page=2').set(auth(t2)).expect(200);
      expect(page.body).toMatchObject({ total: 5, page: 2, pageSize: 2 });
      expect(page.body.items).toHaveLength(2);
      expect((await http().get('/api/products?search=widget 3').set(auth(t2)).expect(200)).body.total).toBe(1);
      expect((await http().get('/api/products?status=ACTIVE').set(auth(t2)).expect(200)).body.total).toBe(2);
      await http().get('/api/products?pageSize=1000').set(auth(t2)).expect(400);
    });

    it('updates, validates discount against stored price, and deletes', async () => {
      const p = (await newProduct({ price: 20 }).expect(201)).body;
      await http().patch(`/api/products/${p.id}`).set(auth(t)).send({ discountPrice: 25 }).expect(400);
      const up = await http().patch(`/api/products/${p.id}`).set(auth(t)).send({ name: 'Renamed', price: 30, status: 'ACTIVE' }).expect(200);
      expect(up.body).toMatchObject({ name: 'Renamed', price: '30.00', status: 'ACTIVE' });
      await http().patch(`/api/products/${p.id}`).set(auth(t)).send({}).expect(400);
      await http().delete(`/api/products/${p.id}`).set(auth(t)).expect(204);
      await http().get(`/api/products/${p.id}`).set(auth(t)).expect(404);
      expect(await prisma.inventory.count({ where: { productId: p.id } })).toBe(0);
    });

    it('refuses to delete a product that has orders', async () => {
      const p = (await newProduct().expect(201)).body;
      const customer = await prisma.customer.create({ data: { tenantId: t.tenantId, name: 'C', email: `c${Date.now()}@x.com` } });
      const order = await prisma.order.create({ data: { tenantId: t.tenantId, customerId: customer.id, subtotal: 1, total: 1 } });
      await prisma.orderItem.create({ data: { orderId: order.id, productId: p.id, productName: 'x', quantity: 1, unitPrice: 1, total: 1 } });
      await http().delete(`/api/products/${p.id}`).set(auth(t)).expect(409);
    });

    it('editors can read but not write products', async () => {
      const t3 = await registerTenant(app, 'Editor Cat');
      const editor = await withRole(app, prisma, t3, 'TENANT_EDITOR');
      await http().get('/api/products').set(auth(editor)).expect(200);
      await http().post('/api/products').set(auth(editor)).send({ name: 'x', sku: 'x', price: 1 }).expect(403);
    });
  });

  describe('inventory', () => {
    it('lists, adjusts atomically, and flags low stock', async () => {
      const p = (await newProduct({ stock: 5, lowStockThreshold: 5 }).expect(201)).body;
      const low = await http().get('/api/inventory?lowStockOnly=true').set(auth(t)).expect(200);
      expect(low.body.items.some((i: { productId: string }) => i.productId === p.id)).toBe(true);

      let r = await http().patch(`/api/inventory/${p.id}`).set(auth(t)).send({ adjust: 21 }).expect(200);
      expect(r.body).toMatchObject({ quantity: 26, available: 26, low: false });
      r = await http().patch(`/api/inventory/${p.id}`).set(auth(t)).send({ adjust: -6, lowStockThreshold: 30 }).expect(200);
      expect(r.body).toMatchObject({ quantity: 20, lowStockThreshold: 30, low: true });
      r = await http().patch(`/api/inventory/${p.id}`).set(auth(t)).send({ set: 3 }).expect(200);
      expect(r.body.quantity).toBe(3);
    });

    it('never lets stock go below reserved or negative', async () => {
      const p = (await newProduct({ stock: 5 }).expect(201)).body;
      await prisma.inventory.update({ where: { productId: p.id }, data: { reservedQuantity: 4 } });
      await http().patch(`/api/inventory/${p.id}`).set(auth(t)).send({ adjust: -2 }).expect(409);
      await http().patch(`/api/inventory/${p.id}`).set(auth(t)).send({ set: 3 }).expect(409);
      await http().patch(`/api/inventory/${p.id}`).set(auth(t)).send({ adjust: -1 }).expect(200);
      await http().patch(`/api/inventory/${p.id}`).set(auth(t)).send({ set: 1, adjust: 1 }).expect(400);
      await http().patch(`/api/inventory/${p.id}`).set(auth(t)).send({}).expect(400);
    });

    it('survives concurrent adjustments without losing updates', async () => {
      const p = (await newProduct({ stock: 0 }).expect(201)).body;
      await Promise.all(Array.from({ length: 10 }, () => http().patch(`/api/inventory/${p.id}`).set(auth(t)).send({ adjust: 1 }).expect(200)));
      expect((await prisma.inventory.findUniqueOrThrow({ where: { productId: p.id } })).quantity).toBe(10);
    });
  });

  describe('uploads', () => {
    it('stores a valid image for a product and serves it back with safe headers', async () => {
      const p = (await newProduct().expect(201)).body;
      const up = await http().post('/api/uploads').set(auth(t)).field('productId', p.id).field('altText', 'A chair').attach('file', PNG_1PX, 'chair.png').expect(201);
      expect(up.body).toMatchObject({ mimeType: 'image/png', productId: p.id, altText: 'A chair', url: expect.stringContaining('/api/files/media/') });

      const file = await request(up.body.url.replace(/^https?:\/\/[^/]+/, '') ? app.getHttpServer() : app.getHttpServer())
        .get(new URL(up.body.url).pathname)
        .expect(200);
      expect(file.headers['content-type']).toBe('image/png');
      expect(file.headers['x-content-type-options']).toBe('nosniff');

      const prod = await http().get(`/api/products/${p.id}`).set(auth(t)).expect(200);
      expect(prod.body.images).toHaveLength(1);

      await http().delete(`/api/uploads/${up.body.id}`).set(auth(t)).expect(204);
      await request(app.getHttpServer()).get(new URL(up.body.url).pathname).expect(404);
    });

    it('trusts content, not names or MIME types', async () => {
      const send = (buf: Buffer, name: string, type?: string) => http().post('/api/uploads').set(auth(t)).attach('file', buf, { filename: name, contentType: type });
      await send(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'), 'x.png', 'image/png').expect(400);
      await send(Buffer.from('<?php echo 1; ?>'), 'shell.php', 'image/jpeg').expect(400);
      await send(Buffer.from('hello world'), 'a.jpg', 'image/jpeg').expect(400);
      await send(PNG_1PX, 'weird.exe', 'application/octet-stream').expect(201); // real PNG bytes win over the name
      await http().post('/api/uploads').set(auth(t)).expect(400); // no file
    });

    it('enforces size limits and per-tenant ownership of products', async () => {
      const big = Buffer.concat([PNG_1PX, Buffer.alloc(6 * 1024 * 1024)]);
      await http().post('/api/uploads').set(auth(t)).attach('file', big, 'big.png').expect(413);
      const other = await registerTenant(app, 'Foreign Upload');
      const foreign = (await http().post('/api/products').set(auth(other)).send({ name: 'F', sku: 'F1', price: 1 }).expect(201)).body;
      await http().post('/api/uploads').set(auth(t)).field('productId', foreign.id).attach('file', PNG_1PX, 'a.png').expect(404);
    });

    it('the public file route refuses traversal and non-media keys', async () => {
      await http().get('/api/files/media/..%2F..%2Fpackage.json/x').expect(404);
      await http().get('/api/files/imports/abc/def.xlsx').expect(404);
      await http().get('/api/files/media/abc/not-a-uuid.png').expect(404);
    });
  });
});
