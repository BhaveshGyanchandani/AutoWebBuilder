import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { scopedToTenant } from '@website-platform/database';
import type { PrismaService } from '../src/prisma/prisma.service';
import { auth, createTestApp, registerTenant, type TestTenant } from './helpers';

/**
 * BUILD_PLAN Step 4 "done when": tenant A can neither read nor write tenant B's data through
 * ANY endpoint that exists. Add every new tenant-owned route to this file as it's built (Step 15
 * re-runs it against all modules).
 */
describe('tenant isolation', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let a: TestTenant;
  let b: TestTenant;
  let bSite: { id: string; pages: Array<{ id: string }> };
  const http = () => request(app.getHttpServer());

  beforeAll(async () => {
    ({ app, prisma } = await createTestApp());
    a = await registerTenant(app, 'Tenant A');
    b = await registerTenant(app, 'Tenant B');
    bSite = (
      await http()
        .post('/api/websites')
        .set(auth(b))
        .send({ templateId: 'business-01', companyName: 'B Corp', businessType: 'Consulting' })
        .expect(201)
    ).body;
    await http()
      .patch(`/api/websites/${bSite.id}/pages/${bSite.pages[0]!.id}/content`)
      .set(auth(b))
      .send({ section: 'hero', field: 'title', value: 'B secret title' })
      .expect(200);
  });
  afterAll(() => app.close());

  const pageUrl = () => `/api/websites/${bSite.id}/pages/${bSite.pages[0]!.id}`;

  it("A cannot see B's website in listings", async () => {
    const res = await http().get('/api/websites').set(auth(a)).expect(200);
    expect(res.body).toEqual([]);
  });

  it.each([
    ['GET website', (u: string) => http().get(`/api/websites/${u}`)],
    ['PATCH website', (u: string) => http().patch(`/api/websites/${u}`).send({ companyName: 'Hacked' })],
    ['DELETE website', (u: string) => http().delete(`/api/websites/${u}`)],
    ['GET pages', (u: string) => http().get(`/api/websites/${u}/pages`)],
  ])('A gets 404 (not 403, not data) for B: %s', async (_name, call) => {
    const res = await call(bSite.id).set(auth(a));
    expect(res.status).toBe(404);
    expect(JSON.stringify(res.body)).not.toContain('B Corp');
  });

  it("A cannot read or write B's page content, even via A's own website id", async () => {
    await http().get(pageUrl()).set(auth(a)).expect(404);
    await http()
      .patch(`${pageUrl()}/content`)
      .set(auth(a))
      .send({ section: 'hero', field: 'title', value: 'pwned' })
      .expect(404);

    // A's own website + B's page id: the page does not belong to that website
    const aSite = (
      await http()
        .post('/api/websites')
        .set(auth(a))
        .send({ templateId: 'business-01', companyName: 'A Corp', businessType: 'Consulting' })
        .expect(201)
    ).body;
    await http().get(`/api/websites/${aSite.id}/pages/${bSite.pages[0]!.id}`).set(auth(a)).expect(404);
    await http()
      .patch(`/api/websites/${aSite.id}/pages/${bSite.pages[0]!.id}/content`)
      .set(auth(a))
      .send({ section: 'hero', field: 'title', value: 'pwned' })
      .expect(404);
  });

  it('B data is untouched after all of the above', async () => {
    const site = await http().get(`/api/websites/${bSite.id}`).set(auth(b)).expect(200);
    expect(site.body.name).toBe('B Corp');
    const page = await http().get(pageUrl()).set(auth(b)).expect(200);
    expect(page.body.content.hero.title).toBe('B secret title');
  });

  it('a client-supplied tenantId is never trusted', async () => {
    await http().post('/api/websites').set(auth(a)).send({ templateId: 'business-01', companyName: 'X', businessType: 'Y', tenantId: b.tenantId }).expect(400);
    const res = await http()
      .get(`/api/websites?tenantId=${b.tenantId}`)
      .set({ ...auth(a), 'X-Tenant-Id': b.tenantId })
      .expect(200);
    expect(res.body.map((w: { name: string }) => w.name)).toEqual(['A Corp']);
  });

  describe('tenant-scoped Prisma client (safety net)', () => {
    it('hides other tenants rows even when the query forgets tenantId', async () => {
      const scopedA = scopedToTenant(prisma, a.tenantId);
      const sites = await scopedA.website.findMany();
      expect(sites.every((s) => s.tenantId === a.tenantId)).toBe(true);
      expect(await scopedA.website.findUnique({ where: { id: bSite.id } })).toBeNull();
      expect(await scopedA.pageContent.count()).toBe(0);
    });

    it('blocks cross-tenant updates and deletes (record not found)', async () => {
      const scopedA = scopedToTenant(prisma, a.tenantId);
      await expect(scopedA.website.update({ where: { id: bSite.id }, data: { name: 'x' } })).rejects.toThrow();
      await expect(scopedA.website.delete({ where: { id: bSite.id } })).rejects.toThrow();
      expect((await scopedA.website.updateMany({ data: { name: 'x' } })).count).toBe(1); // only A's own site
      expect((await prisma.website.findUniqueOrThrow({ where: { id: bSite.id } })).name).toBe('B Corp');
    });

    it('forces tenantId on create and refuses to re-assign it', async () => {
      const scopedA = scopedToTenant(prisma, a.tenantId);
      const created = await scopedA.category.create({
        data: { name: 'Cat', slug: 'cat', tenantId: b.tenantId } as never, // attempt to smuggle another tenant
      });
      expect(created.tenantId).toBe(a.tenantId);
      await scopedA.category.update({ where: { id: created.id }, data: { tenantId: b.tenantId } as never });
      expect((await prisma.category.findUniqueOrThrow({ where: { id: created.id } })).tenantId).toBe(a.tenantId);
    });
  });
});
