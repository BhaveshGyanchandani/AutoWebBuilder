import { layoutSchema, saveSiteSchema, saveStyleSchema } from '../../packages/validation/src/layout';
import { styleCss } from '../builder/style';
import { PARTS, partsCss } from '../theme/colours';
import { menuFor } from '../builder/site';
import { renderToStaticMarkup } from 'react-dom/server';
import { createElement, Fragment } from 'react';
import { layoutCss, renderBlocks, type BuilderEnv } from '../builder/blocks';
import { designCss } from '../builder/design';
import { composed } from '../builder/presets';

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
