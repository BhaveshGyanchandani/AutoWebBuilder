# STRUCTURE.md

Tooling: pnpm workspaces + Turborepo. `apps/platform` and `apps/website-runtime` are Next.js. `apps/api` is NestJS. `packages/database` is Prisma. See `docs/DECISIONS.md` 011–014.

# Recommended Repository Structure

```text
website-platform/
├── apps/
│   ├── platform/
│   ├── api/
│   └── website-runtime/
├── packages/
│   ├── database/
│   ├── types/
│   ├── validation/
│   ├── ui/
│   ├── template-contract/
│   └── deployment/
├── templates/
│   ├── ecommerce-01/
│   ├── ecommerce-02/
│   ├── ecommerce-03/
│   ├── ecommerce-04/
│   ├── ecommerce-05/
│   ├── business-01/
│   ├── business-02/
│   ├── restaurant-01/
│   └── portfolio-01/
├── scripts/
├── docs/
├── .claude/
├── .env.example
├── package.json
├── turbo.json
├── README.md
└── docker-compose.yml
```

# Platform App
Responsible for authentication, template selection, website creation, preview, admin dashboard, deployment UI and account management.

# API App
Recommended modules:
```text
auth/
tenants/
users/
websites/
templates/
products/
categories/
inventory/
orders/
customers/
uploads/
imports/
deployments/
domains/
ai/
```

Each module is a NestJS module and should contain:
```text
<module>/
├── <module>.module.ts
├── <module>.controller.ts
├── <module>.service.ts
├── <module>.repository.ts   (Prisma queries live here only)
├── dto/                     (Zod or class-validator input/output shapes)
└── <module>.guard.ts        (only where module-specific authorization is needed)
```
Controllers never call Prisma directly — only the repository layer does. This keeps tenant-scoping logic in one place per module.

# Website Runtime
Responsible for rendering deployed websites from template configuration.

# Template Structure
Example:
```text
templates/ecommerce-01/
├── pages/
│   ├── Home.tsx
│   ├── Products.tsx
│   ├── ProductDetails.tsx
│   ├── Cart.tsx
│   └── Checkout.tsx
├── components/
├── assets/
├── config.ts
├── theme.ts
└── README.md
```

# Shared Packages
- database: DB client/schema/migrations
- types: shared TypeScript types
- validation: Zod or equivalent schemas
- ui: shared dashboard UI
- template-contract: common template interfaces
- deployment: provider abstractions

# Boundaries
UI -> API client -> API -> Service -> Repository -> Database.

Generated websites must never contain platform secrets or deployment credentials.
