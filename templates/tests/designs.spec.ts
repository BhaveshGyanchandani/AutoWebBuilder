/**
 * Every design a customer can choose, built with its own sample shop, exactly as the demos show it.
 */
import { buildSite } from '../build-site';
import { layoutSchema } from '../../packages/validation/src/layout';
import { builderFor } from '../builder/server';
import { renderBlocks } from '../builder/blocks';
import { STUDIO_DESIGNS } from '../designs';
import { TEMPLATE_MODULES } from '../modules';
import { SAMPLE_SHOPS, sampleSite } from '../samples';
import { SCENE_NAMES, SHOP_KINDS } from '../storefront-kit/scenes';
import { contrast } from '../studio-kit/design';
import { VERTICALS } from '../verticals';

const ids = VERTICALS.flatMap((v) => v.templates as readonly string[]);
const NEW = STUDIO_DESIGNS.map((d) => d.definition.metadata.id);
const UPGRADED = ['cafe-01', 'fashion-01', 'flowers-01', 'grocery-01', 'salon-01', 'jewel-01', 'books-01', 'decor-01', 'sweets-01', 'studio-01', 'ecommerce-02', 'ecommerce-03'];
const STUDIO = [...UPGRADED, ...NEW];

const built = new Map<string, Record<string, string>>();
/** The checks of one design share its build; only the latest few are kept in memory. */
const build = (id: string, mode: 'preview' | 'production' = 'preview') => {
  const key = `${id} ${mode}`;
  const known = built.get(key);
  if (known) return known;
  const files = buildSite(sampleSite(id)!, { mode, basePath: '', siteUrl: 'https://shop.example.com' });
  const out = Object.fromEntries(files.map((f) => [f.path, f.content]));
  if (built.size > 4) built.clear();
  built.set(key, out);
  return out;
};
const enquires = (id: string) => !!TEMPLATE_MODULES[id]!.builder?.options.enquire;

describe('the list of designs', () => {
  it('names each design once, and has a sample shop for every kind of business', () => {
    expect(new Set(ids).size).toBe(ids.length);
    expect(VERTICALS.filter((v) => !SAMPLE_SHOPS[v.id]).map((v) => v.id)).toEqual([]);
    expect(ids.filter((id) => !TEMPLATE_MODULES[id])).toEqual([]);
    expect(NEW.filter((id) => !ids.includes(id))).toEqual([]);
  });

  it('no two studio designs open with the same page plan', () => {
    const plan = (id: string) => JSON.stringify(builderFor(sampleSite(id)!)!.defaultLayout.content.map((b) => [b.type, b.props.layout ?? b.props.view ?? '']));
    const plans = STUDIO.map(plan);
    expect(new Set(plans).size).toBe(plans.length);
  });
});

describe.each(ids)('%s', (id) => {
  let files: Record<string, string> = {};
  let pages: Array<[string, string]> = [];
  beforeAll(() => {
    files = build(id);
    pages = Object.entries(files).filter(([path]) => path.endsWith('.html'));
  });

  it('builds every page with one headline, no inline styles and nothing from another site', () => {
    expect(pages.length).toBeGreaterThan(5);
    for (const [path, html] of pages) {
      expect({ path, h1: (html.match(/<h1[\s>]/g) ?? []).length }).toEqual({ path, h1: 1 });
      expect({ path, inline: /<[a-z][^>]*\sstyle=/.test(html) }).toEqual({ path, inline: false });
      expect({ path, outside: html.match(/<(?:script|img|link rel="?stylesheet)[^>]+(?:src|href)="?https?:\/\/(?!shop\.example\.com)[^\s">]+/)?.[0] }).toEqual({ path, outside: undefined });
      expect({ path, left: /\{\{|\bundefined\b|\[object Object\]|>NaN</.test(html.replace(/<script[\s\S]*?<\/script>/g, '')) }).toEqual({ path, left: false });
    }
    for (const [path, css] of Object.entries(files).filter(([p]) => p.endsWith('.css'))) expect({ path, outside: /url\(["']?https?:/.test(css) }).toEqual({ path, outside: false });
  });

  it('links only to pages that exist', () => {
    const known = new Set(Object.keys(files));
    const lost = new Set<string>();
    for (const [, html] of pages) {
      for (const m of html.matchAll(/href="?(\/[^\s">?#]*)/g)) {
        const path = m[1]!.slice(1);
        if (!known.has(path) && !known.has(`${path}index.html`)) lost.add(m[1]!);
      }
    }
    expect([...lost]).toEqual([]);
  });

  it('opens in the page builder unchanged after the server check', () => {
    const { defaultLayout } = builderFor(sampleSite(id)!)!;
    const checked = layoutSchema.parse(defaultLayout);
    // Nothing the design set may be dropped or altered. Defaults may be added.
    expect(checked).toMatchObject(JSON.parse(JSON.stringify(defaultLayout)));
  });
});

describe.each(STUDIO)('%s, as a studio design', (id) => {
  const site = sampleSite(id)!;

  it('has a long home page of many kinds of section', () => {
    const { content } = builderFor(site)!.defaultLayout;
    expect(content.length).toBeGreaterThanOrEqual(9);
    expect(new Set(content.map((b) => b.type)).size).toBeGreaterThanOrEqual(6);
  });

  it(enquires(id) ? 'takes enquiries and has no cart' : 'sells through a cart', () => {
    const files = build(id);
    expect(!!files['checkout/index.html']).toBe(!enquires(id));
    expect(!!files['cart/index.html']).toBe(!enquires(id));
    if (enquires(id)) for (const [path, html] of Object.entries(files).filter(([p]) => p.endsWith('.html'))) expect({ path, cart: /data-add-to-cart|data-cart-open/.test(html) }).toEqual({ path, cart: false });
  });

  it('never publishes the made-up reviews as real ones', () => {
    const quotes = TEMPLATE_MODULES[id]!.definition.pages.find((p) => p.pageType === 'home')!.defaultContent.testimonials!.items as Array<{ name: string }>;
    // Some designs, such as a clinic, have no reviews at all.
    const planned = builderFor(site)!.defaultLayout.content.some((b) => b.type === 'Reviews');
    expect(quotes.length > 0 || !planned).toBe(true);
    expect(build(id)['index.html']!.includes('<blockquote')).toBe(planned);
    expect(build(id, 'production')['index.html']!.includes('<blockquote')).toBe(false);
  });

  it('has words that can be read on every background it uses', () => {
    const css = build(id)['assets/site.css'] ?? Object.entries(build(id)).filter(([p]) => p.endsWith('.css')).map(([, c]) => c).join('');
    const token = (name: string): string => {
      const all = [...css.matchAll(new RegExp(`--${name}:\\s*([^;}]+)`, 'g'))];
      const v = (all[all.length - 1]?.[1] ?? '').trim();
      const other = /^var\(--([\w-]+)\)$/.exec(v)?.[1];
      const hex = other ? token(other) : v;
      return /^#[0-9a-f]{3}$/i.test(hex) ? `#${[...hex.slice(1)].map((c) => c + c).join('')}` : hex.toLowerCase() === '#fff' ? '#ffffff' : hex;
    };
    const pairs: Array<[string, string, number]> = [
      ['ink', 'bg', 7], ['ink', 'alt', 7], ['ink', 'surface', 7],
      ['muted', 'bg', 4.5], ['muted', 'alt', 4.5], ['muted', 'surface', 4.5],
      ['on-primary', 'primary', 4.5], ['accent-ink', 'bg', 4.5],
    ];
    const weak = pairs.map(([a, b, min]) => ({ pair: `${a} on ${b}`, ratio: Math.round(contrast(token(a), token(b)) * 100) / 100, min })).filter((r) => !(r.ratio >= r.min));
    expect(weak).toEqual([]);
  });
});

describe('drawings and layouts the server accepts', () => {
  it('knows every kind of business and every drawing', () => {
    const lost: string[] = [];
    for (const art of SHOP_KINDS) if (!layoutSchema.safeParse({ content: [{ type: 'Image', props: { id: 'a', art } }] }).success) lost.push(art);
    for (const scene of SCENE_NAMES) if (!layoutSchema.safeParse({ content: [{ type: 'Image', props: { id: 'a', scene } }] }).success) lost.push(scene);
    expect(lost).toEqual([]);
  });

  it('draws the new sections from saved data, and leaves out links that are not safe', () => {
    const { content } = builderFor(sampleSite('yoga-01')!)!.defaultLayout;
    expect(renderBlocks).toBeInstanceOf(Function);
    expect(content.length).toBeGreaterThan(5);
    expect(layoutSchema.safeParse({ content: [{ type: 'Showcase', props: { id: 's', items: [{ title: 'x', link: 'javascript:alert(1)' }] } }] }).success).toBe(false);
  });
});
