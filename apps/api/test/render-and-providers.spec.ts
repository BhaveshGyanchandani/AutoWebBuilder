import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {
  assertNoSecrets, GithubRepositoryProvider, LocalDeploymentProvider, VercelDeploymentProvider,
} from '@website-platform/deployment';
import { TEMPLATE_DEFINITIONS, buildSite, renderPageToHtml, type PublicProduct, type SiteData } from '@website-platform/templates';
import { siteUrl } from '../src/deployments/deployment-providers';
import { subdomainCandidates } from '../src/deployments/subdomain';
import { loadConfig } from '../src/config/env';

const site = (over: Partial<SiteData['config']> = {}, products: SiteData['products'] = []): SiteData => ({
  websiteId: 'w1',
  apiUrl: 'https://api.example.com',
  products,
  categories: [],
  config: {
    templateId: 'ecommerce-01',
    companyName: 'Acme',
    businessType: 'Retail',
    theme: {},
    content: { home: { hero: { title: 'Hello', description: 'World', buttonText: 'Go' } } },
    ...over,
  },
});

describe('template rendering', () => {
  it('builds every seeded template from its default content', () => {
    for (const t of TEMPLATE_DEFINITIONS) {
      const content = Object.fromEntries(t.pages.map((p) => [p.pageType, p.defaultContent]));
      const out = buildSite(site({ templateId: t.metadata.id, content }), { siteUrl: 'https://x.example.com' });
      const home = out.find((f) => f.path === 'index.html')!.content;
      expect(home).toContain('<!doctype html>');
      expect(home).toContain('Acme');
      const heroTitle = (t.pages.find((p) => p.pageType === 'home')!.defaultContent.hero!.title as string).replace(/'/g, '&#39;');
      expect(home).toContain(heroTitle.replace('{{company}}', 'Acme'));
    }
  });

  it('escapes customer/AI content instead of injecting markup', () => {
    const html = renderPageToHtml(
      site({
        companyName: '<img src=x onerror=alert(1)>',
        content: { home: { hero: { title: '<script>alert(1)</script>', description: '"><svg onload=1>', image: { url: 'javascript:alert(1)' } } } },
      }),
    );
    expect(html).not.toContain('<script>alert(1)');
    expect(html).not.toContain('<img src=x');
    expect(html).not.toContain('<svg onload');
    expect(html).not.toContain('javascript:alert');
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
  });

  it('ignores unsafe theme values and logo URLs', () => {
    const html = renderPageToHtml(site({ theme: { primaryColor: 'red;}</style><script>x</script>', fontFamily: 'a;}</style>' }, logo: 'javascript:alert(1)' }));
    expect(html).not.toContain('<script>x</script>');
    expect(html).not.toContain('javascript:');
    expect(html).toContain('--primary:#111111'); // template default retained
  });

  it('applies valid theme overrides', () => {
    expect(renderPageToHtml(site({ theme: { primaryColor: '#123456' } }))).toContain('--primary:#123456');
  });

  it('only wires a checkout for published ecommerce sites with products; previews are noindex', () => {
    const p: PublicProduct[] = [{ id: 'p1', slug: 'p1', name: '</script><script>alert(1)</script>', description: null, sku: 'S1', price: '10.00', discountPrice: null, image: null, images: [], category: null, attributes: null, inStock: true, stock: 'in', createdAt: '2026-01-01T00:00:00.000Z' }];
    const live = renderPageToHtml(site({ content: { home: { hero: { title: 'T' }, featuredProducts: { title: 'Shop' } } } }, p));
    expect(live).toContain('id="site-data"');
    expect(live).toContain("connect-src https://api.example.com");
    expect(live).not.toContain('</script><script>alert(1)');
    const preview = renderPageToHtml(site({ content: { home: { hero: { title: 'T' }, featuredProducts: { title: 'Shop' } } } }, p), { preview: true });
    expect(preview).not.toContain('site-data');
    expect(preview).toContain('noindex');
    const business = renderPageToHtml(site({ templateId: 'business-01' }, p));
    expect(business).not.toContain('site-data');
  });
});

describe('subdomains', () => {
  it('prefers the tenant slug, then website-tenant, then numbered variants; labels stay DNS-safe', () => {
    const it = subdomainCandidates('abc-furniture', 'shop');
    expect([it.next().value, it.next().value, it.next().value]).toEqual(['abc-furniture', 'shop-abc-furniture', 'shop-abc-furniture-2']);
    const long = subdomainCandidates('a'.repeat(60), 'b'.repeat(40));
    for (let i = 0; i < 5; i++) expect(String(long.next().value).length).toBeLessThanOrEqual(63);
  });

  it('builds local and real URLs', () => {
    const local = loadConfig({ DATABASE_URL: 'x', JWT_ACCESS_SECRET: 'a'.repeat(32), API_URL: 'http://localhost:4000', SUBDOMAIN_BASE: 'localhost' });
    expect(siteUrl(local, 'abc')).toBe('http://abc.localhost:4000/');
    const prod = loadConfig({ DATABASE_URL: 'x', JWT_ACCESS_SECRET: 'a'.repeat(32), API_URL: 'https://api.yourplatform.app', SUBDOMAIN_BASE: 'yourplatform.app' });
    expect(siteUrl(prod, 'abc')).toBe('https://abc.yourplatform.app/');
  });
});

describe('deployment providers', () => {
  let dir: string;
  beforeEach(async () => {
    dir = await mkdtemp(path.join(os.tmpdir(), 'deploy-test-'));
  });
  afterEach(() => rm(dir, { recursive: true, force: true }));

  it('local provider switches over atomically and survives a failed deploy', async () => {
    const p = new LocalDeploymentProvider(dir, (l) => `http://${l}.test/`);
    const proj = await p.createProject({ name: 'demo' });
    await p.deploy({ projectId: proj.id, files: [{ path: 'index.html', content: 'v1' }] });
    const file = (await p.resolveFile('demo', '/'))!;
    expect(await readFile(file, 'utf8')).toBe('v1');

    await expect(p.deploy({ projectId: 'demo', files: [{ path: 'index.html', content: 'v2' }, { path: '../escape.txt', content: 'x' }] })).rejects.toThrow(/Unsafe/);
    await expect(p.deploy({ projectId: 'demo', files: [{ path: 'about.html', content: 'no index' }] })).rejects.toThrow(/index.html/);
    expect(await readFile((await p.resolveFile('demo', '/'))!, 'utf8')).toBe('v1'); // previous version still live

    await p.deploy({ projectId: 'demo', files: [{ path: 'index.html', content: 'v2' }] });
    expect(await readFile((await p.resolveFile('demo', '/'))!, 'utf8')).toBe('v2');
    expect(await p.resolveFile('demo', '/../../etc/passwd')).toBeNull();
    expect(await p.resolveFile('../demo', '/')).toBeNull();
    await expect(p.createProject({ name: '../x' })).rejects.toThrow();
    await writeFile(path.join(dir, 'secret.txt'), 's');
    expect(await p.resolveFile('demo', '/..%2f..%2fsecret.txt')).toBeNull();
  });

  it('vercel provider sends the expected requests and never leaks the token in errors', async () => {
    const calls: Array<{ url: string; method: string; auth: string; body?: any }> = [];
    const fetchImpl = (async (url: string, init: RequestInit) => {
      const headers = init.headers as Record<string, string>;
      calls.push({ url, method: init.method!, auth: headers.Authorization!, body: init.body ? JSON.parse(String(init.body)) : undefined });
      if (url.includes('/v10/projects')) return new Response(JSON.stringify({ id: 'prj_1', name: 'demo' }), { status: 200 });
      if (url.includes('/v13/deployments?')) return new Response(JSON.stringify({ id: 'dpl_1', url: 'demo-abc.vercel.app', readyState: 'QUEUED' }), { status: 200 });
      if (url.includes('/aliases')) return new Response('{}', { status: 200 });
      if (url.includes('/v13/deployments/dpl_1')) return new Response(JSON.stringify({ id: 'dpl_1', url: 'demo-abc.vercel.app', readyState: 'READY', alias: ['demo.example.com'] }), { status: 200 });
      return new Response(JSON.stringify({ error: { message: 'nope' } }), { status: 403 });
    }) as unknown as typeof fetch;
    const v = new VercelDeploymentProvider({ token: 'tok_secret', teamId: 'team_1', fetchImpl });

    expect(await v.createProject({ name: 'demo' })).toEqual({ id: 'prj_1', name: 'demo' });
    const d = await v.deploy({ projectId: 'prj_1', files: [{ path: 'index.html', content: '<p>hi</p>' }], alias: 'demo.example.com' });
    expect(d).toMatchObject({ id: 'dpl_1', state: 'QUEUED', url: 'https://demo.example.com' });
    const post = calls.find((c) => c.url.includes('/v13/deployments?'))!;
    expect(post.url).toContain('teamId=team_1');
    expect(post.auth).toBe('Bearer tok_secret');
    expect(Buffer.from(post.body.files[0].data, 'base64').toString()).toBe('<p>hi</p>');
    expect(calls.some((c) => c.url.includes('/aliases'))).toBe(true);
    expect(await v.getDeployment('dpl_1')).toMatchObject({ state: 'READY', url: 'https://demo.example.com' });

    const err = await v.deleteProject('x').catch((e: Error) => e.message);
    expect(err).toMatch(/HTTP 403/);
    expect(String(err)).not.toContain('tok_secret');
  });

  it('github provider creates a private repo and pushes files', async () => {
    const calls: string[] = [];
    const fetchImpl = (async (url: string, init: RequestInit) => {
      calls.push(`${init.method} ${url.replace('https://api.github.com', '')}`);
      if (url.endsWith('/repos/acme/site')) return new Response('{}', { status: 404 });
      if (url.endsWith('/user')) return new Response(JSON.stringify({ login: 'acme' }), { status: 200 });
      if (url.endsWith('/user/repos')) {
        expect(JSON.parse(String(init.body))).toMatchObject({ name: 'site', private: true });
        return new Response(JSON.stringify({ html_url: 'https://github.com/acme/site' }), { status: 201 });
      }
      if (init.method === 'GET') return new Response('{}', { status: 404 });
      return new Response('{}', { status: 201 });
    }) as unknown as typeof fetch;
    const g = new GithubRepositoryProvider({ token: 't', owner: 'acme', fetchImpl });
    const repo = await g.ensureRepository('site');
    expect(repo.url).toBe('https://github.com/acme/site');
    await g.pushFiles(repo, [{ path: 'a/index.html', content: 'x' }], 'msg');
    expect(calls).toContain('PUT /repos/acme/site/contents/a/index.html');
  });
});

describe('assertNoSecrets', () => {
  it('blocks publishing when any file contains a secret and ignores short/empty ones', () => {
    expect(() => assertNoSecrets([{ path: 'index.html', content: 'ok <b>hi</b>' }], ['super-secret-value', undefined, 'abc'])).not.toThrow();
    expect(() => assertNoSecrets([{ path: 'index.html', content: 'leak super-secret-value here' }], ['super-secret-value'])).toThrow(/platform secret/);
  });
});
