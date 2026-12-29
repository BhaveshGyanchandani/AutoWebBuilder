# DECISIONS.md

## Decision 001 — Template-Based Generation
Use predefined templates rather than AI-generated applications.

Reason: predictable output, design quality, testing, speed, lower AI cost and easier maintenance.

## Decision 002 — AI Only for Content
AI generates text/content rather than application code.

Reason: application generation is unnecessarily unpredictable.

## Decision 003 — Multi-Tenant Backend
All customers share the same backend.

Reason: avoid a separate backend deployment per customer.

## Decision 004 — PostgreSQL
Use PostgreSQL as the primary production database.

Reason: relational entities and transactional operations.

## Decision 005 — Object Storage
Do not store product images as Base64 in the primary DB by default.

Reason: large Base64 fields unnecessarily increase database size and transfer overhead.

## Decision 006 — Template ID
`templateId` is a first-class concept.

Reason: it determines which predefined website structure should render.

## Decision 007 — Dedicated Customer Repository
Customer websites can eventually receive dedicated repositories.

Reason: isolation, versioning, debugging and export capability.

## Decision 008 — Deployment Abstraction
Deployment providers are accessed through an abstraction.

Reason: avoid permanent coupling to one provider.

## Decision 009 — No Full Page Builder in MVP
Do not implement drag-and-drop editing initially.

Reason: complexity would delay validation of the core business model.

## Decision 010 — Figma First
Templates are designed in Figma before frontend implementation.

Reason: visual quality is a primary product differentiator.

## Decision 011 — NestJS for the API App
Use NestJS for `apps/api`.

Reason: STRUCTURE.md already defines feature modules (`auth/`, `tenants/`, `products/`, etc.) each with controller/service/repository/schema/routes. This is Nest's native structure. Nest's dependency injection and guards map directly onto tenant-authorization middleware, which is a non-negotiable requirement (rules 3 and 4). Avoids reinventing module boundaries that Express/Fastify would require by convention only.

## Decision 012 — Prisma as ORM
Use Prisma for `packages/database`.

Reason: the schema is heavily relational (tenant scoping, foreign keys, transactional order/inventory operations) with targeted JSONB columns for schemas/configuration/content. Prisma's single-schema-file source of truth, migration history, and generated types reduce drift between DB and TypeScript types across a monorepo with many consumers. Drizzle is viable but requires more hand-written type wiring for the same guarantees.

## Decision 013 — Next.js for Platform App and Website Runtime
Use Next.js for `apps/platform` (dashboard/builder) and `apps/website-runtime` (rendering deployed tenant websites).

Reason: tenant websites need SSR/SSG per-request rendering keyed by `tenantId`/`templateId`, which is Next.js's core strength. The platform dashboard benefits from the same framework for shared tooling, routing conventions and hiring/onboarding simplicity.

## Decision 014 — Turborepo for Monorepo Orchestration
Use Turborepo to manage builds, caching and task pipelines across `apps/*` and `packages/*`.

Reason: STRUCTURE.md already specifies a multi-app, multi-package monorepo with a `turbo.json`. Turborepo's caching materially speeds up CI once the template count grows past a handful.

## Decision 015 — JWT with Refresh Tokens for Authentication
Use short-lived JWT access tokens plus a longer-lived refresh token (stored as an httpOnly cookie) rather than server-side sessions.

Reason: the API is consumed by multiple frontends (platform app, and later mobile/third-party integrations). Stateless access tokens avoid a shared session store as an early infrastructure dependency, while the refresh token allows revocation. See `docs/API.md` for the concrete token flow.

## Decision 016 — Dynamic Content Tables Are Fixed; Only `schema`/`value` Are Dynamic
The `pages`, `page_schemas`, `page_sections` and `page_content` tables are permanent, versioned Prisma models — not created or altered at runtime.

Reason: reconfirms Decision 001/006 at the database layer. "Dynamic" refers to the JSONB `schema` and `value` payloads these tables hold, never to the physical table structure itself. This distinction is easy to lose when reading DATABASE.md's conceptual diagrams, so it is recorded explicitly here.

## Decision 017 — Registration Creates the Tenant; Email Is Globally Unique
`POST /api/auth/register` creates a new `Tenant` and its `TENANT_OWNER` user in one transaction. `User.email` is globally unique (the schema's `@@unique([tenantId, email])` is kept, but a plain `@unique` on `email` is added).

Reason: login takes only email + password, so the tenant must be derivable from the email. Platform admins live in a seeded `platform` tenant. Tenant slugs are DNS-safe, collision-suffixed, and exclude reserved subdomains (`www`, `api`, `admin`, ...), since the slug becomes `{slug}.{SUBDOMAIN_BASE}` in Step 14.

## Decision 018 — Opaque, Rotating, Reuse-Detecting Refresh Tokens
Refresh tokens are 256-bit random opaque values (not JWTs), stored as SHA-256 hashes in `refresh_tokens`, grouped by `familyId`. Each use rotates the token; presenting an already-rotated token revokes the whole family. Cookie: httpOnly, `SameSite=Lax`, `Secure` in production, `Path=/api/auth`. There is therefore no `JWT_REFRESH_SECRET`.

Reason: implements Decision 015's "revocable refresh token" without a session store, and limits damage from a stolen cookie. Trade-off: an access token stays valid up to 15 minutes after a user/tenant is suspended; `/auth/me`, login and refresh re-check status against the DB.

## Decision 019 — Payments Model Still Open (from PROJECT_VISION.md §4/§7)
Real storefront checkout is in v1 scope, but merchant-of-record vs. tenant-owned gateway (Stripe Connect / Razorpay Route) is unresolved. `.env.example` carries placeholder keys only; no payment code or tables should be built until this is decided and recorded here.

## Decision 020 — Tenant Isolation Is Enforced Three Ways
1. `AuthGuard` takes `tenantId` only from the verified token. 2. `TenantGuard` + `@OwnedResource(model, param)` 404s any URL id that isn't owned by that tenant (404, not 403, so ids can't be probed). 3. Repositories of tenant-owned modules query through `PrismaService.forTenant(tenantId)`, a Prisma client extension that forces `tenantId` on every query against any model that has the column, so a forgotten `where` cannot leak rows. Nested writes/includes aren't rewritten; scope the parent. New tenant-owned routes must be added to `apps/api/test/tenant-isolation.e2e-spec.ts`.

## Decision 021 — Template Definitions Live in `template-contract`; Page Schemas Are Seeded
`packages/template-contract` holds the typed template registry (metadata, page schemas, default content for the AI fallback). `pnpm db:seed` upserts it into `templates` / `page_schemas` (unique on templateId + pageType + version). Field types are `string | number | boolean | media | array | object`; `media` is `{ url, alt? }` with http(s)/relative URLs only (no `data:` URIs, DECISION 005). All content is validated by `packages/validation` before it is written, from any source.

## Decision 022 — Published Sites Are Static Output of the Same Renderer
`renderPageToHtml(SiteData)` in `templates/` produces a self-contained HTML document (inline CSS, strict CSP, no external requests). The dashboard preview (website-runtime), and every deployment, call this one function, so "what you preview is what you publish". Deployments upload only static files (`index.html`, `<page>/index.html`, `robots.txt`); products are baked in at deploy time and a redeploy refreshes them. Interactivity (cart/checkout) is a ~60-line dependency-free script that talks only to `POST /api/public/sites/:websiteId/orders`. Phase B (component editor) extends the renderer; it does not fork the backend (PROJECT_VISION §3).

## Decision 023 — Deployment Providers: `local` (default), `vercel`; GitHub Optional
`DEPLOY_PROVIDER=local` writes each deployment to `apps/api/.deployments/<label>/<id>/` and atomically flips `current.json`; the API serves `{label}.SUBDOMAIN_BASE` by Host header. This needs no keys and exercises the real state machine. `vercel` uploads files inline via Vercel's REST API (no Git/build step) and aliases `{label}.SUBDOMAIN_BASE`. If `GITHUB_TOKEN` + `GITHUB_OWNER` are set, each site is also pushed to its own private repository (Decision 007). The job runs in-process; state is in `deployments`; restart leaves rows recoverable (`failStale`). Previous LIVE deployments are never touched until a new one is READY.

## Decision 024 — Subdomain Allocation
A website's subdomain is allocated once at first deploy and stored in `websites.subdomain` (unique): the tenant slug for the first site, `{websiteSlug}-{tenantSlug}` for later ones, numbered on collision. Tenant slugs already exclude reserved names (Decision 017).

## Decision 025 — Storefront Checkout Without Payments (Interim)
Until Decision 019 is resolved, `POST /api/public/sites/:websiteId/orders` (public, throttled, published sites only) creates a PENDING order from server-side prices, upserts the customer, and atomically reserves stock. Cancelling releases the reservation; shipping deducts it. Order statuses follow a fixed state machine with compare-and-set transitions. No payment capture exists yet; this is the seam where the payment provider plugs in (create payment intent before confirming the order).

## Decision 026 — Object Storage Driver Selection
`StorageService` uses S3-compatible storage when all `STORAGE_*` variables are real (not placeholders) and otherwise a local-disk driver under `apps/api/.storage`, so development needs no cloud account. Public media keys are `media/<tenantId>/<uuid>.<ext>`; spreadsheets live under a private `imports/` prefix that is never served.

## Decision 027 — Delivery Concerns Live Once, in `templates/System_design_and_optimization`
CDN support, cache policy, security headers/CSP, rate-limit presets, pagination, SEO, minification and browser-side resilience are implemented once and applied to every template by `buildSite()` (the only render entry point, used by preview and deployment). A template supplies design and content only (`TemplateModule`); it cannot forget or diverge on performance/security, and a new template inherits all of it. Server consumers (API throttle defaults, local site host headers, runtime preview limiter) import from the same folder, so limits and headers have one source of truth.

## Decision 028 — Template Output Is Static, Fingerprinted and CSP-Strict
The pipeline moves inline CSS/JS into content-hashed files, computes a CSP from the final page (no `unsafe-inline` unless a page really needs it), and emits `_headers` + `vercel.json`. Catalogue data for search/cart is a small cacheable JSON file; static, crawlable paginated pages exist for SEO and no-JS users, and the browser script enhances them. Previews render the same files through `apps/website-runtime` under `/preview/<websiteId>/<token>/` (token in the path so relative links and assets keep working; frame-ancestors limited to the dashboard).

## Decision 029 — ecommerce-01 Is Versioned 2.0.0 and Multi-Page
`ecommerce-01` is now a five-page editable template (home, shop, about, contact, global) plus generated product/category/cart/checkout pages. Page schemas are versioned (`2.0.0`); websites created earlier keep their original `1.0.0` page rows, and the template fills any missing section from defaults so old sites still render completely. `ecommerce-02/03` and the other templates remain single-page and run through the same pipeline.


## Platform tree, Google sign-in and one schema per customer (2026-12-29)

- **Tree:** parent site (`apps/platform` `/`, with Enquire and Create your site) -> branch -> template leaf.
  Branches and leaves are listed in `templates/verticals.ts`.
- **Master database** (`public` schema): tenants, users, refresh tokens, templates, `customer_accounts`
  (customer ID, Google ID, Gmail, branch, template, website), `site_directory` (website/subdomain -> owner), `enquiries`.
- **Customer data:** a Google sign-up gets customer ID `cust_<20 hex>`, used as tenant id AND Postgres schema name.
  `PrismaService.forTenant()` opens that schema. Email/password accounts created before or without Google stay in `public`.
- Each schema holds copies of the template rows (same ids) because pages reference them. Pending migrations are applied
  to customer schemas when the API starts.
- **Trade-off:** isolation and per-customer export/delete are easy; migrations and connections grow with customer count.
  Revisit around a few hundred active customers.
- **Google sign-in** needs `GOOGLE_CLIENT_ID`. The Google account id is the key. Linking to an existing password
  account removes its password.
