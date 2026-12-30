import type { ReactElement, ReactNode } from 'react';
import type { TemplateDefinition } from '@website-platform/template-contract';
import { builderCss } from '../builder/blocks';
import { bakeryHomeLayout } from '../builder/default-layout';
import { storeModule, type LayoutProps, type StoreData } from '../storefront-kit/build';
import type { Ctx } from '../storefront-kit/context';
import { sceneCss } from '../storefront-kit/scenes';
import { buildCss, resolveTheme, type Theme } from '../storefront-kit/theme';
import type { TemplateModule } from '../types';
import { GalleryPage, ServicePage } from './pages';
import { artCss, bakeryBaseCss } from './style';

export const BAKERY_NAV: Array<[string, string, string]> = [
  ['home', '/', 'Home'],
  ['service', '/service/', 'Service'],
  ['product', '/product/', 'Product'],
  ['gallery', '/gallery/', 'Gallery'],
  ['contact', '/contact/', 'Contact'],
];

export interface BakeryLook {
  definition: TemplateDefinition;
  theme: Partial<Theme>;
  art: { gradients: Array<[string, string]>; stroke: string };
  /** Styles that make this design its own; appended after the shared ones. */
  css: string;
  layout(props: LayoutProps): ReactElement;
  home(ctx: Ctx, data: StoreData): ReactNode;
  featuredCount?: number;
  /** Turns on the drag-and-drop page builder for the home page. */
  builder?: boolean;
}

/** A bakery store = shared commerce + shared Service/Gallery pages + one look. */
export function bakeryTemplate(look: BakeryLook): TemplateModule {
  return storeModule({
    definition: look.definition,
    listing: { path: '/product/', page: 'product', label: 'Products' },
    schemaType: 'Bakery',
    featuredCount: look.featuredCount,
    nav: BAKERY_NAV,
    style: (custom) => {
      const theme = resolveTheme(custom, look.theme);
      return { css: [buildCss(theme), artCss(look.art.gradients, look.art.stroke), bakeryBaseCss, sceneCss, look.css, ...(look.builder ? [builderCss] : [])].join('\n'), themeColor: theme.primary };
    },
    layout: look.layout,
    home: look.home,
    ...(look.builder ? { builderLayout: bakeryHomeLayout } : {}),
    pages: [
      { slug: 'service', title: 'Services', description: (ctx) => ctx.text('service', 'header', 'description'), render: (ctx) => ServicePage({ ctx }) },
      { slug: 'gallery', title: 'Gallery', description: (ctx) => ctx.text('gallery', 'header', 'description'), render: (ctx, data) => GalleryPage({ ctx, data }) },
    ],
  });
}
