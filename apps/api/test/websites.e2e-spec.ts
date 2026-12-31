import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { TEMPLATE_DEFINITIONS } from '@website-platform/templates';
import { validateContentUpdates } from '@website-platform/validation';
import type { PrismaService } from '../src/prisma/prisma.service';
import { auth, createTestApp, registerTenant, type TestTenant } from './helpers';

const BIZ = {
  templateId: 'ecommerce-01',
  companyName: 'ABC Furniture',
  businessType: 'Furniture manufacturer',
  whatTheySell: 'Premium furniture',
  businessGoal: 'Increase online sales',
};

describe('templates, websites, pages (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let owner: TestTenant;
  const http = () => request(app.getHttpServer());

  beforeAll(async () => {
    ({ app, prisma } = await createTestApp());
    owner = await registerTenant(app);
  });
  afterAll(() => app.close());

  function createSite(t = owner, body: object = BIZ) {
    return http().post('/api/websites').set(auth(t)).send(body);
  }

  describe('public demo shops', () => {
    it('serves a design with sample products to visitors who are not signed in', async () => {
      const home = await http().get('/api/demos/bakery-02').expect(200);
      expect(home.text).toContain('Demo shop with sample products');
      expect(home.text).toContain('href="/demos/bakery-02/product/"');
      await http().get('/api/demos/bakery-02/product/').expect(200);
      await http().get('/api/demos/instrument-01/shop').expect(200);
      await http().get('/api/demos/business-01').expect(404);
      await http().get('/api/demos/bakery-02/nothing-here').expect(404);
    });
  });

  describe('template registry (Step 5)', () => {
    it('requires authentication', async () => {
      await http().get('/api/templates').expect(401);
    });

    it('lists every seeded template', async () => {
      const res = await http().get('/api/templates').set(auth(owner)).expect(200);
      expect(res.body.map((t: { id: string }) => t.id).sort()).toEqual(
        ['architect-01', 'architect-02', 'atelier-01', 'atelier-02', 'auto-01', 'auto-02', 'bakery-01', 'bakery-02', 'bakery-03', 'barber-01', 'barber-02', 'beauty-01', 'beauty-02', 'books-01', 'books-02', 'business-01', 'cafe-01', 'cafe-02', 'clinic-01', 'clinic-02', 'consulting-01', 'consulting-02', 'crafts-01', 'crafts-02', 'custom-01', 'decor-01', 'decor-02', 'driving-01', 'driving-02', 'ecommerce-01', 'ecommerce-02', 'ecommerce-03', 'ecommerce-04', 'education-01', 'education-02', 'electronics-01', 'electronics-02', 'ethnic-01', 'ethnic-02', 'events-01', 'events-02', 'fashion-01', 'fashion-02', 'flowers-01', 'flowers-02', 'footwear-01', 'footwear-02', 'furniture-01', 'furniture-02', 'grocery-01', 'grocery-02', 'gym-01', 'gym-02', 'hardware-01', 'hardware-02', 'hotel-01', 'hotel-02', 'icecream-01', 'icecream-02', 'instrument-01', 'instrument-02', 'instrument-03', 'interior-01', 'interior-02', 'jewel-01', 'jewel-02', 'kitchen-01', 'kitchen-02', 'nursery-01', 'nursery-02', 'optical-01', 'optical-02', 'organic-01', 'organic-02', 'pets-01', 'pets-02', 'pharmacy-01', 'pharmacy-02', 'photography-01', 'photography-02', 'portfolio-01', 'realestate-01', 'realestate-02', 'removals-01', 'removals-02', 'repair-01', 'repair-02', 'restaurant-01', 'restaurant-02', 'restaurant-03', 'salon-01', 'salon-02', 'spices-01', 'spices-02', 'sports-01', 'sports-02', 'stationery-01', 'stationery-02', 'studio-01', 'studio-02', 'sweets-01', 'sweets-02', 'tasting-01', 'tasting-02', 'toys-01', 'toys-02', 'travel-01', 'travel-02', 'yoga-01', 'yoga-02'],
      );
      expect(res.body.find((t: { id: string }) => t.id === 'business-01')).toMatchObject({ pageTypes: ['home'], name: expect.any(String), features: expect.any(Array) });
    });

    it('returns a template with its page schemas, 404 for unknown ids', async () => {
      const res = await http().get('/api/templates/ecommerce-01').set(auth(owner)).expect(200);
      expect(res.body.pages[0]).toMatchObject({
        pageType: 'home',
        schema: { page: 'home', sections: { hero: { title: 'string', image: 'media' } } },
      });
      await http().get('/api/templates/nope-99').set(auth(owner)).expect(404);
    });

    it('every definition has default content that validates against its own schema', () => {
      for (const t of TEMPLATE_DEFINITIONS) {
        for (const p of t.pages) {
          const updates = Object.entries(p.defaultContent).flatMap(([section, fields]) =>
            Object.entries(fields).map(([field, value]) => ({ section, field, value })),
          );
          expect({ template: t.metadata.id, issues: validateContentUpdates(p.schema, updates) }).toEqual({
            template: t.metadata.id,
            issues: [],
          });
        }
      }
    });
  });

  describe('website creation (Step 6)', () => {
    it('creates Website + Pages + empty PageSections and no PageContent', async () => {
      const res = await createSite().expect(201);
      expect(res.body).toMatchObject({
        templateId: 'ecommerce-01',
        name: 'ABC Furniture',
        slug: 'abc-furniture',
        status: 'DRAFT',
        configuration: { companyName: 'ABC Furniture', businessType: 'Furniture manufacturer', theme: {} },
      });
      expect(res.body.pages.map((p: { slug: string }) => p.slug)).toEqual(['home', 'shop', 'about', 'contact', 'global']);

      const sections = await prisma.pageSection.findMany({ where: { pageId: res.body.pages[0].id } });
      expect(sections.map((s) => s.sectionKey).sort()).toEqual(['benefits', 'categories', 'faq', 'featuredProducts', 'hero', 'promo', 'testimonials']);
      expect(await prisma.pageContent.count({ where: { websiteId: res.body.id } })).toBe(0);
    });

    it('suffixes duplicate slugs within one tenant', async () => {
      const a = await createSite(owner, { ...BIZ, companyName: 'Twin Shop' }).expect(201);
      const b = await createSite(owner, { ...BIZ, companyName: 'Twin Shop' }).expect(201);
      expect([a.body.slug, b.body.slug]).toEqual(['twin-shop', 'twin-shop-2']);
    });

    it('rejects unknown templates, bad input and unknown keys', async () => {
      await createSite(owner, { ...BIZ, templateId: 'nope-99' }).expect(404);
      await createSite(owner, { ...BIZ, companyName: '' }).expect(400);
      await createSite(owner, { ...BIZ, tenantId: 'someone-else' }).expect(400);
    });

    it('enforces the per-tenant website limit', async () => {
      const t = await registerTenant(app, 'Limit Co');
      const max = Number(process.env.MAX_WEBSITES_PER_TENANT);
      for (let i = 0; i < max; i++) await createSite(t, { ...BIZ, companyName: `Site ${i}` }).expect(201);
      await createSite(t).expect(409);
    });

    it('lists, reads, updates and deletes a website', async () => {
      const t = await registerTenant(app, 'Crud Co');
      const { body: site } = await createSite(t).expect(201);

      const list = await http().get('/api/websites').set(auth(t)).expect(200);
      expect(list.body).toHaveLength(1);

      const patched = await http()
        .patch(`/api/websites/${site.id}`)
        .set(auth(t))
        .send({ companyName: 'Renamed', theme: { primaryColor: '#112233' } })
        .expect(200);
      expect(patched.body).toMatchObject({
        name: 'Renamed',
        configuration: { companyName: 'Renamed', businessType: 'Furniture manufacturer', theme: { primaryColor: '#112233' } },
      });
      await http().patch(`/api/websites/${site.id}`).set(auth(t)).send({ status: 'PUBLISHED' }).expect(400);
      await http().patch(`/api/websites/${site.id}`).set(auth(t)).send({}).expect(400);

      await http().delete(`/api/websites/${site.id}`).set(auth(t)).expect(204);
      await http().get(`/api/websites/${site.id}`).set(auth(t)).expect(404);
      expect(await prisma.page.count({ where: { websiteId: site.id } })).toBe(0); // cascade
    });

    it('does not let an editor create websites', async () => {
      const t = await registerTenant(app, 'Role Co');
      await prisma.user.update({ where: { id: t.userId }, data: { role: 'TENANT_EDITOR' } });
      // role is baked into the access token, so log in again to pick it up
      const login = await http().post('/api/auth/login').send({ email: t.email, password: 'correct horse battery' });
      await createSite({ ...t, token: login.body.accessToken }).expect(403);
    });
  });

  describe('page content (Step 6)', () => {
    let site: { id: string; pages: Array<{ id: string }> };
    let pageUrl: string;

    beforeAll(async () => {
      site = (await createSite(owner, { ...BIZ, companyName: 'Content Co' })).body;
      pageUrl = `/api/websites/${site.id}/pages/${site.pages[0]!.id}`;
    });

    it('serves the page with schema, sections and (initially empty) content', async () => {
      const res = await http().get(pageUrl).set(auth(owner)).expect(200);
      expect(res.body).toMatchObject({ slug: 'home', content: {}, schema: { page: 'home' } });
      expect(res.body.sections.map((s: { key: string }) => s.key)).toContain('hero');
      const list = await http().get(`/api/websites/${site.id}/pages`).set(auth(owner)).expect(200);
      expect(list.body).toHaveLength(5);
    });

    it('section-level PATCH writes only the given fields and bumps only their versions', async () => {
      await http()
        .patch(`${pageUrl}/content`)
        .set(auth(owner))
        .send({ section: 'hero', updates: { title: 'First', description: 'Desc' } })
        .expect(200);

      const res = await http()
        .patch(`${pageUrl}/content`)
        .set(auth(owner))
        .send({ section: 'hero', field: 'title', value: 'Experience Timeless Luxury' })
        .expect(200);
      expect(res.body.content).toEqual({ hero: { title: 'Experience Timeless Luxury', description: 'Desc' } });

      const rows = await prisma.pageContent.findMany({ where: { pageId: site.pages[0]!.id }, orderBy: { fieldKey: 'asc' } });
      expect(rows.map((r) => [r.fieldKey, r.version, r.fieldType])).toEqual([
        ['description', 1, 'string'],
        ['title', 2, 'string'],
      ]);
    });

    it('accepts media, array and rejects schema violations atomically', async () => {
      await http()
        .patch(`${pageUrl}/content`)
        .set(auth(owner))
        .send({ section: 'hero', updates: { image: { url: '/images/a.jpg', alt: 'Sofa' } } })
        .expect(200);

      // A picture elsewhere could be any size, so only uploaded ones are accepted.
      await http()
        .patch(`${pageUrl}/content`)
        .set(auth(owner))
        .send({ section: 'hero', updates: { image: { url: 'https://cdn.example.com/a.jpg', alt: 'Sofa' } } })
        .expect(400);

      const before = await prisma.pageContent.count({ where: { pageId: site.pages[0]!.id } });
      const bad = [
        { section: 'hero', updates: { title: 12345 } }, // wrong type
        { section: 'hero', updates: { nope: 'x' } }, // unknown field
        { section: 'nope', updates: { title: 'x' } }, // unknown section
        { section: 'hero', updates: { image: { url: 'javascript:alert(1)' } } }, // unsafe URL
        { section: 'hero', updates: { image: { url: 'data:image/png;base64,AAAA' } } }, // base64 banned
        { section: 'features', updates: { items: 'not-an-array' } },
        { section: 'hero', updates: {} }, // nothing to do
        { section: 'hero', updates: { title: 'x'.repeat(5001) } },
        { section: '__proto__', updates: { title: 'x' } },
      ];
      for (const body of bad) await http().patch(`${pageUrl}/content`).set(auth(owner)).send(body).expect(400);

      // a mixed valid/invalid batch writes nothing (the valid one is not applied)
      await http()
        .patch(`${pageUrl}/content`)
        .set(auth(owner))
        .send({ section: 'hero', updates: { buttonText: 'Valid', title: 99 } })
        .expect(400);
      expect(await prisma.pageContent.count({ where: { pageId: site.pages[0]!.id } })).toBe(before);
    });

    it('lets editors edit content', async () => {
      const t = await registerTenant(app, 'Editor Co');
      const s = (await createSite(t)).body;
      await prisma.user.update({ where: { id: t.userId }, data: { role: 'TENANT_EDITOR' } });
      const login = await http().post('/api/auth/login').send({ email: t.email, password: 'correct horse battery' });
      await http()
        .patch(`/api/websites/${s.id}/pages/${s.pages[0].id}/content`)
        .set({ Authorization: `Bearer ${login.body.accessToken}` })
        .send({ section: 'hero', field: 'title', value: 'Edited' })
        .expect(200);
    });

    it('404s a page id that belongs to a different website of the same tenant', async () => {
      const other = (await createSite(owner, { ...BIZ, companyName: 'Other Site' })).body;
      await http().get(`/api/websites/${site.id}/pages/${other.pages[0].id}`).set(auth(owner)).expect(404);
    });
  });
});
