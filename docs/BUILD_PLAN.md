# BUILD_PLAN.md

> **Status: Steps 0–15 are implemented and tested.** Known gaps and deferrals are in `docs/SECURITY_CHECKLIST.md`; payments are still open (`docs/DECISIONS.md` 019).

This is the concrete, sequential build order for the MVP. It expands `docs/ROADMAP.md`'s phases into steps you can actually execute one at a time. Each step should be a small, working, committed increment — don't skip ahead to a later step before the current one runs end-to-end.

Read `.claude/skill.md`, `docs/ARCHITECTURE.md` and `docs/DATABASE.md` before starting. Re-check `docs/DECISIONS.md` if you're ever unsure which technology to reach for.

---

## Step 0 — Repo Scaffold
1. Initialize the monorepo: `pnpm init`, add `pnpm-workspace.yaml` covering `apps/*` and `packages/*`.
2. Add Turborepo (`turbo.json`) with pipelines for `build`, `dev`, `lint`, `test`.
3. Create empty `apps/platform`, `apps/api`, `apps/website-runtime` and `packages/database`, `packages/types`, `packages/validation`, `packages/ui`, `packages/template-contract`, `packages/deployment` per `docs/STRUCTURE.md`.
4. Add root `.env.example` listing every variable named in `docs/SECURITY.md` (`DATABASE_URL`, `JWT_SECRET`, `AI_API_KEY`, `GITHUB_TOKEN`, deployment provider token, object storage credentials).
5. Commit. This step has no functionality — it only needs to install and run `turbo build` without errors.

## Step 1 — Database Foundation
1. Scaffold Prisma in `packages/database`; paste in the full schema from `docs/DATABASE.md` section 47.
2. Run the first migration against a local Postgres (docker-compose service).
3. Add a `docker-compose.yml` with a `postgres` service for local dev.
4. Export a typed Prisma client from `packages/database` for other packages to import.
5. Write a seed script that creates one platform admin user and nothing else yet.

**Done when:** `pnpm --filter database migrate:dev` runs clean and the seed script inserts one row.

## Step 2 — API Foundation
1. Scaffold NestJS in `apps/api`.
2. Wire global validation pipe (Zod or `class-validator`), global exception filter (no stack traces in responses — see `docs/SECURITY.md`), and structured logging (no secrets in logs).
3. Add a health-check endpoint (`GET /api/health`) that checks DB connectivity.
4. Wire `packages/database`'s Prisma client into Nest via a `PrismaModule`.

**Done when:** `GET /api/health` returns 200 and confirms DB connection.

## Step 3 — Authentication
1. Implement `POST /api/auth/register`, `login`, `logout`, `refresh`, `GET /api/auth/me` exactly as specified in `docs/API.md`.
2. Hash passwords with bcrypt/argon2; never store or log plaintext.
3. Implement the JWT access + refresh-cookie flow from `docs/API.md`/`docs/DECISIONS.md` 015.
4. Implement `AuthGuard` (verifies JWT) and `RolesGuard` (checks `UserRole`) per `docs/ARCHITECTURE.md`'s request-flow section.

**Done when:** a user can register, log in, call `/auth/me` with the access token, refresh, and log out — all via automated tests, not manual curl only.

## Step 4 — Multi-Tenancy
1. Add `Tenant` creation (platform-admin-only initially, or auto-created at registration — decide and record in `docs/DECISIONS.md` if it deviates from "tenant created during website creation").
2. Implement `TenantGuard`: resolves `tenantId` from the verified JWT claims, loads the target resource, confirms ownership before the controller runs.
3. Write a repository-layer convention: every Prisma query in a tenant-owned module includes `where: { tenantId }` — never omitted.
4. Add an integration test that proves tenant A cannot read or write tenant B's data through any endpoint that exists so far.

**Done when:** the cross-tenant isolation test passes and is part of CI.

## Step 5 — Template Registry
1. Create `packages/template-contract` with the `TemplateProps`/`WebsiteConfig` interfaces from `docs/TEMPLATES.md`.
2. Seed the `Template` table with the initial template IDs from `README.md` (`ecommerce-01`, `ecommerce-02`, `ecommerce-03`, `business-01`, `restaurant-01`, `portfolio-01`).
3. Implement `GET /api/templates` and `GET /api/templates/:templateId`.
4. For each seeded template, write its `PageSchema` rows (start with just a `home` page schema per template) using the JSON shapes shown in `docs/DATABASE.md` sections 6 and 14.

**Done when:** `GET /api/templates` returns all seeded templates with their metadata.

## Step 6 — Website Builder (Backend)
1. Implement `POST /api/websites` (template selection + business info, per the payload shown in `docs/API.md`).
2. On creation, in a single transaction: create the `Website` row, create its `Page` rows from the template's schemas, create empty `PageSection` rows, and leave `PageContent` empty pending AI generation.
3. Implement `GET/PATCH/DELETE /api/websites/:id`.
4. Implement `PATCH /api/websites/:websiteId/pages/:pageId/content` (field/section updates) with schema validation against the page's `PageSchema` before writing, per `docs/DATABASE.md` sections 9–10 and 41.

**Done when:** creating a website produces a full row of `Page`/`PageSection` records with zero content, and a manual `PATCH` to one field updates only that field's row (verify via `version` incrementing).

## Step 7 — AI Content Generation
1. Implement `POST /api/ai/generate-content`: takes business info, calls the AI provider, validates the structured JSON response against the target page schemas, and writes the initial `PageContent` rows.
2. Implement fallback: if AI is unavailable or output fails validation, populate with the template's predefined default content instead of failing the request (`docs/AI.md`).
3. Implement `POST /api/websites/:websiteId/pages/:pageId/ai-edit` for targeted single-field/section edits, returning a validated `ContentUpdate[]` per `docs/DATABASE.md` section 12.

**Done when:** creating a website with valid business info results in populated, schema-valid `PageContent`, and disabling the AI provider (e.g. via env var) still produces a usable website with default content.

## Step 8 — Website Preview & Runtime Rendering
1. Scaffold `apps/website-runtime` in Next.js.
2. Implement a route that, given `templateId` + `tenantId`/`websiteId`, fetches `Page`/`PageContent` and renders the matching template component with that data.
3. Implement the platform app's in-dashboard preview (likely an iframe or shared rendering call into `website-runtime`).

**Done when:** a newly created website with AI-generated content renders visually end to end through at least one template (`ecommerce-01` or `business-01`).

## Step 9 — Admin Dashboard Shell
1. Build the platform app's authenticated dashboard shell (nav, tenant context, website status widget) per `docs/ADMIN.md`.
2. Wire the dashboard summary cards (revenue, orders, products, low stock, website/deployment status) to real (even if mostly-zero) API data — no hardcoded placeholder numbers left in shipped code.

**Done when:** logging in as a tenant user shows a dashboard reflecting that tenant's actual (empty) data, not another tenant's or fake data.

## Step 10 — Products, Categories, Inventory (CRUD)
1. Implement `Category` CRUD endpoints.
2. Implement `Product` CRUD endpoints, including image upload to object storage (never Base64 in Postgres — `docs/DECISIONS.md` 005).
3. Implement `Inventory` read/adjust endpoints, auto-creating an `Inventory` row when a `Product` is created.
4. Build the corresponding admin UI pages (Products, Add Product, Edit Product, Product Details) per `docs/ADMIN.md`.

**Done when:** a tenant user can create a category, create a product with images in that category, see it appear in inventory, and edit/delete it — all scoped correctly to their tenant.

## Step 11 — Bulk Import
1. Implement `POST /api/products/import`: accept a spreadsheet, parse, validate rows (type, required columns, formula-injection defense per `docs/SECURITY.md`), and create an `ImportJob`.
2. Implement the Upload -> Column mapping -> Validation -> Preview -> Confirm -> Import -> Results flow from `docs/ADMIN.md`.
3. Implement `GET /api/imports/:id` and `GET /api/imports/:id/errors`.

**Done when:** uploading a spreadsheet with some invalid rows produces a job reporting correct success/failure counts and per-row error detail, and only valid rows are imported.

## Step 12 — Orders & Customers (Minimum for MVP)
1. Implement `Customer` and `Order`/`OrderItem` models' CRUD as needed for the admin dashboard to display real order data (checkout itself may come from the template's storefront calling these APIs, or may be stubbed if out of MVP scope — confirm before building).
2. Implement `GET /api/orders`, `GET /api/orders/:id`, `PATCH /api/orders/:id/status`.

**Done when:** the admin Orders page in `docs/ADMIN.md` renders real order records with correct status transitions.

## Step 13 — Deployment Engine
1. Implement `packages/deployment`'s `DeploymentProvider` interface from `docs/DEPLOYMENT.md`.
2. Implement one concrete provider (pick one: Vercel or Render — record the choice in `docs/DECISIONS.md`).
3. Implement `POST /api/websites/:id/deploy`: creates a `Deployment` row (`PENDING`), kicks off an async job, and returns immediately with the deployment ID.
4. Implement the job itself: validate -> prepare repository -> inject public configuration only (never secrets, per `docs/SECURITY.md`) -> push -> trigger provider deploy -> poll/webhook for status -> update `Deployment.status` through the full state machine.
5. Implement `GET /api/deployments/:id` and `GET /api/websites/:id/deployments`.
6. On failure: store `errorMessage`, set `FAILED`, keep the previous successful deployment live (never tear it down pre-emptively).

**Done when:** deploying a real website via the chosen provider results in a live, reachable URL, and a deliberately-broken deployment (e.g. bad config) fails gracefully without affecting a prior live deployment.

## Step 14 — Subdomain
1. Wire the platform-controlled subdomain (e.g. `{tenantSlug}.yourplatform.app`) into the deployment step so every successful deployment is reachable without a custom domain.

**Done when:** every live deployment has a working subdomain URL shown in the admin dashboard.

## Step 15 — Hardening Pass Before Calling MVP Done
1. Re-read `docs/SECURITY.md` top to bottom and check off each requirement against the actual code (tenant isolation tests, password hashing, secret handling, file upload validation, spreadsheet validation, rate limiting, no stack traces in prod, no sensitive values in logs).
2. Re-run the cross-tenant isolation tests from Step 4 against every module built since, not just the ones that existed at Step 4.
3. Confirm generated repositories/deployments contain zero platform secrets (grep the generated output for known secret variable names).

**Done when:** every item in `docs/SECURITY.md` has a corresponding passing test or a documented reason it's deferred (recorded in `docs/DECISIONS.md`).

---

## Explicitly Out of Scope Until After Step 15
Custom domains beyond basic subdomain, payments/subscriptions, visual/drag-and-drop editor, multi-language, analytics, SEO tooling, email marketing, advanced AI (rewrite tone, blog generation, image generation). These are Phase 11+ in `docs/ROADMAP.md` — do not pull them forward.
