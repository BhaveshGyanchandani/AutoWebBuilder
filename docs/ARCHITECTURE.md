# ARCHITECTURE.md

# Tech Stack (see docs/DECISIONS.md 011–015)
- **Platform app**: Next.js (`apps/platform`) — auth UI, template selection, business info form, preview, admin dashboard.
- **Website runtime**: Next.js (`apps/website-runtime`) — renders deployed tenant websites via SSR/SSG.
- **API**: NestJS (`apps/api`) — one module per domain area (see `docs/STRUCTURE.md`).
- **ORM**: Prisma against PostgreSQL (`packages/database`).
- **Validation**: Zod (`packages/validation`) at every API boundary and for AI output.
- **Object storage**: S3-compatible bucket (e.g. AWS S3, Cloudflare R2) for logos, product images, media.
- **Monorepo**: Turborepo + pnpm workspaces.
- **Auth**: JWT access token (short-lived) + httpOnly refresh token cookie. See `docs/API.md` for the flow and `docs/SECURITY.md` for storage rules.

# System Architecture

```text
Customer
  |
  v
Platform Frontend (Next.js)
  |
  v
API Layer (NestJS)
  |
  +-------------------+------------------+
  |                   |                  |
  v                   v                  v
PostgreSQL       Object Storage      AI Service
(Prisma)         (S3-compatible)     (content only)
  |
  v
Tenant Data

API -> Deployment Service -> Git Provider -> Deployment Provider -> Live Website
```

# Four Core Systems
1. Website Builder
2. CMS/Admin
3. Multi-Tenant Backend
4. Deployment Engine

# Multi-Tenancy
All customers share the same backend. Each tenant has a unique `tenantId`.

Tenant-owned records must be scoped to the authenticated tenant.

# Website Relationship
```text
Tenant
  └── Website
      ├── templateId
      ├── configuration
      ├── generatedContent
      └── deployment
```

# E-commerce Relationship
```text
Tenant
 ├── Website
 ├── Products
 ├── Categories
 ├── Inventory
 ├── Customers
 └── Orders
```

# Request Flow
Browser -> API -> authentication -> resolve tenant -> authorization -> service -> repository -> DB -> response.

Concretely, on every protected request:
1. NestJS `AuthGuard` verifies the JWT access token signature and expiry.
2. The guard decodes `userId`, `tenantId` and `role` from the token claims (never from a request body/header/query param).
3. A `TenantGuard` confirms the resolved `tenantId` matches the tenant that owns the requested resource (loaded from DB, not trusted from the client).
4. A `RolesGuard` checks the decoded `role` against the route's required roles.
5. Only after all three guards pass does the controller invoke the service layer.

Never trust a tenant ID supplied directly by the browser (body, header, or query string). It is only ever read from the verified access token.

# Website Rendering
A website receives public configuration such as:
```json
{
  "templateId": "ecommerce-01",
  "tenantId": "tenant_001"
}
```

Template selection determines presentation. Tenant data determines content. Backend determines business operations. Deployment determines hosting.
