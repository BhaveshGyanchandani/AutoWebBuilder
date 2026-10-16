# SECURITY_CHECKLIST.md — Step 15 hardening pass

Every requirement in `docs/SECURITY.md`, the code that implements it, and the automated test that proves it
(all tests run in CI via `pnpm test`). Anything not yet done is listed under **Deferred** with the reason.

| Requirement (SECURITY.md) | Implementation | Proof |
|---|---|---|
| **Tenant isolation** — A never reaches B | `tenantId` only from the verified JWT (`AuthGuard`); `TenantGuard` + `@OwnedResource` 404s foreign ids; `PrismaService.forTenant()` pins every query; DECISIONS 020 | `tenant-isolation.e2e-spec.ts` (Step 4), `tenant-isolation-all.e2e-spec.ts` (every module: websites, pages, products, categories, inventory, uploads, orders, customers, imports, deployments, dashboard, AI, preview) |
| Never trust a browser-supplied tenant id | Body/query/header tenant ids are rejected (`.strict()` schemas) or ignored | isolation specs ("client-supplied tenantId is never trusted") |
| **Passwords** never plaintext | argon2id (`PasswordService`), constant-time login path, no password in logs | `auth.e2e-spec.ts` (hash format, same 401 for unknown email / wrong password), `security.e2e-spec.ts` (log redaction) |
| **Authorization**: authenticated → role → tenant → ownership | Global guard order Throttler → Auth → Tenant → Roles; routes are private by default (`@Public()` opt-out) | `security.e2e-spec.ts` ("requires authentication on every non-public route"), role tests in each module spec |
| Refresh-token safety | Opaque 256-bit token, SHA-256 at rest, rotation, family revocation on reuse, httpOnly + SameSite=Lax + Secure(prod) cookie scoped to `/api/auth` | `auth.e2e-spec.ts`, `security.e2e-spec.ts` (Secure flag in production) |
| **Secrets** never committed / never shipped | `.env` git-ignored; `.env.example` placeholders are treated as "not configured"; production refuses placeholder JWT secret; deployment output scanned (`assertNoSecrets`) before publish | `security.e2e-spec.ts` (config), `deployments.e2e-spec.ts` (no secrets/tokens in the published site), `render-and-providers.spec.ts` (`assertNoSecrets`) |
| **AI output is untrusted** | JSON parse → per-field schema validation → markup stripping → fallback to template defaults; AI never writes (edits return proposals); media fields never AI-filled; prompt treats customer text as data | `ai.e2e-spec.ts` |
| **File uploads** | Content sniffing (not extension/MIME), PNG/JPEG/WebP/GIF only (no SVG), size + dimension limits, ownership check on `productId`, random server-chosen keys, strict public file route | `catalog.e2e-spec.ts` (uploads) |
| **Spreadsheets** | Extension must match content, size/row/column/cell caps, zip-bomb check, formulas and `= + - @` cells rejected, server re-validates the stored file on confirm, atomic claim prevents double import | `imports.e2e-spec.ts` |
| **API security**: rate limiting, validation, CORS, secure headers | `@nestjs/throttler` (global + stricter auth/AI/checkout/deploy limits), Zod on every boundary, `helmet`, explicit CORS allow-list (open, credential-less CORS only on `/api/public/*`), body-size limit | `security.e2e-spec.ts` (429 + Retry-After, CORS, headers, 413), every module spec (400s) |
| No stack traces in production | Global `AllExceptionsFilter`: generic 500, details only in server log with request id | `security.e2e-spec.ts` ("never leaks stack traces") |
| **Logging**: no passwords/tokens/keys | pino redaction (`common/logging.ts`), bodies never logged, provider errors exclude response bodies | `security.e2e-spec.ts` (redaction), `ai.e2e-spec.ts` (provider errors) |
| **Deployment security**: public config only | Sites are static HTML rendered from a public snapshot (no stock counts, no ids besides the public website id); provider tokens live only in the API process | `deployments.e2e-spec.ts`, `render-and-providers.spec.ts` |
| Generated-site XSS | React server rendering escapes all content; `javascript:`/`data:` URLs rejected; theme values allow-listed; JSON in `<script>` escaped; strict CSP meta; storefront script uses `textContent` only | `render-and-providers.spec.ts`, `websites.e2e-spec.ts` |
| Delivery hardening for every template (CDN, caching, CSP, rate limits, pagination) | All implemented once in `templates/System_design_and_optimization` and applied by `buildSite()`: CSP computed per page with no `unsafe-inline`, immutable fingerprinted assets, security + cache headers (`_headers`, `vercel.json`, local host), client rate limiting and circuit breaker, pagination input clamping, JSON-LD/`<script>` escaping, API origin allowed only on pages that run JS | `templates/tests/system-design.spec.ts`, `templates/tests/ecommerce-01.spec.ts` (XSS, CSP on every page, every template through the pipeline), `deployments.e2e-spec.ts` |
| Money / inventory integrity | Decimal columns, server-side prices, guarded SQL for stock changes, atomic multi-item reservation | `orders.e2e-spec.ts` (concurrent checkouts never oversell), `catalog.e2e-spec.ts` |
| SQL injection | Prisma parameterisation; the two raw queries use tagged templates (bound parameters) | `security.e2e-spec.ts` |

## Deferred / known limitations (recorded, not forgotten)

- **Access tokens live up to 15 minutes after a suspension.** `/auth/me`, login and refresh re-check status; other routes trust the token until expiry (stateless JWT trade-off, DECISIONS 018).
- **No email verification / password reset / MFA yet.** Registration is open; add before launch (needs an email provider).
- **Rate limits are in-memory per API instance.** With more than one instance, back the throttler with Redis.
- **Deployment jobs run in-process.** A restart marks in-flight jobs FAILED (`failStale`); use a real queue when running multiple instances.
- **Vercel and GitHub providers are unit-tested with a mocked `fetch` only.** They have not been run against live accounts; do a smoke deploy once you add the tokens.
- **S3 storage driver is untested against a real bucket** (local driver is covered); smoke-test once `STORAGE_*` is set.
- **Payments are not implemented** (DECISIONS 019). Storefront checkout creates PENDING orders and reserves stock; do not take real customers until the payment model is decided and built.
- **Malware scanning of uploads** is not performed (images are re-validated by content only).
- **Tenant id appears in public image URLs** (`/media/<tenantId>/…`). Ids are not credentials (authorisation never uses a client-supplied id), but switch to opaque keys if that is a concern.
