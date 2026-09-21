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

## Tech Stack
Next.js (platform app + website runtime) · NestJS (API) · PostgreSQL + Prisma · Zod · Turborepo + pnpm · S3-compatible object storage. See `docs/DECISIONS.md` 011–015 for rationale.

## MVP Goal
A user should be able to create and deploy a functional website without writing code.

## Long-Term Vision
Website generation, CMS, e-commerce, inventory, orders, custom domains, analytics, payments, SEO, AI content tools, visual customization and automated deployment.
