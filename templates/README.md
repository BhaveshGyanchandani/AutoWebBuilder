# templates/

```
templates/
├── System_design_and_optimization/   shared by ALL templates: CDN, caching, security, rate limiting,
│                                     pagination, SEO, minification, resilience  (read its README)
├── ecommerce-01/                     "Atelier Commerce": multi-page store with product pages, cart, checkout
├── legacy/                           the simpler single-page templates (business-01,
│                                     restaurant-01, portfolio-01), also run through the shared pipeline
├── storefront-kit/                   shared store pages: product list, /product/<slug>/, cart, checkout, contact
├── bakery-kit/                       shared bakery content fields, Service and Gallery pages, artwork
├── bakery-01/ bakery-02/ bakery-03/  Golden Crust (warm), Sugar Bloom (pastel), Hearth & Rye (dark)
├── studio-kit/                       the design system behind most templates: header, footer, card, about, gallery
│                                     and contact variants, plus the `composer` that lays out a home page
├── designs.ts · verticals.ts         the studio-kit designs, and which business type each one belongs to
├── samples.ts                        sample names, products and reviews used by previews and demo sites
├── theme/fonts/                      self-hosted open fonts (licences in LICENSES.txt)
├── <design>-01/index.ts              one studio-kit design each, e.g. gym-01, hotel-01, clinic-01
├── build-site.ts                     buildSite(): template → System_design_and_optimization → files
├── registry.ts · modules.ts          which templates exist, and how each one builds
└── tests/                            `pnpm --filter @website-platform/templates test`
```

A template is **design + content only**. It exports a `TemplateModule` (`definition` with page schemas/default content,
and `build(site, ctx)` returning HTML pages). Delivery concerns are never repeated per template.

## Adding a studio-kit design

1. Copy the folder closest to what you want (`gym-01` for enquiries, `footwear-01` for a cart) and change the id, palette,
   fonts, layout variants, copy and the `home` list. Pick a different hero, header and card from its neighbours.
2. Add it to `designs.ts`, and a branch in `verticals.ts` so it shows up under a business type.
3. Add sample products to `samples.ts`. Products are dealt to the categories in order (first product, first category, ...).
4. Add the id to the lists in `tests/ecommerce-01.spec.ts` and `apps/api/test/websites.e2e-spec.ts`.
5. Run the tests. `tests/designs.spec.ts` builds every page of every design and checks headings, links, contrast,
   no inline styles, no outside requests, and that the starting layout can be saved by the page builder.
6. Run `pnpm db:seed` so the new template is stored and customers can choose it.
