# PROJECT_VISION.md — Website Platform (Founder Intent)

This document captures the **actual product intent** behind the platform, in plain terms, based on direct Q&A. It is meant to sit alongside the existing `docs/PROJECT.md`, `docs/ROADMAP.md`, and `docs/DECISIONS.md` — not replace them. Where this doc adds or sharpens something those files leave open, that is called out explicitly.

---

## 1. What this actually is

This is a **real SaaS product**, intended to be launched and sold — not a demo, not a portfolio piece.

That distinction matters because it changes the bar for everything downstream:
- Multi-tenant isolation has to be genuinely secure, not "good enough to show."
- Payments have to actually work end-to-end (see §3), not be mocked.
- The template system has to be maintainable long-term, because customers will be relying on it.

**Litmus test for every future decision:** would this hold up for a paying stranger who has no idea how the platform works internally, and who will be upset if their site or their customers' payments break?

---

## 2. The core idea, in one line

> A business owner picks a professionally designed template, fills in their business info, gets an AI-generated first draft of content, manages products through an admin dashboard, and deploys a live, real website — with a working store if they need one — without writing code.

Everyone shares one backend. Every customer (tenant) is isolated by `tenantId`, but the platform, security layer, and infrastructure are the same for all of them. This is confirmed and non-negotiable per `docs/DECISIONS.md` (003).

---

## 3. Customization model: template now, component-based later — same backend, same security

This is the most important clarification this doc adds, because it wasn't fully explicit before.

### Phase A (current, v1): Template-based
- Customers choose from a fixed set of predefined templates (`ecommerce-01`, `business-01`, etc., per `docs/DECISIONS.md` 001/006).
- Customization within a template is content-level: text, images, logo, business info, product data — not structural.
- This keeps output predictable and fast to build, per Decision 001 and Decision 009 (no drag-and-drop builder yet).

### Phase B (planned, later): Component-based, Shopify-style — but full control
- Every element becomes independently editable: navbar, buttons, sections, layout blocks, etc.
- The customer gets **full visual control** over their site, similar in spirit to Shopify's theme editor, but the goal is to go further: full control over composition, not just swapping pre-built sections.
- Critically: **this does not fork the architecture.** Every tenant, however customized their site becomes, still runs on:
  - the same multi-tenant backend,
  - the same security/authorization layer,
  - the same core data model (tenants, products, orders, content).
- In other words, Phase B is an evolution of the *rendering and editing layer* on top of the existing tenant/template/content model already defined in `DATABASE.md`'s `pages` / `page_schemas` / `page_sections` / `page_content` tables (Decision 016). Those tables were explicitly designed so that "dynamic" lives in the JSONB `schema`/`value` payloads, not in the table structure — which is exactly the seam a future component-based editor would build on.

**Practical implication for architecture decisions from here on:** anything built for Phase A's template system should be built so a component-level override can slot in later without a second security model, a second tenant model, or a parallel backend. Don't build Phase A in a way that has to be thrown away for Phase B — build the section/content model generically enough now.

This belongs as an explicit addition to `docs/ROADMAP.md` Phase 13 ("Visual editor, Component editor") and `docs/DECISIONS.md` — right now those mention component/visual editing only as a vague long-term item; this doc is the reasoning for *why* and *how* it should connect to what's built today.

---

## 4. Payments: real, in v1 — not a v2 nice-to-have

This is a firm decision, not a "maybe later":

- **v1 ships with real, working payments** — Stripe and/or Razorpay — not a product catalog with no checkout.
- Customers' end-users must be able to actually buy something and have it actually charge, on day one of a tenant's store going live.

This changes how some of the existing docs should be read:

- `docs/ROADMAP.md` Phase 12 ("Monetization: Plans, Subscriptions, Payments") is about **the platform's own revenue** (charging tenants for platform plans). That is separate from this requirement.
- This requirement is about **the tenant's storefront** being able to process **their customers'** payments — i.e., real checkout on the generated e-commerce websites themselves, which today's `PROJECT.md` customer journey and `ROADMAP.md` Phase 8–10 (CMS / Bulk Import / Deployment) don't yet explicitly call out as needing live payment processing in v1.

**What "real" means concretely:**
- Actual Stripe and/or Razorpay integration (not a stub/mock payment step).
- Real order creation, real payment confirmation/webhook handling, real order status tracking.
- Per-tenant payment configuration (each tenant connects their own Stripe/Razorpay account or sub-account — this needs an explicit decision on model: platform-as-merchant-of-record vs. tenant-owns-their-own-gateway account. This should be resolved and recorded as a new entry in `docs/DECISIONS.md` before building it, since it affects data model, compliance, and payout flow.)
- This needs its own section in `docs/API.md` and `docs/DATABASE.md` (orders, payment intents/transactions, webhook event log) if not already present — worth checking against the current schema.

**Suggested new Roadmap phase (or explicit sub-scope inside existing Phase 9/10):** "Payments & Checkout" — sitting alongside Bulk Import / Deployment rather than deferred to Phase 12, since it's required for MVP e-commerce templates specifically, even though the platform's own subscription billing can still come later.

---

## 5. Who this is for

Unchanged from `docs/PROJECT.md` — this doc doesn't add anything new here, just reaffirms it as real and commercial rather than illustrative:

Clothing stores, furniture businesses, electronics stores, restaurants, local businesses, agencies, freelancers, service businesses, small manufacturers, startups — anyone who needs a professional site (increasingly, a store with real checkout) without writing code.

---

## 6. What "done" for v1 looks like, restated with the above folded in

A customer should be able to go from **zero** to:
1. A live, deployed website (existing MVP definition, unchanged), **and**
2. If it's an e-commerce template: a storefront where a real customer can complete a real purchase with a real payment provider, and the tenant can see and manage that order.

That second half is new relative to the current `ROADMAP.md` MVP Definition, which stops at "Deploy -> Live website" without stating checkout as part of MVP for e-commerce templates. This doc is the record of that decision so it doesn't quietly slip into a later phase.

---

## 7. Open questions this raises (worth resolving next, not answered here)

These fall out directly from the three decisions above and should probably be the next round of Q&A with whoever specs the architecture:

1. **Payments model:** Does the platform act as merchant of record (one platform-level Stripe/Razorpay account, splitting payouts to tenants), or does each tenant connect their own account (Stripe Connect / Razorpay Route)? This drives a lot of downstream data model and compliance work.
2. **Which templates get checkout in v1?** All e-commerce templates, or just one flagship template first?
3. **Component-based editor (Phase B) timing:** Is there a target — "after N paying customers," "after v1 stabilizes" — or is it deliberately open-ended until v1 proves demand?
4. **Does Phase B's full component control include the navbar/global layout, or just page-body sections?** ("Full control over it on the same site" suggests global, but worth pinning down since it affects how deep the section/schema model in `DATABASE.md` needs to go.)

---

*Source: direct founder Q&A, cross-referenced against the existing repo docs (`README.md`, `docs/PROJECT.md`, `docs/ROADMAP.md`, `docs/DECISIONS.md`, `docs/DATABASE.md`) as of the uploaded `website-platform-step0` snapshot.*
