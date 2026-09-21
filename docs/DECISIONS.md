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
