import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { PrismaService } from '../src/prisma/prisma.service';
import { auth, createSite, createTestApp, registerTenant, withRole, type TestSite, type TestTenant } from './helpers';

describe('preview, deployment and subdomains (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let t: TestTenant;
  let tenantSlug: string;
  const http = () => request(app.getHttpServer());

  beforeAll(async () => {
    ({ app, prisma } = await createTestApp());
    t = await registerTenant(app, 'Deploy Shop');
    tenantSlug = (await prisma.tenant.findUniqueOrThrow({ where: { id: t.tenantId } })).slug;
  });
  afterAll(() => app.close());

  async function withContent(body?: object): Promise<TestSite> {
    const site = await createSite(app, t, body);
    await http().post('/api/ai/generate-content').set(auth(t)).send({ websiteId: site.id }).expect(200); // no AI key -> defaults
    return site;
  }

  async function deployAndWait(siteId: string, expected: 'LIVE' | 'FAILED' = 'LIVE') {
    const start = await http().post(`/api/websites/${siteId}/deploy`).set(auth(t)).expect(202);
    expect(start.body.status).toBe('PENDING'); // returns immediately, before the job ran
    for (let i = 0; i < 100; i++) {
      const d = (await http().get(`/api/deployments/${start.body.id}`).set(auth(t)).expect(200)).body;
      if (['LIVE', 'FAILED', 'CANCELLED'].includes(d.status)) {
        expect(d.status).toBe(expected);
        return d as { id: string; status: string; url: string | null; errorMessage: string | null };
      }
      await new Promise((r) => setTimeout(r, 50));
    }
    throw new Error('deployment did not finish');
  }

  const siteGet = (label: string, path = '/') => http().get(path).set('Host', `${label}.localhost:4000`);

  it('previews: issues a scoped, short-lived link and serves the public snapshot', async () => {
    const site = await withContent();
    const res = await http().post(`/api/websites/${site.id}/preview`).set(auth(t)).expect(200);
    const url = new URL(res.body.url);
    const [, root, siteId, token] = url.pathname.split('/'); // /preview/<websiteId>/<token>/
    expect({ root, siteId }).toEqual({ root: 'preview', siteId: site.id });
    expect(url.pathname.endsWith('/')).toBe(true);

    const snap = await http().get(`/api/public/preview/${site.id}?token=${token}`).expect(200);
    expect(snap.body.config.content.home.hero.title).toBe('Everyday pieces, made to last.');
    expect(snap.body.config.tenantId).toBeUndefined();
    expect(JSON.stringify(snap.body)).not.toContain(t.tenantId);

    await http().get(`/api/public/preview/${site.id}`).expect(401);
    await http().get(`/api/public/preview/${site.id}?token=junk`).expect(401);
    const other = await createSite(app, t);
    await http().get(`/api/public/preview/${other.id}?token=${token}`).expect(401); // bound to one website
    await http().get('/api/auth/me').set('Authorization', `Bearer ${token}`).expect(401); // not an access token
    await http().get(`/api/public/preview/${site.id}?token=${t.token}`).expect(401); // access token isn't a preview token

    const stranger = await registerTenant(app, 'Stranger');
    await http().post(`/api/websites/${site.id}/preview`).set(auth(stranger)).expect(404);
  });

  it('deploys end to end: static site on {tenantSlug}.base, website PUBLISHED, no secrets in output', async () => {
    const site = await withContent({ templateId: 'ecommerce-01', companyName: 'Deploy Shop', businessType: 'Retail' });
    const product = (
      await http().post('/api/products').set(auth(t)).send({ name: 'Walnut Desk', sku: 'DESK-1', price: 199, discountPrice: 149.5, stock: 4, status: 'ACTIVE' }).expect(201)
    ).body;
    await http().post('/api/products').set(auth(t)).send({ name: 'Hidden Draft', sku: 'DRAFT-1', price: 5, stock: 1 }).expect(201);

    const dep = await deployAndWait(site.id);
    expect(dep.url).toBe(`http://${tenantSlug}.localhost:4000/`);

    const web = await prisma.website.findUniqueOrThrow({ where: { id: site.id } });
    expect(web).toMatchObject({ status: 'PUBLISHED', subdomain: tenantSlug });

    const page = await siteGet(tenantSlug).expect(200);
    expect(page.headers['content-type']).toMatch(/text\/html/);
    expect(page.headers['x-content-type-options']).toBe('nosniff');
    expect(page.text).toContain('Deploy Shop');
    expect(page.text).toContain('Walnut Desk');
    expect(page.text).not.toContain('Hidden Draft'); // only ACTIVE products
    expect(page.text).toContain(product.id);
    expect(page.text).not.toMatch(/preview-banner">Preview/); // published, not preview
    expect(page.text).toContain('Content-Security-Policy');

    // zero platform secrets in anything we published (BUILD_PLAN Step 15.3)
    for (const secret of [process.env.JWT_ACCESS_SECRET!, process.env.DATABASE_URL!, t.token]) {
      expect(page.text).not.toContain(secret);
    }
    expect((await siteGet(tenantSlug, '/robots.txt').expect(200)).text).toContain('User-agent');
    // ---- multi-page store: listing, product page, catalogue, sitemap, 404 ----
    const shop = await siteGet(tenantSlug, '/shop/').expect(200);
    expect(shop.text).toContain('Walnut Desk');
    const pdp = await siteGet(tenantSlug, `/product/${product.slug}/`).expect(200);
    expect(pdp.text).toContain('<h1>Walnut Desk</h1>');
    expect(pdp.text).toContain('$149.50');
    expect(pdp.text).toContain('application/ld+json');
    const catalog = await siteGet(tenantSlug, '/assets/catalog.json').expect(200);
    expect(catalog.body).toEqual([expect.objectContaining({ i: product.id, n: 'Walnut Desk', p: '199.00', d: '149.50' })]);
    expect(catalog.body[0]).not.toHaveProperty('stock'); // exact stock stays private
    expect((await siteGet(tenantSlug, '/sitemap.xml').expect(200)).text).toContain(`/product/${product.slug}/`);
    const missing = await siteGet(tenantSlug, '/definitely/not/here/').expect(404);
    expect(missing.text).toContain('wandered off'); // the template's own 404 page
    expect(missing.headers['cache-control']).toBe('no-store');

    // ---- System_design_and_optimization applied by the host: caching, validators, compression, security headers ----
    expect(page.headers['cache-control']).toMatch(/max-age=0, s-maxage=300, stale-while-revalidate=86400/);
    expect(page.headers['x-frame-options']).toBe('SAMEORIGIN');
    expect(page.headers['permissions-policy']).toContain('camera=()');
    const css = /href="(\/assets\/site\.[0-9a-f]{10}\.css)"/.exec(page.text)![1]!;
    const cssRes = await siteGet(tenantSlug, css).expect(200);
    expect(cssRes.headers['cache-control']).toBe('public, max-age=31536000, immutable');
    expect(cssRes.headers['content-type']).toMatch(/text\/css/);
    expect(page.text).toContain(css); // HTML references the fingerprinted asset
    expect(page.text).not.toContain('<style>'); // CSS/JS were moved out of the page
    expect(page.text).toMatch(/script-src 'self'; style-src 'self'/); // strict CSP, no unsafe-inline
    const etag = page.headers['etag']!;
    expect(etag).toMatch(/^W\//);
    await siteGet(tenantSlug).set('If-None-Match', etag).expect(304);
    const zipped = await siteGet(tenantSlug, css).set('Accept-Encoding', 'gzip').expect(200);
    expect(zipped.headers['content-encoding']).toBe('gzip');
    expect(zipped.headers['vary']).toContain('Accept-Encoding');

    await siteGet(tenantSlug, '/nope/missing.html').expect(404);
    await siteGet(tenantSlug, '/..%2f..%2fpackage.json').expect(404);
    await siteGet('unknown-label').expect(404);
    await http().post('/').set('Host', `${tenantSlug}.localhost:4000`).expect(405);

    // dashboard + history
    const list = await http().get(`/api/websites/${site.id}/deployments`).set(auth(t)).expect(200);
    expect(list.body[0]).toMatchObject({ status: 'LIVE' });

    // the published site can take a real order through the public API
    const order = await http().post(`/api/public/sites/${site.id}/orders`).set('Origin', 'http://foo.example')
      .send({
        customer: { name: 'Buyer', email: 'buyer@example.com' },
        items: [{ productId: product.id, quantity: 2 }],
        shippingAddress: { line1: '1 St', city: 'X', postalCode: '1', country: 'Y' },
      }).expect(201);
    expect(order.body.total).toBe('299.00');
    expect(order.headers['access-control-allow-origin']).toBe('http://foo.example'); // storefront CORS
    expect(order.headers['access-control-allow-credentials']).toBeUndefined();

    const summary = await http().get('/api/dashboard/summary').set(auth(t)).expect(200);
    expect(summary.body).toMatchObject({
      orders: { total: 1, byStatus: { PENDING: 1 } },
      products: { total: 2, active: 1 },
      revenue: { total: '0.00' },
      website: { id: site.id, status: 'PUBLISHED', subdomain: tenantSlug },
      deployment: { status: 'LIVE', liveUrl: `http://${tenantSlug}.localhost:4000/` },
    });
    expect(summary.body.recentOrders).toHaveLength(1);
  });

  it('a failing redeploy keeps the previous deployment live', async () => {
    const t2 = await registerTenant(app, 'Resilient Co');
    const site = await createSite(app, t2, { templateId: 'business-01', companyName: 'Resilient', businessType: 'x' });
    await http().post('/api/ai/generate-content').set(auth(t2)).send({ websiteId: site.id }).expect(200);
    const slug = (await prisma.tenant.findUniqueOrThrow({ where: { id: t2.tenantId } })).slug;

    const wait = async (id: string) => {
      for (let i = 0; i < 100; i++) {
        const d = (await http().get(`/api/deployments/${id}`).set(auth(t2))).body;
        if (['LIVE', 'FAILED'].includes(d.status)) return d;
        await new Promise((r) => setTimeout(r, 50));
      }
    };
    const first = await wait((await http().post(`/api/websites/${site.id}/deploy`).set(auth(t2)).expect(202)).body.id);
    expect(first.status).toBe('LIVE');
    expect((await siteGet(slug)).text).toContain('Professional services you can rely on');

    await prisma.pageContent.deleteMany({ where: { websiteId: site.id } }); // break the site
    const second = await wait((await http().post(`/api/websites/${site.id}/deploy`).set(auth(t2)).expect(202)).body.id);
    expect(second).toMatchObject({ status: 'FAILED', errorMessage: expect.stringMatching(/no content yet/) });
    expect((await siteGet(slug)).text).toContain('Professional services you can rely on'); // still live
  });

  it('allows one deployment at a time, and gives later sites distinct subdomains', async () => {
    const t3 = await registerTenant(app, 'Multi Site');
    const slug3 = (await prisma.tenant.findUniqueOrThrow({ where: { id: t3.tenantId } })).slug;
    const mk = async (name: string) => {
      const s = (await http().post('/api/websites').set(auth(t3)).send({ templateId: 'business-01', companyName: name, businessType: 'x' }).expect(201)).body as TestSite;
      await http().post('/api/ai/generate-content').set(auth(t3)).send({ websiteId: s.id }).expect(200);
      return s;
    };
    const a = await mk('First');
    const b = await mk('Second');

    const [r1, r2] = await Promise.all([
      http().post(`/api/websites/${a.id}/deploy`).set(auth(t3)),
      http().post(`/api/websites/${a.id}/deploy`).set(auth(t3)),
    ]);
    expect([r1.status, r2.status].sort()).toEqual([202, 409]);

    const done = async (id: string) => {
      for (let i = 0; i < 100; i++) {
        const d = (await http().get(`/api/deployments/${id}`).set(auth(t3))).body;
        if (['LIVE', 'FAILED'].includes(d.status)) return d;
        await new Promise((r) => setTimeout(r, 50));
      }
    };
    await done((r1.status === 202 ? r1 : r2).body.id);
    const db = await http().post(`/api/websites/${b.id}/deploy`).set(auth(t3)).expect(202);
    const dep = await done(db.body.id);
    expect(dep.url).toBe(`http://second-${slug3}.localhost:4000/`);
    expect((await prisma.website.findUniqueOrThrow({ where: { id: a.id } })).subdomain).toBe(slug3);
  });

  it('is tenant-isolated and role-protected', async () => {
    const site = await withContent();
    const stranger = await registerTenant(app, 'Deploy Stranger');
    await http().post(`/api/websites/${site.id}/deploy`).set(auth(stranger)).expect(404);
    await http().get(`/api/websites/${site.id}/deployments`).set(auth(stranger)).expect(404);
    const dep = await deployAndWait(site.id);
    await http().get(`/api/deployments/${dep.id}`).set(auth(stranger)).expect(404);
    const editor = await withRole(app, prisma, t, 'TENANT_EDITOR');
    await http().post(`/api/websites/${site.id}/deploy`).set(auth(editor)).expect(403);
    await prisma.user.update({ where: { id: t.userId }, data: { role: 'TENANT_OWNER' } });
  });
});
