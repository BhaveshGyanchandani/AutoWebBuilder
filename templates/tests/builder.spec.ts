import { layoutSchema } from '../../packages/validation/src/layout';
import { renderToStaticMarkup } from 'react-dom/server';
import { createElement, Fragment } from 'react';
import { renderBlocks, type BuilderEnv } from '../builder/blocks';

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
    const deep = block('Section', { content: [block('Section', { content: [block('Section', { content: [block('Text', {})] })] })] });
    expect(ok([deep])).toBe(false);
  });
});
