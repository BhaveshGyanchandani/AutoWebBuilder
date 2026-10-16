# templates/

```
templates/
├── System_design_and_optimization/   shared by ALL templates: CDN, caching, security, rate limiting,
│                                     pagination, SEO, minification, resilience  (read its README)
├── ecommerce-01/                     "Atelier Commerce": multi-page store with product pages, cart, checkout
├── legacy/                           the simpler single-page templates (ecommerce-02/03, business-01,
│                                     restaurant-01, portfolio-01), also run through the shared pipeline
├── build-site.ts                     buildSite(): template → System_design_and_optimization → files
├── registry.ts · modules.ts          which templates exist, and how each one builds
└── tests/                            `pnpm --filter @website-platform/templates test`
```

A template is **design + content only**. It exports a `TemplateModule` (`definition` with page schemas/default content,
and `build(site, ctx)` returning HTML pages). Delivery concerns are never repeated per template.
