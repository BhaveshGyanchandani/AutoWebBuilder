# Website Platform

A template-driven SaaS platform for automatically creating, managing and deploying business websites.

## Concept
Customers select a professionally designed template, provide basic business information, manage products through an admin dashboard and deploy their website.

AI is used only for content generation.

## Core Flow
Choose Template -> Business Information -> Generate Content -> Preview -> Create Tenant -> Admin Dashboard -> Products/Inventory -> Deploy -> Live Website.

## Core Formula
Template + Tenant Configuration + AI Content + Database Data = Customer Website.

## Multi-Tenant Architecture
All customers share the same backend. Each customer is isolated using `tenantId`.

## Initial Templates
- ecommerce-01
- ecommerce-02
- ecommerce-03
- business-01
- restaurant-01
- portfolio-01

## Documentation
- `.claude/skill.md`
- `.claude/rules.md`
- `docs/PROJECT.md`
- `docs/STRUCTURE.md`
- `docs/ARCHITECTURE.md`
- `docs/DATABASE.md`
- `docs/API.md`
- `docs/TEMPLATES.md`
- `docs/DEPLOYMENT.md`
- `docs/ADMIN.md`
- `docs/SECURITY.md`
- `docs/AI.md`
- `docs/ROADMAP.md`
- `docs/DECISIONS.md`
- `docs/BUILD_PLAN.md` — start here to build step by step
- `docs/SECURITY_CHECKLIST.md` — every security requirement mapped to code and tests
- `PROJECT_VISION.md` — founder intent (real payments in v1, component editor later)

## Tech Stack
Next.js (platform app + website runtime) · NestJS (API) · PostgreSQL + Prisma · Zod · Turborepo + pnpm · S3-compatible object storage. See `docs/DECISIONS.md` 011–015 for rationale.

## MVP Goal
A user should be able to create and deploy a functional website without writing code.

## Long-Term Vision
Website generation, CMS, e-commerce, inventory, orders, custom domains, analytics, payments, SEO, AI content tools, visual customization and automated deployment.

## Quick Start (one command)
Start Docker Desktop, then either **double-click `start.bat`** (Windows) or run:
```bash
pnpm start:all
```
It creates `.env` if needed, installs, starts Postgres, builds, migrates, seeds and runs the API, preview app and
dashboard together (Ctrl+C stops everything). Open http://localhost:3100.

## Local Development
(Manual steps, if you prefer them.)
```bash
corepack enable                 # makes `pnpm` available (once)
pnpm install
cp .env.example .env            # then set JWT_ACCESS_SECRET to a random 32+ char string
docker compose up -d postgres
pnpm db:migrate                 # apply migrations (also generates the Prisma client)
pnpm db:seed                    # platform admin + the template registry
pnpm build                      # builds shared packages + apps once
```
Run the three apps (separate terminals):
```bash
pnpm --filter @website-platform/api dev              # API              http://localhost:4000/api/health
pnpm --filter @website-platform/website-runtime dev  # preview renderer http://localhost:3001
pnpm --filter @website-platform/platform dev         # dashboard        http://localhost:3100
```
Then open http://localhost:3100, register, pick a template, deploy. With `DEPLOY_PROVIDER=local` your site is
served at `http://<your-business-slug>.localhost:4000` — no cloud keys needed.

Tests: `pnpm test` (templates unit tests + API e2e suite against an auto-created `website_platform_test` database), `pnpm typecheck`.

### What works without any API keys
Everything. Missing keys degrade gracefully: no `AI_API_KEY` → templates use their default content; no `STORAGE_*` →
images are stored on local disk; `DEPLOY_PROVIDER=local` → static sites are hosted by the API. Add real keys in `.env`
when you are ready (see `.env.example`; `docs/SECURITY_CHECKLIST.md` lists what to smoke-test first).

### Repository map
`apps/api` NestJS API · `apps/platform` dashboard · `apps/website-runtime` preview renderer ·
`templates` template folders (`ecommerce-01` multi-page store, `System_design_and_optimization` shared by all templates) · `packages/*` database, types, validation (Zod),
template-contract, deployment providers, ui.
