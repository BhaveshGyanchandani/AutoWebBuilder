# API.md

Base path: `/api`

# Authentication
```http
POST /api/auth/register
POST /api/auth/login
POST /api/auth/logout
POST /api/auth/refresh
GET  /api/auth/me
```

Token flow (see `docs/DECISIONS.md` 015):
1. `POST /api/auth/login` validates credentials and returns a short-lived JWT access token (~15 min) in the response body, and sets a long-lived refresh token as an httpOnly, secure cookie (~30 days).
2. The access token carries `userId`, `tenantId` and `role` as claims and is sent as `Authorization: Bearer <token>` on every subsequent request.
3. `POST /api/auth/refresh` reads the refresh cookie, validates it against the stored hash, and issues a new access token. Refresh tokens are rotated on each use (the old one is invalidated) to limit replay risk.
4. `POST /api/auth/logout` invalidates the current refresh token server-side and clears the cookie.
5. Passwords are hashed with bcrypt/argon2 before storage; never compare or log plaintext (see `docs/SECURITY.md`).

Auth implementation notes (Decisions 017, 018):
- `register` creates a tenant + owner and logs the user in. `login`/`refresh` return `{ accessToken, expiresIn, user }`; the refresh token only ever travels in the cookie.
- Errors always have the shape `{ statusCode, error, message, details?, requestId }`. Validation failures list `details: [{ path, message }]`.
- Auth routes are rate limited per IP (`RATE_LIMIT_AUTH_PER_MIN`). `GET /api/health` is public.

# Templates
(Authenticated; only ACTIVE templates.)
```http
GET /api/templates
GET /api/templates/:templateId
```

# Websites
```http
POST   /api/websites
GET    /api/websites/:id
PATCH  /api/websites/:id
DELETE /api/websites/:id
POST   /api/websites/:id/preview
```

Example creation payload:
```json
{
  "templateId": "ecommerce-01",
  "companyName": "ABC Furniture",
  "businessType": "Furniture manufacturer",
  "whatTheySell": "Premium furniture",
  "businessGoal": "Increase online sales"
}
```

# Pages & Page Content
```http
GET   /api/websites/:websiteId/pages
GET   /api/websites/:websiteId/pages/:pageId
PATCH /api/websites/:websiteId/pages/:pageId/content
```
`PATCH .../content` accepts one or more field-level or section-level updates (see `docs/DATABASE.md` sections 9–10) and validates each against the page's `PageSchema` before writing.

Field-level shape is also accepted: `{ "section": "hero", "field": "title", "value": "..." }`. Unknown sections/fields and wrong value types are rejected (400, with `details`), and a request is all-or-nothing. Each written field's `version` increments. Writes require TENANT_OWNER/ADMIN/EDITOR; creating/updating/deleting websites requires OWNER/ADMIN. Another tenant's ids always return 404.

`GET /api/websites` (list) is also available; `PATCH /api/websites/:id` accepts `companyName, businessType, whatTheySell, businessGoal, theme, status (DRAFT|ARCHIVED)`.

Example section-level update body:
```json
{
  "section": "hero",
  "updates": {
    "title": "Experience Timeless Luxury",
    "description": "Discover premium products designed for modern living."
  }
}
```

# AI
```http
POST /api/ai/generate-content
POST /api/websites/:websiteId/pages/:pageId/ai-edit
```
`generate-content` runs the initial full-content generation described in `docs/AI.md`. `ai-edit` runs the targeted single-field/section flow described in `docs/DATABASE.md` section 11 (e.g. "make the hero sound more premium") and returns a `ContentUpdate[]` that is validated exactly like a manual `PATCH .../content` call — the AI never writes to the database directly.

The backend validates the AI output before persistence.

# Products
```http
GET    /api/products
POST   /api/products
GET    /api/products/:id
PATCH  /api/products/:id
DELETE /api/products/:id
```

# Product Import
```http
POST /api/products/import
GET  /api/imports/:id
GET  /api/imports/:id/errors
```

# Categories
```http
GET    /api/categories
POST   /api/categories
PATCH  /api/categories/:id
DELETE /api/categories/:id
```

# Inventory
```http
GET   /api/inventory
PATCH /api/inventory/:productId
```

# Orders
```http
GET /api/orders
GET /api/orders/:id
PATCH /api/orders/:id/status
```

# Deployments
```http
POST /api/websites/:id/deploy
GET  /api/deployments/:id
GET  /api/websites/:id/deployments
```

Deployment creation should return a job/deployment ID rather than blocking indefinitely.

# Domains
```http
POST   /api/websites/:id/domains
GET    /api/websites/:id/domains
POST   /api/domains/:id/verify
DELETE /api/domains/:id
```

# API Security
Every protected endpoint checks authentication, authorization, tenant ownership and input validation.

# Implemented endpoints added in Steps 7–15 (reference)

| Area | Endpoints |
|---|---|
| AI | `POST /api/ai/generate-content {websiteId, overwrite?}` → `{source: ai|mixed|fallback, pages[]}`; `POST /api/websites/:websiteId/pages/:pageId/ai-edit {instruction, section, fields?}` → `{updates[]}` (proposals only) |
| Preview | `POST /api/websites/:id/preview` → `{url}` (runtime link, 10 min, one website); `GET /api/public/preview/:websiteId?token=` (used by website-runtime) |
| Dashboard | `GET /api/dashboard/summary` |
| Categories | `GET/POST /api/categories`, `PATCH/DELETE /api/categories/:id` |
| Products | `GET /api/products?search&status&categoryId&page&pageSize`, `POST`, `GET/PATCH/DELETE /api/products/:id` (money is a 2-decimal string) |
| Uploads | `POST /api/uploads` (multipart `file`, optional `productId`, `altText`), `DELETE /api/uploads/:id`; dev file route `GET /api/files/media/:tenant/:file` |
| Inventory | `GET /api/inventory?lowStockOnly`, `PATCH /api/inventory/:productId {set|adjust, lowStockThreshold}` |
| Bulk import | `POST /api/products/import` (multipart `file`) → headers + suggested mapping; `POST /api/imports/:id/validate {mapping}`; `POST /api/imports/:id/confirm`; `GET /api/imports/:id`; `GET /api/imports/:id/errors` |
| Orders | `GET /api/orders?status`, `GET /api/orders/:id`, `PATCH /api/orders/:id/status {status}`, `GET /api/customers` |
| Storefront (public) | `POST /api/public/sites/:websiteId/orders` |
| Deployments | `POST /api/websites/:id/deploy` → 202 + deployment, `GET /api/deployments/:id`, `GET /api/websites/:id/deployments` |
