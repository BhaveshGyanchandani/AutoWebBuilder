import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AI_PROVIDER, type AiProvider } from '../src/ai/ai.provider';
import { parseJsonObject, sanitizeValue } from '../src/ai/ai-output';
import { AnthropicProvider } from '../src/ai/providers/http-providers';
import { auth, createSite, createTestApp, registerTenant, type TestTenant } from './helpers';

const GOOD = {
  hero: { title: 'Furniture Crafted for Modern Living', description: '<b>Premium</b> wooden pieces.', buttonText: 'Explore Collection' },
  features: { title: 'Why us', items: [{ title: 'Craft', description: 'Hand finished' }] },
  featuredProducts: { title: 'Featured', description: 'Best sellers' },
  testimonials: { title: 'Love', items: 'not-an-array' }, // invalid -> must fall back to defaults for items
};

describe('AI content (e2e)', () => {
  let reply: () => Promise<string>;
  const calls: Array<{ user: string }> = [];
  const fake: AiProvider = {
    name: 'fake',
    complete: async (input) => {
      calls.push({ user: input.user });
      return reply();
    },
  };

  let app: INestApplication;
  let t: TestTenant;
  const http = () => request(app.getHttpServer());

  beforeAll(async () => {
    ({ app } = await createTestApp((b) => b.overrideProvider(AI_PROVIDER).useValue(fake)));
    t = await registerTenant(app, 'AI Co');
  });
  afterAll(() => app.close());
  beforeEach(() => {
    calls.length = 0;
  });

  const content = async (site: { id: string; pages: Array<{ id: string }> }) =>
    (await http().get(`/api/websites/${site.id}/pages/${site.pages[0]!.id}`).set(auth(t)).expect(200)).body.content;

  it('writes validated, sanitized AI content and falls back per-field for invalid output', async () => {
    reply = async () => '```json\n' + JSON.stringify(GOOD) + '\n```';
    const site = await createSite(app, t, { templateId: 'ecommerce-01', companyName: 'ABC Furniture', businessType: 'Furniture' });
    const res = await http().post('/api/ai/generate-content').set(auth(t)).send({ websiteId: site.id }).expect(200);
    expect(res.body.source).toBe('mixed');

    const c = await content(site);
    expect(c.hero.title).toBe('Furniture Crafted for Modern Living');
    expect(c.hero.description).toBe('Premium wooden pieces.'); // markup stripped
    expect(c.testimonials.items).toHaveLength(3); // invalid AI value replaced by the template default
    expect(c.testimonials.items[0].name).toBe('Amelia R.');
    expect(c.testimonials.title).toBe('Love'); // the valid field from the same section is kept
    expect(c.hero.image).toBeUndefined(); // AI never fills media fields
    expect(calls[0]!.user).toContain('<business_info>');
  });

  it('keeps existing content unless overwrite is set (cost control)', async () => {
    reply = async () => JSON.stringify(GOOD);
    const site = await createSite(app, t, { templateId: 'business-01', companyName: 'Keep Co', businessType: 'Consulting' });
    await http()
      .patch(`/api/websites/${site.id}/pages/${site.pages[0]!.id}/content`)
      .set(auth(t))
      .send({ section: 'hero', field: 'title', value: 'My own title' })
      .expect(200);
    await http().post('/api/ai/generate-content').set(auth(t)).send({ websiteId: site.id }).expect(200);
    expect((await content(site)).hero.title).toBe('My own title');

    const second = await http().post('/api/ai/generate-content').set(auth(t)).send({ websiteId: site.id }).expect(200);
    expect(second.body.pages[0].source).toBe('skipped');
    expect(calls).toHaveLength(1);
  });

  it('still produces a usable website when the provider throws or returns garbage', async () => {
    const failures = [
      async () => {
        throw new Error('boom');
      },
      async () => 'I cannot do that',
      async () => '{"hero":{"title":42}}',
    ];
    for (const bad of failures) {
      reply = bad;
      const site = await createSite(app, t, { templateId: 'restaurant-01', companyName: 'Fallback Diner', businessType: 'Restaurant' });
      const res = await http().post('/api/ai/generate-content').set(auth(t)).send({ websiteId: site.id }).expect(200);
      expect(res.body.source).toBe('fallback');
      expect((await content(site)).hero.title).toBe('Fresh food, made with care');
    }
  });

  it('cannot generate for another tenants website', async () => {
    const other = await registerTenant(app, 'Other AI');
    const site = await createSite(app, other);
    await http().post('/api/ai/generate-content').set(auth(t)).send({ websiteId: site.id }).expect(404);
  });

  it('ai-edit returns validated proposals restricted to the requested section and writes nothing', async () => {
    reply = async () => JSON.stringify({ hero: { title: 'Experience Timeless Luxury', bogus: 'x' }, features: { title: 'sneaky' } });
    const site = await createSite(app, t, { templateId: 'ecommerce-01', companyName: 'Edit Co', businessType: 'Retail' });
    const res = await http()
      .post(`/api/websites/${site.id}/pages/${site.pages[0]!.id}/ai-edit`)
      .set(auth(t))
      .send({ instruction: 'Make the hero sound more premium', section: 'hero', fields: ['title'] })
      .expect(200);
    expect(res.body.updates).toEqual([{ section: 'hero', field: 'title', value: 'Experience Timeless Luxury' }]);
    expect(await content(site)).toEqual({});
  });

  it('ai-edit validates input', async () => {
    const site = await createSite(app, t);
    const url = `/api/websites/${site.id}/pages/${site.pages[0]!.id}/ai-edit`;
    await http().post(url).set(auth(t)).send({ section: 'hero' }).expect(400);
    await http().post(url).set(auth(t)).send({ instruction: 'x'.repeat(501), section: 'hero' }).expect(400);
  });

  describe('output helpers', () => {
    it('parseJsonObject tolerates fences/prose and rejects non-objects', () => {
      expect(parseJsonObject('Sure! {"a":1} hope that helps')).toEqual({ a: 1 });
      expect(parseJsonObject('[1,2]')).toBeNull();
      expect(parseJsonObject('nope')).toBeNull();
    });
    it('sanitizeValue strips markup recursively', () => {
      expect(sanitizeValue({ a: '<script>x</script>hi', n: [' <i>y</i> '] })).toEqual({ a: 'xhi', n: ['y'] });
    });
  });
});

describe('AI disabled (no key)', () => {
  let app: INestApplication;
  let t: TestTenant;
  beforeAll(async () => {
    ({ app } = await createTestApp()); // test env has no AI_API_KEY
    t = await registerTenant(app, 'No AI');
  });
  afterAll(() => app.close());

  it('generate-content fills defaults and ai-edit reports 503', async () => {
    const site = await createSite(app, t);
    const http = () => request(app.getHttpServer());
    const gen = await http().post('/api/ai/generate-content').set(auth(t)).send({ websiteId: site.id }).expect(200);
    expect(gen.body.source).toBe('fallback');
    await http()
      .post(`/api/websites/${site.id}/pages/${site.pages[0]!.id}/ai-edit`)
      .set(auth(t))
      .send({ instruction: 'more premium', section: 'hero' })
      .expect(503);
  });
});

describe('http providers', () => {
  it('Anthropic provider sends the key in a header and never leaks error bodies', async () => {
    let seen: { url: string; headers: Record<string, string>; body: string } | undefined;
    const ok = new AnthropicProvider({
      apiKey: 'sk-test',
      timeoutMs: 1000,
      fetchImpl: (async (url: string, init: RequestInit) => {
        seen = { url, headers: init.headers as Record<string, string>, body: String(init.body) };
        return new Response(JSON.stringify({ content: [{ type: 'text', text: '{"ok":true}' }] }), { status: 200 });
      }) as unknown as typeof fetch,
    });
    expect(await ok.complete({ system: 's', user: 'u', maxTokens: 10 })).toBe('{"ok":true}');
    expect(seen!.url).toBe('https://api.anthropic.com/v1/messages');
    expect(seen!.headers['x-api-key']).toBe('sk-test');
    expect(seen!.body).not.toContain('sk-test');

    const bad = new AnthropicProvider({
      apiKey: 'k',
      timeoutMs: 1000,
      fetchImpl: (async () => new Response('secret echo', { status: 500 })) as unknown as typeof fetch,
    });
    await expect(bad.complete({ system: 's', user: 'u', maxTokens: 1 })).rejects.toThrow(/HTTP 500$/);
  });
});
