import vm from 'node:vm';
import { TEMPLATE_DEFINITIONS, buildSite, getTemplateDefinition, hasTemplate } from '../index';
import type { PublicCategory, PublicProduct, SiteData, SiteFile } from '../types';

const cats: PublicCategory[] = [
  { id: 'c1', name: 'Furniture', slug: 'furniture', description: null, count: 0 },
  { id: 'c2', name: 'Home decor', slug: 'home-decor', description: 'Small things that make a home.', count: 0 },
];

function product(i: number, over: Partial<PublicProduct> = {}): PublicProduct {
  const cat = i % 2 ? { id: 'c1', name: 'Furniture', slug: 'furniture' } : { id: 'c2', name: 'Home decor', slug: 'home-decor' };
  return {
    id: `p${i}`, slug: `item-${i}`, name: `Item ${i}`, description: 'Solid and well made.\n\nEasy to care for.', sku: `SKU-${i}`,
    price: `${50 + i}.00`, discountPrice: null, image: null, images: [], category: cat, attributes: null,
    inStock: true, stock: 'in', createdAt: new Date(Date.UTC(2026, 0, 1 + i)).toISOString(), ...over,
  };
}

const site = (products: PublicProduct[] = Array.from({ length: 30 }, (_, i) => product(i)), content: SiteData['config']['content'] = {}, extra: Partial<SiteData['config']> = {}): SiteData => ({
  websiteId: 'w1', apiUrl: 'https://api.example.com', products, categories: cats,
  config: { templateId: 'ecommerce-01', companyName: 'Walnut & Oak', businessType: 'Furniture', theme: {}, content, ...extra },
});

const index = (files: SiteFile[]) => Object.fromEntries(files.map((f) => [f.path, f]));
const prod = (s: SiteData) => index(buildSite(s, { mode: 'production', siteUrl: 'https://walnut.example.com' }));

describe('ecommerce-01 registry', () => {
  it('is registered as a template with five editable pages', () => {
    expect(hasTemplate('ecommerce-01')).toBe(true);
    const def = getTemplateDefinition('ecommerce-01')!;
    expect(def.pages.map((p) => p.pageType)).toEqual(['home', 'shop', 'about', 'contact', 'global']);
    expect(def.metadata.version).toBe('2.0.0');
    expect(TEMPLATE_DEFINITIONS.map((t) => t.metadata.id)).toEqual(['ecommerce-01', 'ecommerce-02', 'ecommerce-03', 'bakery-01', 'bakery-02', 'bakery-03', 'instrument-01', 'instrument-02', 'cafe-01', 'fashion-01', 'flowers-01', 'grocery-01', 'custom-01', 'salon-01', 'jewel-01', 'books-01', 'decor-01', 'sweets-01', 'studio-01', 'restaurant-02', 'kitchen-01', 'organic-01', 'icecream-01', 'spices-01', 'footwear-01', 'ethnic-01', 'beauty-01', 'barber-01', 'optical-01', 'furniture-01', 'nursery-01', 'crafts-01', 'hardware-01', 'repair-01', 'interior-01', 'gym-01', 'yoga-01', 'clinic-01', 'pharmacy-01', 'sports-01', 'electronics-01', 'toys-01', 'pets-01', 'stationery-01', 'auto-01', 'education-01', 'photography-01', 'events-01', 'consulting-01', 'realestate-01', 'hotel-01', 'travel-01', 'removals-01', 'atelier-01', 'architect-01', 'driving-01', 'tasting-01', 'cafe-02', 'grocery-02', 'sweets-02', 'kitchen-02', 'organic-02', 'icecream-02', 'spices-02', 'footwear-02', 'barber-02', 'optical-02', 'decor-02', 'nursery-02', 'crafts-02', 'hardware-02', 'repair-02', 'removals-02', 'gym-02', 'yoga-02', 'clinic-02', 'pharmacy-02', 'sports-02', 'instrument-03', 'flowers-02', 'books-02', 'ecommerce-04', 'electronics-02', 'toys-02', 'pets-02', 'stationery-02', 'auto-02', 'studio-02', 'education-02', 'driving-02', 'events-02', 'consulting-02', 'realestate-02', 'travel-02', 'tasting-02', 'restaurant-03', 'fashion-02', 'salon-02', 'jewel-02', 'atelier-02', 'architect-02', 'ethnic-02', 'beauty-02', 'furniture-02', 'interior-02', 'photography-02', 'hotel-02', 'business-01', 'restaurant-01', 'portfolio-01']);
  });

  it('every page schema and default value is consistent', () => {
    for (const p of getTemplateDefinition('ecommerce-01')!.pages) {
      for (const [section, fields] of Object.entries(p.defaultContent)) {
        for (const field of Object.keys(fields)) {
          expect({ page: p.pageType, field: `${section}.${field}`, known: p.schema.sections[section]?.[field] !== undefined }).toMatchObject({ known: true });
        }
      }
    }
  });
});

describe('ecommerce-01 site structure', () => {
  const out = prod(site());

  it('generates every page of a real store', () => {
    for (const p of ['index.html', 'shop/index.html', 'about/index.html', 'contact/index.html', 'cart/index.html', 'checkout/index.html', '404.html', 'assets/catalog.json', 'sitemap.xml', 'robots.txt']) {
      expect(out[p]).toBeDefined();
    }
    expect(Object.keys(out).filter((p) => /^product\/[^/]+\/index\.html$/.test(p))).toHaveLength(30);
  });

  it('paginates the shop and categories statically (12 per page)', () => {
    expect(Object.keys(out).filter((p) => /^shop\/(page\/\d+\/)?index\.html$/.test(p))).toHaveLength(3); // 30 / 12 -> 3
    expect(out['shop/page/3/index.html']).toBeDefined();
    expect(out['shop/page/4/index.html']).toBeUndefined();
    expect(Object.keys(out).filter((p) => /^category\/furniture\//.test(p))).toHaveLength(2); // 15 / 12 -> 2
    const p2 = out['shop/page/2/index.html']!.content;
    expect(p2).toContain('rel="prev" href="/shop/"');
    expect(p2).toContain('rel="next" href="/shop/page/3/"');
    expect(p2).toContain('Showing 13–24 of 30');
    expect(out['shop/index.html']!.content.match(/data-product="/g)).toHaveLength(12);
    expect(out['shop/page/3/index.html']!.content.match(/data-product="/g)).toHaveLength(6);
  });

  it('respects a custom page size from System_design_and_optimization', () => {
    const small = index(buildSite(site(), { siteUrl: 'https://x.example.com', systemDesign: { pagination: { pageSize: 5 } } }));
    expect(Object.keys(small).filter((p) => /^shop\/(page\/\d+\/)?index\.html$/.test(p))).toHaveLength(6);
  });

  it('writes a compact JSON catalogue for client-side search, filters and cart', () => {
    const catalog = JSON.parse(out['assets/catalog.json']!.content);
    expect(catalog).toHaveLength(30);
    expect(catalog[0]).toEqual(expect.objectContaining({ i: expect.any(String), s: expect.any(String), n: expect.any(String), p: expect.any(String), st: 'in' }));
    expect(JSON.stringify(catalog)).not.toContain('description'); // trimmed to what the browser needs
  });

  it('sitemap lists products and categories, but not cart/checkout/404', () => {
    const xml = out['sitemap.xml']!.content;
    expect(xml).toContain('https://walnut.example.com/product/item-3/');
    expect(xml).toContain('https://walnut.example.com/category/furniture/');
    expect(xml).not.toMatch(/\/cart\/|\/checkout\/|404/);
    expect(out['robots.txt']!.content).toContain('Disallow: /cart/');
  });
});

describe('ecommerce-01 product pages', () => {
  const imgs = [{ url: 'https://cdn.example.com/a.jpg', alt: 'Front' }, { url: 'https://cdn.example.com/b.jpg', alt: 'Side' }];
  const products = [
    product(1, { name: 'Walnut Desk', images: imgs, image: imgs[0], discountPrice: '40.00', price: '60.00', attributes: { Material: 'Walnut', Weight: '12kg' }, stock: 'low' }),
    product(2, { name: 'Sold Out Chair', stock: 'out', inStock: false }),
    product(3, { name: 'Oak Table' }),
  ];
  const out = prod(site(products));
  const page = out['product/item-1/index.html']!.content;

  it('shows price, savings, availability, gallery, specs, policies and related products', () => {
    expect(page).toContain('<h1>Walnut Desk</h1>');
    expect(page).toContain('$40.00');
    expect(page).toContain('Save 33%');
    expect(page).toContain('Selling fast: low stock');
    expect(page.match(/data-thumb="/g)).toHaveLength(2);
    expect(page).toContain('Walnut</td>');
    expect(page).toContain('<summary>Shipping</summary>');
    expect(page).toContain('<summary>Returns</summary>');
    expect(page).toContain('You may also like');
    expect(page).toContain('data-product-page');
  });

  it('disables buying a sold-out product', () => {
    const sold = out['product/item-2/index.html']!.content;
    expect(sold).toContain('Currently sold out');
    expect(sold).toMatch(/<button[^>]*data-add="p2"[^>]*disabled/);
  });

  it('describes the product to search engines (JSON-LD + canonical + Open Graph)', () => {
    const ld = [...page.matchAll(/<script type="application\/ld\+json">([^<]+)<\/script>/g)].map((m) => JSON.parse(m[1]!));
    const p = ld.find((o) => o['@type'] === 'Product');
    expect(p).toMatchObject({ name: 'Walnut Desk', sku: 'SKU-1', offers: { priceCurrency: 'USD', price: '40.00', availability: 'https://schema.org/InStock', url: 'https://walnut.example.com/product/item-1/' } });
    expect(ld.some((o) => o['@type'] === 'BreadcrumbList')).toBe(true);
    expect(page).toContain('<link rel="canonical" href="https://walnut.example.com/product/item-1/">');
    expect(page).toContain('property="og:type" content="product"');
    expect(page).toContain('property="og:image" content="https://cdn.example.com/a.jpg"');
    expect(JSON.parse(/"availability":"([^"]+)"/.exec(out['product/item-2/index.html']!.content)![0].replace(/^/, '{').concat('}')).availability).toBe('https://schema.org/OutOfStock');
  });
});

describe('ecommerce-01 content', () => {
  it('builds a complete, good-looking store from nothing but defaults', () => {
    const out = prod(site([]));
    expect(out['index.html']!.content).toContain('Everyday pieces, made to last.');
    expect(out['index.html']!.content).toContain('New season · Walnut &amp; Oak'); // {{company}} substituted
    expect(out['index.html']!.content).toContain('Products will appear here');
    expect(out['shop/index.html']!.content).toContain('No products here yet');
    expect(out['about/index.html']!.content).toContain('About Walnut &amp; Oak');
    expect(JSON.parse(out['assets/catalog.json']!.content)).toEqual([]);
  });

  it('customer content overrides defaults, field by field', () => {
    const out = prod(site(undefined, { home: { hero: { title: 'Handmade in Pune' } }, global: { announcement: { text: 'Diwali sale: 20% off' } } }));
    expect(out['index.html']!.content).toContain('Handmade in Pune');
    expect(out['index.html']!.content).toContain('Diwali sale: 20% off');
    expect(out['index.html']!.content).toContain('Discover a carefully chosen collection'); // untouched field keeps its default
  });

  it('hides sections a customer deliberately empties', () => {
    const out = prod(site(undefined, { home: { testimonials: { title: 'x', items: [] }, promo: { title: '' } } }));
    expect(out['index.html']!.content).not.toContain('Loved by our customers');
    expect(out['index.html']!.content).not.toContain('class="promo"');
  });

  it('honours theme colours safely and rejects injection', () => {
    const ok = prod(site(undefined, {}, { theme: { primaryColor: '#112233' } }));
    expect(Object.values(ok).find((f) => f.path.endsWith('.css'))!.content).toContain('--primary:#112233');
    const bad = prod(site(undefined, {}, { theme: { primaryColor: 'red;}</style><script>x</script>', fontFamily: 'a;}' } }));
    expect(Object.values(bad).find((f) => f.path.endsWith('.css'))!.content).toContain('--primary:#2b2a27');
    expect(JSON.stringify(Object.values(bad).map((f) => f.content))).not.toContain('<script>x</script>');
  });
});

describe('ecommerce-01 security', () => {
  const evil = '<img src=x onerror=alert(1)>"><script>alert(2)</script>';
  const out = prod(site([product(1, { name: evil, description: evil, category: { id: 'c1', name: evil, slug: 'furniture' } })], { home: { hero: { title: evil } } }, { companyName: evil }));

  it('escapes customer text everywhere (HTML, attributes, JSON-LD, config)', () => {
    for (const f of Object.values(out)) {
      if (!f.path.endsWith('.html')) continue;
      expect({ path: f.path, raw: f.content.includes('<img src=x') || f.content.includes('<script>alert') }).toEqual({ path: f.path, raw: false });
    }
    expect(out['product/item-1/index.html']!.content).toContain('&lt;img src=x onerror=alert(1)&gt;');
    expect(out['product/item-1/index.html']!.content).not.toMatch(/<script type="application\/ld\+json">[^<]*<(?!\/script>)/); // a raw `<` inside JSON-LD would be injectable (it must be escaped)
  });

  it('ships a strict CSP and no inline executable code on any page', () => {
    for (const f of Object.values(out)) {
      if (!f.path.endsWith('.html')) continue;
      expect(f.content).not.toMatch(/<script>(?!<)/);
      expect(f.content).not.toMatch(/ style="/);
      const csp = /Content-Security-Policy" content="([^"]+)"/.exec(f.content)![1]!;
      expect(csp).not.toContain('unsafe-inline');
    }
  });

  it('rejects javascript: URLs from content and logo', () => {
    const o = prod(site(undefined, { home: { hero: { image: { url: 'javascript:alert(1)' } } } }, { logo: 'javascript:alert(1)' }));
    expect(o['index.html']!.content).not.toContain('javascript:');
  });
});

describe('ecommerce-01 accessibility + performance basics', () => {
  const out = prod(site());
  const htmlFiles = Object.values(out).filter((f) => f.path.endsWith('.html'));

  it('every page has lang, a skip link, exactly one h1, a main landmark and alt text', () => {
    for (const f of htmlFiles) {
      expect({ p: f.path, lang: /<html lang="en">/.test(f.content) }).toEqual({ p: f.path, lang: true });
      expect(f.content).toContain('class="skip"');
      expect({ p: f.path, h1: (f.content.match(/<h1[\s>]/g) ?? []).length }).toEqual({ p: f.path, h1: 1 });
      expect(f.content).toContain('<main id="main">');
      for (const img of f.content.match(/<img\b[^>]*>/g) ?? []) expect(img).toMatch(/\salt=/);
    }
  });

  it('HTML is small because CSS/JS are shared, minified, immutable assets', () => {
    const home = out['index.html']!.content;
    expect(Buffer.byteLength(home)).toBeLessThan(30_000);
    const assets = Object.keys(out).filter((p) => p.startsWith('assets/') && /\.(css|js)$/.test(p));
    expect(assets.length).toBe(3); // css + sd-runtime + storefront js, shared by all pages
    expect(assets.every((a) => /\.[0-9a-f]{10}\.(css|js)$/.test(a))).toBe(true);
  });

  it('the browser scripts are syntactically valid JavaScript', () => {
    for (const p of Object.keys(out).filter((x) => x.endsWith('.js'))) expect(() => new vm.Script(out[p]!.content, { filename: p })).not.toThrow();
  });

  it('only the hero is prioritised; other images lazy-load', () => {
    const imgs = [{ url: 'https://i.example.com/1.jpg', alt: 'one' }];
    const products = [product(1, { images: imgs, image: imgs[0] }), product(2, { images: imgs, image: imgs[0] }), product(3, { images: imgs, image: imgs[0] })];
    // With the owner's hero photo that photo is the priority image; the built-in illustration needs none.
    const o = prod(site(products, { home: { hero: { image: imgs[0] } } }));
    expect(prod(site(products))['index.html']!.content).not.toContain('fetchpriority="high"');
    const home = o['index.html']!.content;
    expect((home.match(/fetchpriority="high"/g) ?? []).length).toBe(1);
    expect(home).toContain('loading="lazy"');
  });
});

describe('ecommerce-01 preview mode', () => {
  const out = index(buildSite(site(), { mode: 'preview', basePath: '/preview/w1/tok' }));

  it('keeps every link and asset inside the preview', () => {
    const home = out['index.html']!.content;
    expect(home).toContain('href="/preview/w1/tok/shop/"');
    expect(home).toContain('href="/preview/w1/tok/product/item-29/"');
    expect(home).not.toMatch(/href="\/(shop|about|product|cart)/);
    expect(home).toMatch(/href="\/preview\/w1\/tok\/assets\/site\.[0-9a-f]{10}\.css"/);
    expect(home).toContain('noindex');
    expect(out['sitemap.xml']).toBeUndefined();
    const config = JSON.parse(/id="sf-config">([^<]+)</.exec(home)![1]!);
    expect(config).toMatchObject({ mode: 'preview', basePath: '/preview/w1/tok', catalogUrl: '/preview/w1/tok/assets/catalog.json' });
  });
});

describe('every registered template flows through the same pipeline', () => {
  it.each(TEMPLATE_DEFINITIONS.map((t) => t.metadata.id))('%s gets assets, CSP, SEO and headers automatically', (id) => {
    const def = getTemplateDefinition(id)!;
    const content = Object.fromEntries(def.pages.map((p) => [p.pageType, p.defaultContent]));
    const s: SiteData = { ...site([product(1)], content), config: { templateId: id, companyName: 'Acme', businessType: 'x', theme: {}, content } };
    const out = prod(s);
    const home = out['index.html']!.content;
    expect(home).toContain('<!doctype html>');
    expect(home).toMatch(/Content-Security-Policy/);
    expect(home).toContain('<link rel="canonical"');
    expect(home).not.toMatch(/<style>/);
    expect(out['sitemap.xml']).toBeDefined();
    expect(out['_headers']).toBeDefined();
    expect(out['vercel.json']).toBeDefined();
    expect(Object.keys(out).some((p) => /^assets\/site\.[0-9a-f]{10}\.css$/.test(p))).toBe(true);
  });

  it('rejects unknown templates with a clear error', () => {
    expect(() => buildSite({ ...site(), config: { ...site().config, templateId: 'nope-99' } })).toThrow(/Unknown template/);
  });
});
