import vm from 'node:vm';
import { TEMPLATE_DEFINITIONS, VERTICALS, buildSite, getTemplateDefinition } from '../index';
import type { PublicProduct, SiteData, SiteFile } from '../types';

const cat = { id: 'c1', name: 'Breads', slug: 'breads' };
const product = (i: number, over: Partial<PublicProduct> = {}): PublicProduct => ({
  id: `p${i}`, slug: `loaf-${i}`, name: `Loaf ${i}`, description: 'Crusty.', sku: `B-${i}`, price: '200.00', discountPrice: null,
  image: null, images: [], category: cat, attributes: null, inStock: true, stock: 'in', createdAt: new Date(Date.UTC(2026, 0, 1 + i)).toISOString(), ...over,
});
const site = (templateId: string, content: SiteData['config']['content'] = {}, products = Array.from({ length: 15 }, (_, i) => product(i))): SiteData => ({
  websiteId: 'w1', apiUrl: 'https://api.example.com', products,
  categories: [{ ...cat, description: null, count: products.length }],
  config: { templateId, companyName: 'Crumb & Co', businessType: 'Bakery', theme: {}, currency: 'INR', content },
});
const build = (s: SiteData) => Object.fromEntries(buildSite(s, { siteUrl: 'https://crumb.example.com' }).map((f) => [f.path, f])) as Record<string, SiteFile>;

describe.each(['bakery-01', 'bakery-02', 'bakery-03'])('%s', (id) => {
  const out = build(site(id));
  const html = Object.values(out).filter((f) => f.path.endsWith('.html'));

  it('has Home, Service, Product, Gallery, Contact, product pages, cart and checkout', () => {
    for (const p of ['index.html', 'service/index.html', 'product/index.html', 'product/page/2/index.html', 'gallery/index.html', 'contact/index.html', 'cart/index.html', 'checkout/index.html', '404.html', 'category/breads/index.html', 'product/loaf-3/index.html']) {
      expect({ p, built: !!out[p] }).toEqual({ p, built: true });
    }
    expect(getTemplateDefinition(id)!.pages.map((x) => x.pageType)).toEqual(['home', 'service', 'product', 'gallery', 'contact', 'global']);
  });

  it('every internal link on every page leads to a page that exists', () => {
    const broken = new Set<string>();
    for (const f of html) {
      for (const m of f.content.matchAll(/<a\b[^>]*?\shref="(\/[^"#?]*)/g)) {
        const target = m[1] === '/' ? 'index.html' : `${m[1]!.slice(1)}index.html`;
        if (!out[target]) broken.add(`${f.path} -> ${m[1]}`);
      }
    }
    expect([...broken]).toEqual([]);
  });

  it('keeps the shared protections: strict CSP, one h1, valid scripts, sitemap', () => {
    for (const f of html) {
      const csp = /Content-Security-Policy" content="([^"]+)"/.exec(f.content)![1]!;
      expect(csp).not.toContain('unsafe-inline');
      expect({ p: f.path, h1: (f.content.match(/<h1[\s>]/g) ?? []).length }).toEqual({ p: f.path, h1: 1 });
    }
    for (const p of Object.keys(out).filter((x) => x.endsWith('.js'))) expect(() => new vm.Script(out[p]!.content)).not.toThrow();
    expect(out['sitemap.xml']!.content).toContain('https://crumb.example.com/gallery/');
    expect(out['sitemap.xml']!.content).toContain('https://crumb.example.com/product/loaf-3/');
  });

  it('draws bakery artwork for products without photos', () => {
    const css = Object.values(out).find((f) => f.path.endsWith('.css'))!.content;
    expect(css).toContain('data:image/svg+xml');
  });

  it('gallery shows owner photos (with a lightbox) and ignores unsafe URLs', () => {
    const g = build(site(id, { gallery: { photos: { items: [{ title: 'Real', url: 'https://img.example.com/a.jpg' }, { title: '<b>x</b>', url: 'javascript:alert(1)' }] } } }))['gallery/index.html']!.content;
    expect(g).toContain('data-lightbox="https://img.example.com/a.jpg"');
    expect(g).not.toContain('javascript:');
    expect(g).not.toContain('<b>x</b>');
  });

  it('builds with no products at all', () => {
    const empty = build(site(id, {}, []));
    expect(empty['index.html']).toBeDefined();
    expect(empty['product/index.html']!.content).toContain('No products here yet');
  });
});

describe('branches and leaves', () => {
  it('every leaf in the tree is a real template, and appears once', () => {
    const leaves = VERTICALS.flatMap((v) => [...v.templates]);
    expect(new Set(leaves).size).toBe(leaves.length);
    for (const id of leaves) expect(TEMPLATE_DEFINITIONS.map((d) => d.metadata.id)).toContain(id);
  });

  it.each(['instrument-01', 'instrument-02'])('%s builds a working store with its own wording', (id) => {
    const out = build(site(id));
    for (const p of ['index.html', 'shop/index.html', 'about/index.html', 'contact/index.html', 'product/loaf-3/index.html', 'checkout/index.html']) expect(out[p]).toBeDefined();
    expect(out['index.html']!.content).toContain('Crumb &amp; Co');
    expect(out['index.html']!.content).not.toContain('Atelier');
  });
});
