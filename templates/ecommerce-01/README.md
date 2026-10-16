# ecommerce-01 — "Atelier Commerce"

A complete, multi-page online store that works with **no images, no API keys and no setup**, and gets better as the
customer adds products and photos.

## Pages

| URL | Page | Notes |
|---|---|---|
| `/` | Home | Announcement bar, hero with live product showcase, category tiles, featured products, promo, benefits, testimonials, FAQ |
| `/shop/` · `/shop/page/N/` | Shop | **Static, crawlable pagination** (12/page) + browser search, sort, price filter (JSON catalogue) |
| `/category/<slug>/` · `…/page/N/` | Category | Same layout, pre-filtered, own pagination and SEO |
| `/product/<slug>/` | **Product page** (one per product) | Gallery + thumbnails, sale %, stock level, quantity, Add to cart / Buy now, description, specs, shipping & returns, related products, sticky mobile buy bar, JSON-LD `Product` |
| `/cart/` + slide-out drawer | Cart | Stored in `localStorage`, rendered from `assets/catalog.json` |
| `/checkout/` | Checkout | Real orders via `POST /api/public/sites/:id/orders` (server re-prices, reserves stock) |
| `/about/` · `/contact/` | Content | Contact form opens the visitor's email app (no backend needed) |
| `/404.html` | Not found | Branded |

## Editable content (dashboard → Website → Content)

`home` (hero, categories, featuredProducts, benefits, promo, testimonials, faq) · `shop` · `about` · `contact` ·
`global` (announcement bar, footer & social links, shipping/returns policy, checkout notice). Every field has a
default; `{{company}}` becomes the company name. Customers can also set primary/accent colour, logo and currency in
Settings. AI generation fills all of it (hints in `definition.ts` tell the model the shape of list items).

## Files

```
definition.ts   schemas + default content + AI hints
context.ts      content access with defaults, URL helpers, money formatting
components.tsx  Layout (header/footer/cart drawer), ProductCard, Pagination, Breadcrumbs, …
pages.tsx       Home, Shop, Product, Cart, Checkout, About, Contact, NotFound
theme.ts        design tokens + the stylesheet
client.ts       the browser script (cart, drawer, filters, checkout) — typed, stringified into one asset
build.ts        turns SiteData into files (pages, per-product pages, catalogue JSON, JSON-LD)
```

## Design notes

* Warm neutral palette (forest + terracotta), serif headings, system-font body: **zero font downloads**.
* Products without photos get a gradient + monogram placeholder in pure CSS (no extra bytes per product).
* Accessible by default: skip link, landmarks, one `h1` per page, focus rings, `aria-live` regions, reduced-motion support.
* All customer text is escaped (React) and the browser script builds DOM with `textContent` only.

## What it inherits automatically

Everything in [`../System_design_and_optimization`](../System_design_and_optimization/README.md): fingerprinted shared
CSS/JS, CDN support, cache headers, strict CSP, sitemap/robots/canonical/Open Graph, lazy images, minification, client
rate limiting, retry/backoff/circuit breaker for the catalogue and checkout calls.

## Notes

* The product catalogue is baked in at deploy time: **redeploy after changing products** (stock is still checked live at checkout).
* Payments are not part of the template: checkout creates a pending order (see `docs/DECISIONS.md` 019, 025).
* `ProductCard` in `components.tsx` and `card()` in `client.ts` render the same markup; change both together.
