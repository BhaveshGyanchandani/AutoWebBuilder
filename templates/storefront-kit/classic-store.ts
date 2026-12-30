import type { TemplateDefinition } from '@website-platform/template-contract';
import type { TemplateModule } from '../types';
import { builderCss } from '../builder/blocks';
import { classicHomeLayout } from '../builder/default-layout';
import { storeModule } from './build';
import type { LayoutDocument } from '../builder/blocks';
import type { Ctx } from './context';
import { Layout } from './classic-layout';
import { AboutPage, HomePage } from './classic-pages';
import { sceneCss, type ShopKind } from './scenes';
import { artCss } from '../bakery-kit/style';
import { buildCss, resolveTheme, type Theme } from './theme';

/* 24x-style line drawings shown for instrument products that have no photo (order matches phIndex). */
const INSTRUMENTS = [
  'M62 14l20 20M72 24L50 46M50 46c-8-6-20-2-18 10-14 0-20 14-8 24s28 8 28-10c12 2 16-12 6-18z M42 62a5 5 0 1 0 .1 0',
  'M14 28h72v44H14zM32 28v44M50 28v44M68 28v44M26 28v24h10V28M46 28v24h10V28M64 28v24h10V28',
  'M20 46c0-8 14-12 30-12s30 4 30 12-14 12-30 12-30-4-30-12zM20 46v26c0 8 14 12 30 12s30-4 30-12V46M34 57v26M66 57v26M24 14l24 22M76 14L52 36',
  'M38 22a12 12 0 0 1 24 0v26a12 12 0 0 1-24 0zM28 46c0 30 44 30 44 0M50 68v18M36 86h28',
  'M18 22h64v60H18zM18 36h64M50 74a15 15 0 1 0 0-30 15 15 0 0 0 0 30zM50 64a5 5 0 1 0 0-10M28 29h.5M38 29h.5',
  'M50 10v26M44 10h12M50 36c-20 0-20 14-12 20-10 6-12 32 12 32s22-26 12-32c8-6 8-20-12-20zM42 62v10M58 62v10M46 74h8',
  'M20 62V50c0-40 60-40 60 0v12M16 58h14v26H16zM70 58h14v26H70z',
  'M14 44h40c14 0 22-10 32-20v52c-10-10-18-20-32-20H14zM30 56v14M42 56v14M30 34v10M42 34v10',
];

/** The classic store design with a look of its own (colours, fonts, extra CSS). */
export function classicStore(definition: TemplateDefinition, look: { kind?: ShopKind; theme?: Partial<Theme>; css?: string; start?: (ctx: Ctx) => LayoutDocument } = {}): TemplateModule {
  const kind = look.kind ?? 'general';
  return storeModule({
    definition,
    listing: { path: '/shop/', page: 'shop', label: 'Shop' },
    kind,
    nav: [['home', '/', 'Home'], ['shop', '/shop/', 'Shop'], ['about', '/about/', 'About'], ['contact', '/contact/', 'Contact']],
    builderLayout: (ctx) => look.start ? look.start(ctx) : classicHomeLayout(ctx, kind),
    publishLayout: !!look.start,
    style: (custom) => {
      const theme = resolveTheme(custom, look.theme);
      const art = kind === 'instrument' ? `${artCss(Array(8).fill([theme.alt ?? '#f4efe8', theme.line ?? '#e6dfd4']), theme.primary, INSTRUMENTS)}.ph span{display:none}` : '';
      const story = '.story-grid{display:grid;gap:44px;align-items:center}@media(min-width:900px){.story-grid{grid-template-columns:1fr 1fr}}';
      return { css: [buildCss(theme), sceneCss, story, art, look.css ?? '', builderCss].join('\n'), themeColor: theme.primary };
    },
    layout: Layout,
    home: (ctx, { featured, categories }) => HomePage({ ctx, kind, featured, categories }),
    pages: [{ slug: 'about', title: 'About', description: (ctx) => ctx.text('about', 'hero', 'description'), render: (ctx) => AboutPage({ ctx, kind }) }],
  });
}
