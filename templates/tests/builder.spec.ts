import { unpair } from '../builder/presets';
import { VERTICALS } from '../verticals';
import { typeCss } from '../builder/type';
import { LOOKS, looksCss } from '../builder/looks';
import { PAGE_TEMPLATES } from '../builder/library';
import { layoutSchema, saveSectionsSchema, saveSiteSchema, saveStyleSchema } from '../../packages/validation/src/layout';
import { styleCss } from '../builder/style';
import { PARTS, partsCss } from '../theme/colours';
import { menuFor } from '../builder/site';
import { renderToStaticMarkup } from 'react-dom/server';
import { createElement, Fragment } from 'react';
import { layoutCss, renderBlocks, type BuilderEnv } from '../builder/blocks';
import { designCss } from '../builder/design';
import { scopeCss } from '../builder/code';
import { composed } from '../builder/presets';
import { buildSite } from '../build-site';
import { builderFor } from '../builder/server';
import type { SiteData } from '../types';
import { SECTION_TEMPLATES, withNewIds } from '../builder/library';

const env = { ctx: { companyName: 'Crumb', href: (p: string) => `/base${p}` }, products: [], categories: [] } as unknown as BuilderEnv;
const html = (content: unknown[]) => renderToStaticMarkup(createElement(Fragment, null, renderBlocks({ content: content as never }, env)));
const block = (type: string, props: Record<string, unknown>) => ({ type, props: { id: `${type}-1`, ...props } });

describe('page builder', () => {
  it('escapes owner text and drops unsafe links', () => {
    const out = html([
      block('Heading', { title: '<script>alert(1)</script>' }),
      block('Button', { label: 'Go', link: 'javascript:alert(1)' }),
      block('Button', { label: 'Contact', link: '/contact/' }),
    ]);
    expect(out).not.toContain('<script>');
    expect(out).not.toContain('javascript:');
    expect(out).toContain('href="/base/contact/"');
  });

  it('renders nested blocks, keeps one h1, uses no inline styles and skips unknown types', () => {
    const hero = () => block('Hero', { title: 'Hello' });
    const out = html([block('Columns', { columns: '2', first: [hero()], second: [hero()] }), block('Nope', {})]);
    expect(out.match(/<h1/g)).toHaveLength(1);
    expect(out.match(/Hello/g)).toHaveLength(2);
    expect(out).not.toContain('style=');
  });

  it('draws a collage from safe picture links only', () => {
    const items = [{ image: 'https://example.com/a.webp', alt: 'Loaf' }, { image: 'javascript:alert(1)', alt: 'x' }];
    const out = html([block('Collage', { items, layout: 'feature', columns: '4' })]);
    expect(out.match(/<img/g)).toHaveLength(1);
    expect(out).toContain('lay-feature n4');
    expect(layoutSchema.safeParse({ content: [block('Collage', { items })] }).success).toBe(false);
    expect(layoutSchema.safeParse({ content: [block('Collage', { items: items.slice(0, 1) })] }).success).toBe(true);
  });

  it('refuses unsafe or unknown documents when saving', () => {
    const ok = (content: unknown[]) => layoutSchema.safeParse({ content }).success;
    expect(ok([block('Section', { content: [block('Text', { text: 'Hi' })] })])).toBe(true);
    expect(ok([block('Button', { link: 'javascript:alert(1)' })])).toBe(false);
    expect(ok([block('Image', { image: 'data:text/html,x' })])).toBe(false);
    expect(ok([block('Script', {})])).toBe(false);
    let deep: unknown = block('Text', {});
    for (let i = 0; i < 5; i++) deep = block('Section', { content: [deep] });
    expect(ok([deep])).toBe(false);
  });
});

describe('pages and menu', () => {
  const nav: Array<[string, string, string]> = [['home', '/', 'Home'], ['contact', '/contact/', 'Contact']];

  it('keeps the owner order and names, adds new pages last and never hides Home', () => {
    const menu = menuFor(nav, [{ slug: 'story', title: 'Our story' }], [{ path: '/contact/', label: 'Say hello' }, { path: '/', label: 'Start', hidden: true }, { path: '/gone/', label: 'x' }]);
    expect(menu.map((m) => m.label)).toEqual(['Say hello', 'Start', 'Our story']);
    expect(menu.every((m) => !m.hidden)).toBe(true);
  });

  it('refuses page addresses that are taken or unsafe', () => {
    const ok = (slug: string) => saveSiteSchema.safeParse({ pages: [{ slug, title: 'T' }], menu: [] }).success;
    expect(ok('our-story')).toBe(true);
    for (const slug of ['cart', 'product', 'home', '../x', 'A B']) expect(ok(slug)).toBe(false);
    expect(saveSiteSchema.safeParse({ pages: [], menu: [{ path: 'https://evil.test/', label: 'x' }] }).success).toBe(false);
  });
});

describe('site style', () => {
  it('lets a part leave the common colour and keeps the part names in step', () => {
    expect(partsCss()).toContain('--button-bg:var(--primary)');
    expect(partsCss({ button: { label: 'B', background: '#101010', text: 'ink' } })).toContain('--button-bg:#101010');
    expect(styleCss({ parts: { button: { bg: '#123456', text: 'red' }, nope: { bg: '#000000' } } })).toBe(':root{--button-bg:#123456}');
    const all = Object.fromEntries(Object.keys(PARTS).map((name) => [name, { bg: '#000000' }]));
    expect(saveStyleSchema.safeParse({ parts: all }).success).toBe(true);
  });

  it('writes only checked colours and known choices into the stylesheet', () => {
    const css = styleCss({ primary: '#112233', headingFont: 'elegant', spacing: 'compact', accent: 'red;}body{display:none', bodyFont: 'constructor', corners: '1px}' });
    expect(css).toContain('--primary:#112233');
    expect(css).toContain('--serif:Didot');
    expect(css).toContain('padding-top:40px');
    expect(css).not.toContain('display:none');
    expect(css).not.toContain('--sans');
    expect(css).not.toContain('--radius');
    expect(styleCss(undefined)).toBe('');
    expect(saveStyleSchema.safeParse({ primary: 'url(x)' }).success).toBe(false);
  });
});

describe('block design and composed sections', () => {
  it('turns a design into rules and refuses anything that could escape them', () => {
    const css = designCss('Section-1', { bg: '#101010', bg2: '#ffffff', padY: 24, hideOn: 'phone', css: 'letter-spacing: 2px; } body{display:none; background:url(//x); color:red' });
    expect(css).toContain('.d-Section1{background-color:#101010;background-image:linear-gradient(135deg,#101010,#ffffff)');
    expect(css).toContain('letter-spacing: 2px;color:red');
    expect(css).not.toContain('body{');
    expect(css).not.toContain('url(//x)');
    expect(css).toContain('.d-Section1 :is(.lead,.b-text){color:inherit}');
    expect(designCss('a', { bg: 'red', padY: 9999, image: 'x") }' })).toBe('');
  });

  it('builds sections from separate pieces that save and publish', () => {
    let n = 0;
    const hero = composed('hero', { title: 'Hello', text: 'Words', buttonText: 'Go', buttonLink: '/contact/' }, () => String(++n));
    const doc = { content: [{ ...hero, props: { ...hero.props, design: { color: '#222222' } } }] };
    expect(layoutSchema.safeParse(doc).success).toBe(true);
    expect(html(doc.content).match(/<h1/g)).toHaveLength(1);
    expect(layoutCss(doc)).toContain('color:#222222');
    expect(html(doc.content)).toContain('class="d-Section');
  });
});

describe('section gallery', () => {
  let n = 0;
  const id = () => String(++n);

  it('offers only designs the server accepts and the publisher can draw', () => {
    for (const template of SECTION_TEMPLATES) {
      const block = template.build(id);
      const doc = { content: [block] };
      const parsed = layoutSchema.safeParse(doc);
      expect([template.key, parsed.success ? '' : parsed.error.issues[0]?.message]).toEqual([template.key, '']);
      expect(html([block])).not.toContain('style=');
    }
    expect(new Set(SECTION_TEMPLATES.map((s) => s.key)).size).toBe(SECTION_TEMPLATES.length);
  });

  it('gives a reused design new ids all the way down', () => {
    const block = SECTION_TEMPLATES[0]!.build(id);
    const ids = (value: unknown) => JSON.stringify(value).match(/"id":"[^"]+"/g)!;
    const copy = withNewIds(block, id);
    expect(ids(copy)).toHaveLength(ids(block).length);
    expect(ids(copy).filter((x) => ids(block).includes(x))).toEqual([]);
  });

  it('limits saved designs to the same safe blocks', () => {
    const entry = (b: unknown) => ({ sections: [{ id: 'a', name: 'Mine', block: b }] });
    expect(saveSectionsSchema.safeParse(entry(SECTION_TEMPLATES[0]!.build(id))).success).toBe(true);
    expect(saveSectionsSchema.safeParse(entry({ type: 'Script', props: { id: 'x' } })).success).toBe(false);
  });
});

describe('block CSS code', () => {
  const scope = '.d-Box1';
  const run = (code: string) => scopeCss(code, scope);

  it('keeps every rule inside its own block', () => {
    expect(run('h2 { color: red }').css).toBe('.d-Box1 h2{color: red}');
    expect(run('& { padding: 4px; --gap: 2px } &:hover, > p { opacity: .5 }').css).toBe('.d-Box1{padding: 4px;--gap: 2px}.d-Box1:hover,.d-Box1 > p{opacity: .5}');
    expect(run('@media (max-width: 759px) { h2 { font-size: 1rem } }').css).toBe('@media (max-width: 759px){.d-Box1 h2{font-size: 1rem}}');
    expect(run('body { color: red }').css).toBe('.d-Box1 body{color: red}');
  });

  it('refuses anything that reaches outside, loads a file or ends the style tag', () => {
    for (const bad of ['& ~ div { color: red }', '& + p { color: red }', '&:not(a b) ~ p { color: red }', '~ p { color: red }', 'div :is(& ~ p) { color: red }', '&x { color: red }', 'a) b { color: red }', '</style><script> { color: red }', '@import url(//evil.test/a.css);', '@font-face { font-family: x }', 'p { background: url(//evil.test/x) }', 'p { color: red</style> }']) {
      const { css, skipped } = run(bad);
      expect([bad, css]).toEqual([bad, '']);
      expect(skipped.length).toBeGreaterThan(0);
    }
  });

  it('is part of the block design', () => {
    expect(designCss('Box1', { code: 'h2 { color: red }' })).toBe('.d-Box1 h2{color: red}');
    expect(layoutSchema.safeParse({ content: [block('Heading', { title: 'x', design: { code: 'h2 { color: red }' } })] }).success).toBe(true);
  });
});

describe('questions block', () => {
  it('opens without script and escapes what the owner typed', () => {
    const out = html([block('Faq', { title: 'Help', items: [{ question: '<b>Why?</b>', answer: 'Because' }] })]);
    expect(out).toContain('<details><summary>&lt;b&gt;Why?&lt;/b&gt;</summary><p>Because</p></details>');
    expect(layoutSchema.safeParse({ content: [block('Faq', { items: [{ question: 'a', answer: 'b' }] })] }).success).toBe(true);
  });
});

describe('more blocks and controls', () => {
  it('draws price lists, hours and team from safe values only', () => {
    const blocks = [
      block('PriceList', { items: [{ name: 'Loaf', price: '180' }] }),
      block('Hours', { items: [{ day: 'Sunday', time: 'Closed' }] }),
      block('Team', { items: [{ name: 'Asha', role: 'Baker', image: 'javascript:alert(1)' }] }),
    ];
    const out = html(blocks);
    expect(out).toContain('Loaf');
    expect(out).toContain('Closed');
    expect(out).not.toContain('javascript:');
    expect(layoutSchema.safeParse({ content: [block('Hours', { items: [{ day: 'a', time: 'b' }] })] }).success).toBe(true);
  });

  it('turns movement and phone settings into fixed rules', () => {
    const css = designCss('A1', { animate: 'rise', hover: 'lift', phonePad: 8, phoneText: 15 });
    expect(css).toContain('animation:b-rise');
    expect(css).toContain('@media(max-width:759px){.d-A1 :is(p,li,.lead,.b-text):not(#_):not(#_){font-size:15px}}');
    expect(designCss('A1', { animate: 'x}body{', phoneText: 900 })).toBe('');
  });
});

const makeSite = (templateId: string): SiteData => ({
  websiteId: 'w1',
  apiUrl: 'http://api.test',
  config: { templateId, companyName: 'Crumb & Co', currency: 'INR', content: {} },
  products: [],
  categories: [],
});

describe('builder on every shop design', () => {
  const ids = ['bakery-01', 'bakery-02', 'bakery-03', 'instrument-01', 'instrument-02', 'ecommerce-01', 'ecommerce-02', 'ecommerce-03'];

  it.each(ids)('%s starts from a page the server accepts and publishes it with the owner menu', (templateId) => {
    const site = makeSite(templateId);
    const support = builderFor(site)!;
    const parsed = layoutSchema.safeParse(support.defaultLayout);
    expect(parsed.success ? '' : parsed.error.issues[0]?.message).toBe('');

    const heading = { type: 'Heading', props: { id: 'Heading-x', title: 'Built by me', subtitle: '', size: 'hero', align: 'center' } };
    const pages = [{ slug: 'our-news', title: 'Our news' }];
    site.config.content = { home: { _layout: { document: { content: [...support.defaultLayout.content, heading] }, pages } } };
    const files = buildSite(site, { mode: 'preview', basePath: '' });
    const home = files.find((f) => f.path === 'index.html')!.content;
    expect(home).toContain('Built by me');
    expect(home).toContain('href="/our-news/"');
    expect(files.some((f) => f.path === 'our-news/index.html')).toBe(true);
  });
});

describe('style library', () => {
  it('every look stays inside the block it was given to', () => {
    for (const [kind, looks] of Object.entries(LOOKS)) {
      for (const key of Object.keys(looks)) {
        const css = designCss('abc', { looks: { [kind]: key } });
        const selectors = css.replace(/\{[^}]*\}/g, '\n').split('\n').filter(Boolean).flatMap((line) => line.split(/,(?![^(]*\))/));
        expect({ kind, key, loose: selectors.filter((x) => !x.startsWith('.d-abc')) }).toEqual({ kind, key, loose: [] });
      }
    }
  });

  it('the server keeps a choice of every kind of component', () => {
    const all = Object.fromEntries(Object.entries(LOOKS).map(([kind, looks]) => [kind, Object.keys(looks)[0]!]));
    expect(saveStyleSchema.parse({ looks: all }).looks).toEqual(all);
    expect(Object.keys(LOOKS).flatMap((kind) => Object.keys(LOOKS[kind as keyof typeof LOOKS]).filter((key) => key.length > 20))).toEqual([]);
  });

  it('ignores a look it does not have', () => {
    expect(looksCss({ button: 'x}body{display:none', nope: 'pill', heading: 'toString' })).toBe('');
    expect(styleCss({ looks: { button: 'pill' } })).toContain('.btn{border-radius:99px}');
  });

  it('keeps looks through the server check, for a block and for the whole shop', () => {
    const block = { type: 'Banner', props: { id: 'b1', design: { looks: { button: 'glow' } } } };
    const parsed = layoutSchema.parse({ content: [block] });
    expect((parsed.content[0]!.props.design as { looks: unknown }).looks).toEqual({ button: 'glow' });
    expect(saveStyleSchema.parse({ looks: { header: 'dark' } }).looks).toEqual({ header: 'dark' });
  });

  it('page designs only use sections that exist', () => {
    const keys = new Set(SECTION_TEMPLATES.map((s) => s.key));
    for (const page of PAGE_TEMPLATES) expect(page.sections.filter((k) => !keys.has(k))).toEqual([]);
  });
});

describe('typography', () => {
  const set = { title: { font: 'poster', size: 80, weight: '900', case: 'uppercase' }, body: { italic: 'italic', line: '2' }, button: { spacing: '0.16em' } };

  it('writes the chosen type for the whole shop and, more strongly, for one block', () => {
    expect(styleCss({ type: set })).toContain('h1:not(#_){font-family:Impact');
    expect(styleCss({ type: set })).toContain('main p:not(#_)');
    const block = designCss('t1', { type: set });
    expect(block).toContain('.d-t1 h1:not(#_):not(#_){');
    expect(block).toContain('.d-t1 .btn:not(#_):not(#_){letter-spacing:0.16em}');
  });

  it('drops anything that is not on its lists', () => {
    expect(typeCss({ title: { font: 'x;}', size: 9999, weight: 'toString', case: '}body{' }, nope: { font: 'modern' } })).toBe('');
  });

  it('keeps type through the server check', () => {
    expect(saveStyleSchema.parse({ type: set, headingFont: 'poster' }).type).toEqual(set);
    const parsed = layoutSchema.parse({ content: [{ type: 'Banner', props: { id: 'b', design: { type: set } } }] });
    expect((parsed.content[0]!.props.design as { type: unknown }).type).toEqual(set);
  });
});

describe('every shop design', () => {
  const shops = VERTICALS.flatMap((v) => v.templates as readonly string[]);

  it.each(shops)('%s builds a home page, and its editable page passes the server check', (id) => {
    const data: SiteData = { websiteId: 'w', categories: [], products: [], config: { templateId: id, companyName: 'Test Shop', businessType: 'Shop', theme: {}, content: {} } };
    const builder = builderFor(data)!;
    expect(builder).toBeTruthy();
    const files = buildSite(data, { siteUrl: 'https://x.example.com' });
    expect(files.find((f) => f.path === 'index.html')!.content).toContain('Test Shop');
    expect(() => layoutSchema.parse(builder.defaultLayout)).not.toThrow();
  });
});

describe('section and page designs', () => {
  it('has no repeated keys, and every page design names real sections', () => {
    const keys = SECTION_TEMPLATES.map((s) => s.key);
    expect(new Set(keys).size).toBe(keys.length);
    for (const page of PAGE_TEMPLATES) for (const key of page.sections) expect(keys).toContain(key);
  });

  it('keeps every design through the server check', () => {
    let n = 0;
    for (const section of SECTION_TEMPLATES) expect(() => layoutSchema.parse({ content: [section.build(() => String(++n))] })).not.toThrow();
  });
});

describe('two buttons', () => {
  const pair = { type: 'Button', props: { id: 'Button-1', label: 'Order', link: '/shop/', secondLabel: 'Visit', secondLink: '/contact/', variant: 'solid', align: 'center' } };

  it('become two separate buttons in a row, wherever they are', () => {
    let n = 0;
    const [section] = unpair([{ type: 'Section', props: { id: 'S', content: [pair] } }], () => String(++n));
    const row = (section!.props.content as Array<{ type: string; props: Record<string, any> }>)[0]!;
    expect(row.type).toBe('ButtonRow');
    expect(row.props.content.map((b: any) => [b.props.label, b.props.variant])).toEqual([['Order', 'solid'], ['Visit', 'outline']]);
    expect(() => layoutSchema.parse({ content: [section] })).not.toThrow();
  });
});
