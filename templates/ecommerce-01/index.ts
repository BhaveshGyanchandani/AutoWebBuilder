import { storeModule } from '../storefront-kit/build';
import { buildCss, resolveTheme } from '../storefront-kit/theme';
import type { TemplateModule } from '../types';
import { ecommerce01Definition } from './definition';
import { Layout } from './layout';
import { AboutPage, HomePage } from './pages';

export { ecommerce01Definition };

/** ecommerce-01 "Atelier": complete multi-page storefront. See README.md in this folder. */
export const ecommerce01: TemplateModule = storeModule({
  definition: ecommerce01Definition,
  listing: { path: '/shop/', page: 'shop', label: 'Shop' },
  style: (t) => {
    const theme = resolveTheme(t);
    return { css: buildCss(theme), themeColor: theme.primary };
  },
  layout: Layout,
  home: (ctx, { featured, categories }) => HomePage({ ctx, featured, categories }),
  pages: [{ slug: 'about', title: 'About', description: (ctx) => ctx.text('about', 'hero', 'description'), render: (ctx) => AboutPage({ ctx }) }],
});
