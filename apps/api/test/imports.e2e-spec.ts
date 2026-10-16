import type { INestApplication } from '@nestjs/common';
import ExcelJS from 'exceljs';
import request from 'supertest';
import type { PrismaService } from '../src/prisma/prisma.service';
import { auth, createTestApp, registerTenant, type TestTenant } from './helpers';

const CSV = [
  'Product Name,Item Code,Unit Price,Sale Price,Qty,Category,Status',
  'Oak Chair,CH-1,49.90,39.90,10,Chairs,active',
  'Pine Table,TB-1,120,,3,Tables,draft',
  ',NO-NAME,5,,1,,',
  'Bad Price,BP-1,abc,,1,,',
  'Dupe,CH-1,10,,1,,',
  'Formula,=CMD|calc,10,,1,,',
  'Evil Name,EV-1,10,,1,,"=HYPERLINK(""http://evil"")"',
  'Discount Too High,DH-1,10,20,1,,',
].join('\n');

describe('bulk import (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let t: TestTenant;
  const http = () => request(app.getHttpServer());

  beforeAll(async () => {
    ({ app, prisma } = await createTestApp());
    t = await registerTenant(app, 'Import Co');
  });
  afterAll(() => app.close());

  const upload = (buf: Buffer, name: string, who = t) => http().post('/api/products/import').set(auth(who)).attach('file', buf, name);
  const MAPPING = { name: 'Product Name', sku: 'Item Code', price: 'Unit Price', discountPrice: 'Sale Price', stock: 'Qty', category: 'Category', status: 'Status' };

  it('runs the full wizard: upload -> suggest mapping -> validate -> confirm -> results; only valid rows import', async () => {
    const up = await upload(Buffer.from(CSV), 'products.csv').expect(201);
    expect(up.body.job).toMatchObject({ status: 'PENDING', totalRows: 8 });
    expect(up.body.suggestedMapping).toMatchObject({ name: 'Product Name', sku: 'Item Code', price: 'Unit Price', stock: 'Qty' });
    const id = up.body.job.id;

    // cannot confirm before validating
    await http().post(`/api/imports/${id}/confirm`).set(auth(t)).expect(409);

    const val = await http().post(`/api/imports/${id}/validate`).set(auth(t)).send({ mapping: MAPPING }).expect(200);
    expect(val.body.job).toMatchObject({ successfulRows: 2, failedRows: 6 });
    expect(val.body.preview.map((r: { sku: string }) => r.sku)).toEqual(['CH-1', 'TB-1']);
    const msgs = val.body.errors.map((e: { row: number; message: string }) => `${e.row}:${e.message}`).join('|');
    expect(msgs).toMatch(/Duplicate SKU/);
    expect(msgs).toMatch(/formula/i);
    expect(await prisma.product.count({ where: { tenantId: t.tenantId } })).toBe(0); // nothing imported yet

    const done = await http().post(`/api/imports/${id}/confirm`).set(auth(t)).expect(200);
    expect(done.body).toMatchObject({ status: 'COMPLETED', successfulRows: 2, failedRows: 6 });

    const products = await http().get('/api/products').set(auth(t)).expect(200);
    expect(products.body.items.map((p: { sku: string }) => p.sku).sort()).toEqual(['CH-1', 'TB-1']);
    const chair = products.body.items.find((p: { sku: string }) => p.sku === 'CH-1');
    expect(chair).toMatchObject({ name: 'Oak Chair', price: '49.90', discountPrice: '39.90', status: 'ACTIVE', stock: { quantity: 10 } });
    const cats = await http().get('/api/categories').set(auth(t)).expect(200);
    expect(cats.body.map((c: { name: string }) => c.name).sort()).toEqual(['Chairs', 'Tables']);

    const errs = await http().get(`/api/imports/${id}/errors?pageSize=3`).set(auth(t)).expect(200);
    expect(errs.body).toMatchObject({ total: expect.any(Number), pageSize: 3 });
    expect(errs.body.items).toHaveLength(3);
    expect((await http().get(`/api/imports/${id}`).set(auth(t)).expect(200)).body.status).toBe('COMPLETED');

    // a finished import can't be run again
    await http().post(`/api/imports/${id}/confirm`).set(auth(t)).expect(409);
    await http().post(`/api/imports/${id}/validate`).set(auth(t)).send({ mapping: MAPPING }).expect(409);
  });

  it('re-importing updates existing SKUs instead of duplicating them', async () => {
    const t2 = await registerTenant(app, 'Upsert Co');
    const run = async (csv: string) => {
      const up = await upload(Buffer.from(csv), 'p.csv', t2).expect(201);
      await http().post(`/api/imports/${up.body.job.id}/validate`).set(auth(t2)).send({ mapping: { name: 'name', sku: 'sku', price: 'price', stock: 'stock' } }).expect(200);
      return http().post(`/api/imports/${up.body.job.id}/confirm`).set(auth(t2)).expect(200);
    };
    await run('name,sku,price,stock\nA,S1,10,5');
    await run('name,sku,price,stock\nA renamed,S1,12,9');
    const list = await http().get('/api/products').set(auth(t2)).expect(200);
    expect(list.body.items).toHaveLength(1);
    expect(list.body.items[0]).toMatchObject({ name: 'A renamed', price: '12.00', stock: { quantity: 9 } });
  });

  it('parses .xlsx and rejects formula cells', async () => {
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet('Products');
    ws.addRow(['name', 'sku', 'price']);
    ws.addRow(['Excel Item', 'X-1', 15.5]);
    ws.addRow(['Calc Item', 'X-2', { formula: 'A1+1', result: 2 }]);
    const buf = Buffer.from(await wb.xlsx.writeBuffer());

    const up = await upload(buf, 'p.xlsx').expect(201);
    expect(up.body.suggestedMapping).toMatchObject({ name: 'name', sku: 'sku', price: 'price' });
    const val = await http().post(`/api/imports/${up.body.job.id}/validate`).set(auth(t)).send({ mapping: { name: 'name', sku: 'sku', price: 'price' } }).expect(200);
    expect(val.body.job).toMatchObject({ successfulRows: 1, failedRows: 1 });
    expect(val.body.errors[0].message).toMatch(/Formulas are not allowed/);
  });

  it('rejects bad files and bad mappings', async () => {
    await upload(Buffer.from('MZ\x90\x00 not a sheet'), 'evil.csv').expect(400); // NUL byte => binary
    await upload(Buffer.from('PK\x03\x04junk'), 'fake.xlsx').expect(400);
    await upload(Buffer.from('a,b\n1,2'), 'data.txt').expect(400);
    await upload(Buffer.from('a,b\n1,2'), 'data.xlsx').expect(400); // extension must match content
    await upload(Buffer.from('name,sku,price\n'), 'empty.csv').expect(400);
    await upload(Buffer.from('a,a\n1,2'), 'dup.csv').expect(400);
    await upload(Buffer.alloc(6 * 1024 * 1024, 'a'), 'huge.csv').expect(413);
    await http().post('/api/products/import').set(auth(t)).expect(400);

    const many = 'name,sku,price\n' + Array.from({ length: 5001 }, (_, i) => `n${i},s${i},1`).join('\n');
    await upload(Buffer.from(many), 'many.csv').expect(400);

    const up = await upload(Buffer.from('name,sku,price\nA,1,1'), 'ok.csv').expect(201);
    const url = `/api/imports/${up.body.job.id}/validate`;
    await http().post(url).set(auth(t)).send({ mapping: { name: 'name' } }).expect(400); // required columns
    await http().post(url).set(auth(t)).send({ mapping: { name: 'nope', sku: 'sku', price: 'price' } }).expect(400); // unknown column
    await http().post(url).set(auth(t)).send({ mapping: { name: 'name', sku: 'name', price: 'price' } }).expect(400); // same column twice
    await http().post(url).set(auth(t)).send({}).expect(400);
  });

  it('is restricted to owners/admins and to the importing tenant', async () => {
    const up = await upload(Buffer.from('name,sku,price\nA,1,1'), 'ok.csv').expect(201);
    const other = await registerTenant(app, 'Other Import');
    await http().get(`/api/imports/${up.body.job.id}`).set(auth(other)).expect(404);
    await http().post(`/api/imports/${up.body.job.id}/confirm`).set(auth(other)).expect(404);
    await http().get(`/api/imports/${up.body.job.id}/errors`).set(auth(other)).expect(404);
  });
});
