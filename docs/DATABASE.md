# DATABASE.md

# Database Strategy

The platform uses **PostgreSQL as the primary production database**.

The database architecture is intentionally **dynamic at the content layer** while remaining stable at the physical database layer.

The key principle is:

> **Do not create a new physical PostgreSQL table for every page, customer, or template.**
>
> Instead, maintain a stable relational core and build a dynamic **Page → Schema → Section → Field → Value** system on top of it.

This gives the platform the flexibility of dynamic schemas without creating thousands of database tables or migrations.

Recommended stack:
- PostgreSQL
- Prisma or Drizzle
- Object storage for images/media
- JSON/JSONB where flexible metadata or schema definitions are required

---

# 1. Database Architecture

The database is divided into two major categories.

```text
DATABASE
│
├── PLATFORM / BUSINESS DATA
│   ├── users
│   ├── tenants
│   ├── websites
│   ├── templates
│   ├── products
│   ├── categories
│   ├── inventory
│   ├── customers
│   ├── orders
│   ├── order_items
│   ├── media
│   ├── imports
│   ├── deployments
│   └── domains
│
└── DYNAMIC PAGE CONTENT SYSTEM
    ├── pages
    ├── page_schemas
    ├── page_sections
    └── page_content
```

Business data such as products, inventory and orders should remain strongly relational.

Website page content should use the dynamic schema/content system.

---

# 2. Core Concept: Dynamic Page Schemas

Every website can contain different pages.

For example:

```text
Home
Product List
Product Details
About
Contact
Services
FAQ
Restaurant Menu
Portfolio
```

Each page can have a completely different content structure.

For example:

```text
HOME
├── hero
│   ├── title
│   ├── description
│   ├── buttonText
│   └── image
│
├── features
│   ├── title
│   ├── description
│   └── items
│
└── testimonials
    ├── title
    └── items
```

While:

```text
PRODUCT_LIST
├── header
│   ├── title
│   └── description
│
├── filters
│   ├── enabled
│   └── categories
│
└── productGrid
    ├── columns
    └── itemsPerPage
```

And:

```text
PRODUCT_CONTENT
├── productHero
│   ├── title
│   ├── description
│   └── image
│
├── specifications
│   └── fields
│
└── faq
    └── items
```

The platform therefore must not assume that every page has the same fields.

---

# 3. The Dynamic Content Model

The fundamental model is:

```text
Tenant
  ↓
Website
  ↓
Page
  ↓
Page Schema
  ↓
Section
  ↓
Field
  ↓
Value
```

Or conceptually:

```text
TEMPLATE
   ↓
TEMPLATE PAGE
   ↓
PAGE SCHEMA
   ↓
PAGE SECTIONS
   ↓
CONTENT FIELDS
   ↓
TENANT VALUES
```

The template defines what a page can contain.

The tenant owns the actual values.

The frontend renders those values.

AI can modify individual fields or sections without regenerating the entire website.

---

# 4. Why We Do Not Create Physical Tables Per Page

Do NOT implement the system like this:

```sql
CREATE TABLE home_customer_123 (...);
CREATE TABLE product_list_customer_123 (...);
CREATE TABLE product_content_customer_123 (...);
```

or:

```text
home table
product_list table
product_content table
about table
contact table
```

for every website.

This would create:
- excessive database tables
- migration complexity
- difficult backups
- difficult indexing
- difficult tenant management
- difficult schema versioning
- poor scalability

Instead, use stable tables:

```text
pages
page_schemas
page_sections
page_content
```

The **logical schema is dynamic**, while the **physical database schema remains stable**.

---

# 5. Page Table

The `pages` table represents a page belonging to a website.

```text
id
tenantId
websiteId
slug
name
templateId
schemaId
status
sortOrder
createdAt
updatedAt
```

Example:

```text
1 | tenant_123 | website_123 | home            | Home            | ecommerce-01 | schema_home_01
2 | tenant_123 | website_123 | products        | Product List    | ecommerce-01 | schema_products_01
3 | tenant_123 | website_123 | product-content | Product Details | ecommerce-01 | schema_product_01
```

Important:

`templateId` remains a first-class identifier throughout the platform.

---

# 6. Page Schema

The `page_schemas` table defines the structure of a page.

```text
id
templateId
pageType
version
schema
status
createdAt
updatedAt
```

The `schema` field can be stored as JSONB.

Example Home schema:

```json
{
  "page": "home",
  "sections": {
    "hero": {
      "title": "string",
      "description": "string",
      "buttonText": "string",
      "image": "media"
    },
    "features": {
      "title": "string",
      "items": "array"
    }
  }
}
```

Product List schema:

```json
{
  "page": "product-list",
  "sections": {
    "header": {
      "title": "string",
      "description": "string"
    },
    "filters": {
      "enabled": "boolean",
      "categories": "array"
    },
    "productGrid": {
      "columns": "number",
      "itemsPerPage": "number"
    }
  }
}
```

Product Content schema:

```json
{
  "page": "product-content",
  "sections": {
    "productHero": {
      "title": "string",
      "description": "string",
      "image": "media"
    },
    "specifications": {
      "fields": "object"
    },
    "faq": {
      "items": "array"
    }
  }
}
```

---

# 7. Page Sections

The `page_sections` table allows the system to identify sections independently.

```text
id
pageId
sectionKey
sectionType
sortOrder
schemaVersion
createdAt
updatedAt
```

Example:

```text
page: home
sectionKey: hero
sectionType: hero
sortOrder: 1
```

Another:

```text
page: home
sectionKey: features
sectionType: feature-grid
sortOrder: 2
```

This makes sections independently addressable.

---

# 8. Page Content

The `page_content` table stores individual content values.

Recommended structure:

```text
id
tenantId
websiteId
pageId
sectionId
sectionKey
fieldKey
fieldType
value
metadata
version
createdAt
updatedAt
```

`value` can use JSONB so that strings, numbers, arrays, objects and structured values can be represented.

For example:

```text
page      section     field          value
-------------------------------------------------------------
home      hero        title          Welcome to XYZ
home      hero        description    Premium products...
home      hero        buttonText     Shop Now
home      features    title          Why Choose Us
```

This is the core of the dynamic content architecture.

---

# 9. Field-Level Updates

Because content is stored at field/section granularity, the platform can update only what changed.

Example request:

```json
{
  "page": "home",
  "section": "hero",
  "field": "title",
  "value": "Experience Timeless Luxury"
}
```

The backend can perform:

```sql
UPDATE page_content
SET value = 'Experience Timeless Luxury',
    version = version + 1,
    updated_at = NOW()
WHERE tenant_id = $1
  AND page_id = $2
  AND section_key = 'hero'
  AND field_key = 'title';
```

No other content is regenerated.

---

# 10. Section-Level Updates

The same mechanism supports multiple related fields.

Example:

```json
{
  "page": "home",
  "section": "hero",
  "updates": {
    "title": "Experience Timeless Luxury",
    "description": "Discover premium products designed for modern living."
  }
}
```

The backend validates both fields against the page schema before updating them.

---

# 11. AI Content Architecture

AI should NOT generate or rewrite the complete frontend application.

AI operates on structured content.

The flow is:

```text
User Prompt
     ↓
AI understands requested change
     ↓
Identify Page
     ↓
Identify Section
     ↓
Identify Field(s)
     ↓
Retrieve Current Value
     ↓
Retrieve Relevant Schema
     ↓
Generate New Value
     ↓
Validate AI Output
     ↓
Update Only Requested Field(s)
```

Example user request:

```text
"Make my homepage hero sound more premium."
```

The platform can provide AI with:

```json
{
  "page": "home",
  "section": "hero",
  "availableFields": [
    "title",
    "description",
    "buttonText"
  ],
  "currentContent": {
    "title": "Welcome to XYZ",
    "description": "We sell premium furniture."
  },
  "businessContext": {
    "businessName": "XYZ",
    "businessType": "Luxury Furniture"
  }
}
```

AI can return:

```json
{
  "updates": [
    {
      "section": "hero",
      "field": "title",
      "value": "Experience Timeless Luxury"
    },
    {
      "section": "hero",
      "field": "description",
      "value": "Discover refined furniture crafted for sophisticated spaces."
    }
  ]
}
```

The backend validates the response and changes only those fields.

---

# 12. AI Must Never Directly Modify Arbitrary Database Fields

AI output must pass through:

```text
AI
 ↓
Structured Output
 ↓
Schema Validation
 ↓
Authorization
 ↓
Database Update
```

Never allow AI to produce arbitrary SQL or unrestricted database mutations.

AI should return a controlled update structure such as:

```ts
type ContentUpdate = {
  pageId: string;
  sectionKey: string;
  fieldKey: string;
  value: unknown;
};
```

The backend then determines whether the field exists and whether the tenant is authorized to modify it.

---

# 13. Template → Schema Relationship

Templates define the supported page structures.

Example:

```text
templates/
├── ecommerce-01/
│   ├── pages/
│   │   ├── home.schema.ts
│   │   ├── product-list.schema.ts
│   │   └── product-content.schema.ts
│   └── components/
│
├── ecommerce-02/
│   ├── pages/
│   │   ├── home.schema.ts
│   │   └── product-list.schema.ts
│
└── business-01/
    ├── pages/
    │   ├── home.schema.ts
    │   ├── about.schema.ts
    │   └── services.schema.ts
```

A template therefore provides:

```text
Template
   ↓
Supported Pages
   ↓
Page Schemas
   ↓
Sections
   ↓
Fields
```

The database stores the runtime copy/version of those schemas and the tenant-specific values.

---

# 14. Example Template Schema

Example:

```ts
export const homeSchema = {
  page: "home",

  sections: {
    hero: {
      title: "string",
      description: "string",
      buttonText: "string",
      image: "media"
    },

    features: {
      title: "string",
      items: "array"
    },

    testimonials: {
      title: "string",
      items: "array"
    }
  }
};
```

The frontend uses the schema contract but should render actual values from the database.

Example:

```tsx
<h1>{content.hero.title}</h1>

<p>{content.hero.description}</p>

<Button>
  {content.hero.buttonText}
</Button>
```

The template controls presentation.

The database controls content.

AI controls content generation/modification.

---

# 15. Dynamic Admin CMS

The same schema can drive the admin interface.

Instead of manually building an editor for every page:

```text
HomeEditor
AboutEditor
ServicesEditor
ContactEditor
...
```

create a generic schema-driven editor.

Flow:

```text
Page Schema
    ↓
Form Generator
    ↓
Admin UI
    ↓
Validation
    ↓
page_content
```

Example:

```text
PAGE EDITOR
────────────────────────────

Page: Home

Hero
 ├── Title        [.........................]
 ├── Description  [.........................]
 ├── Button Text  [.........................]
 └── Image        [Upload]

Features
 ├── Title        [.........................]
 └── Items        [Manage]

              [Save Changes]
```

If a new page type is added later, the editor can be generated from its schema rather than requiring a completely new CMS implementation.

---

# 16. Business Data vs Page Content

Do not put all website data into the dynamic key/value content system.

There should be a clear separation.

## Dynamic Content

Use:

```text
pages
page_schemas
page_sections
page_content
```

for:

```text
hero headings
descriptions
CTA text
about sections
feature blocks
testimonials
FAQs
page-specific marketing content
layout configuration
```

## Structured Business Data

Use relational tables for:

```text
products
categories
inventory
customers
orders
order_items
```

For example:

```text
PRODUCTS
 ├── id
 ├── tenantId
 ├── name
 ├── price
 ├── sku
 └── ...

PAGE CONTENT
 ├── home hero
 ├── about
 ├── marketing sections
 └── FAQs
```

A product list page should retrieve actual products from `products`, not duplicate every product into `page_content`.

---

# 17. Dynamic Page Example

Suppose a tenant has:

```text
Website
templateId = ecommerce-01
```

Pages:

```text
home
products
product-content
about
contact
```

The Home page can have:

```text
hero.title
hero.description
hero.buttonText

features.title
features.items

testimonials.title
testimonials.items
```

The Product List page can have:

```text
header.title
header.description

filters.enabled
filters.categories

productGrid.columns
productGrid.itemsPerPage
```

The Product Content page can have:

```text
productHero.title
productHero.description
productHero.image

specifications.fields

faq.items
```

The system can support all three without creating three new physical SQL tables.

---

# 18. Tenant Isolation

Every tenant-owned record MUST contain or be securely associated with `tenantId`.

At minimum:

```text
User
Website
Page
PageContent
Product
Category
Inventory
Customer
Order
Media
ImportJob
Deployment
Domain
```

Every query must enforce tenant ownership.

Example:

```sql
SELECT *
FROM page_content
WHERE tenant_id = $tenantId
  AND page_id = $pageId;
```

Never trust a tenant ID supplied directly by the client.

Resolve tenant identity from authenticated authorization context.

---

# 19. Recommended Database Entities

Core entities:

```text
User
Tenant
Website
Template

Page
PageSchema
PageSection
PageContent

Product
Category
Inventory
Order
OrderItem
Customer
Media
ImportJob

Deployment
Domain
```

---

# 20. Tenant

```text
id
name
slug
status
planId
createdAt
updatedAt
```

---

# 21. User

```text
id
tenantId
email
passwordHash
role
status
createdAt
updatedAt
```

Roles:

```text
PLATFORM_ADMIN
TENANT_OWNER
TENANT_ADMIN
TENANT_EDITOR
```

---

# 22. Website

```text
id
tenantId
templateId
name
slug
configuration
status
createdAt
updatedAt
```

`configuration` can contain website-level configuration such as:

```json
{
  "companyName": "XYZ",
  "logo": "...",
  "primaryColor": "...",
  "secondaryColor": "...",
  "font": "...",
  "businessType": "Luxury Furniture"
}
```

Do not use `configuration` as a replacement for the normalized page-content system.

---

# 23. Template

```text
id
templateId
name
category
version
status
metadata
createdAt
updatedAt
```

The template record identifies the template and its version.

---

# 24. Page

```text
id
tenantId
websiteId
slug
name
templateId
schemaId
status
sortOrder
createdAt
updatedAt
```

---

# 25. PageSchema

```text
id
templateId
pageType
version
schema
status
createdAt
updatedAt
```

The `schema` field should normally be JSONB.

---

# 26. PageSection

```text
id
pageId
sectionKey
sectionType
sortOrder
schemaVersion
createdAt
updatedAt
```

---

# 27. PageContent

```text
id
tenantId
websiteId
pageId
sectionId
sectionKey
fieldKey
fieldType
value
metadata
version
createdAt
updatedAt
```

Recommended constraints:

```text
UNIQUE(
  tenantId,
  pageId,
  sectionKey,
  fieldKey
)
```

If multiple records are intentionally allowed for repeatable fields, model those as structured arrays or introduce an explicit `itemKey`/`contentItemId` rather than relying on ambiguous duplicates.

---

# 28. Product

```text
id
tenantId
categoryId
name
slug
sku
description
price
discountPrice
status
createdAt
updatedAt
```

---

# 29. Media

```text
id
tenantId
productId
url
altText
sortOrder
createdAt
```

Store media in object storage whenever possible.

Do not store large image files as Base64 inside PostgreSQL.

Database should normally store:

```text
storageKey
url
mimeType
size
metadata
```

rather than raw image data.

---

# 30. Category

```text
id
tenantId
name
slug
description
createdAt
updatedAt
```

---

# 31. Inventory

```text
id
tenantId
productId
quantity
reservedQuantity
lowStockThreshold
updatedAt
```

---

# 32. Order

```text
id
tenantId
customerId
status
subtotal
discount
tax
shipping
total
currency
createdAt
updatedAt
```

---

# 33. OrderItem

```text
id
orderId
productId
productName
quantity
unitPrice
total
```

Store product name and price snapshots for historical correctness.

---

# 34. Customer

```text
id
tenantId
name
email
phone
createdAt
updatedAt
```

---

# 35. Deployment

```text
id
tenantId
websiteId
provider
repositoryUrl
deploymentUrl
status
providerDeploymentId
errorMessage
createdAt
updatedAt
```

---

# 36. Domain

```text
id
tenantId
websiteId
domain
status
providerDomainId
verifiedAt
createdAt
updatedAt
```

---

# 37. ImportJob

```text
id
tenantId
fileUrl
status
totalRows
successfulRows
failedRows
errors
createdAt
completedAt
```

---

# 38. Schema Versioning

Dynamic page schemas must be versioned.

Example:

```text
home schema v1
home schema v2
home schema v3
```

A template update should not silently break existing customer websites.

Recommended flow:

```text
Template Version
      ↓
Schema Version
      ↓
Migration / Compatibility Check
      ↓
Tenant Website
```

For example:

```text
ecommerce-01@1.0
ecommerce-01@1.1
ecommerce-01@2.0
```

Existing websites should remain pinned to a known compatible template/schema version until an upgrade is explicitly applied or safely migrated.

---

# 39. Content Versioning

Because AI and administrators can modify content, important content changes should be auditable.

Possible future table:

```text
page_content_versions
```

```text
id
pageContentId
tenantId
previousValue
newValue
changedBy
changeSource
createdAt
```

`changeSource` can be:

```text
ADMIN
AI
SYSTEM
IMPORT
```

This enables:
- rollback
- audit history
- AI change tracking
- content comparison

This can be added after the MVP if needed.

---

# 40. Transactions

Use database transactions for operations where multiple records must remain consistent.

Required examples:

```text
tenant creation
website creation
template/page initialization
bulk product import
order creation
inventory reservation
inventory adjustment
deployment state transitions
page schema migration
multi-field content update
```

For an AI update involving multiple fields, use a transaction when the fields must change atomically.

---

# 41. Validation

Every dynamic field must be validated against its schema.

Example:

```text
Schema:
hero.title -> string
hero.buttonText -> string
hero.image -> media
```

An invalid AI result such as:

```json
{
  "hero": {
    "title": 12345
  }
}
```

must be rejected.

Recommended validation layer:

```text
Request
 ↓
Authentication
 ↓
Tenant Authorization
 ↓
Schema Lookup
 ↓
Schema Validation
 ↓
Business Rules
 ↓
Database Transaction
```

Use a runtime validation library such as Zod where appropriate.

---

# 42. Database Indexes

Important indexes include:

```text
User.email
User.tenantId

Website.tenantId
Website.templateId

Page.tenantId
Page.websiteId
Page(websiteId, slug)

PageSchema.templateId

PageSection.pageId
PageSection(pageId, sectionKey)

PageContent.tenantId
PageContent.pageId
PageContent(pageId, sectionKey, fieldKey)

Product.tenantId
Product.sku
Product(tenantId, slug)
Product.categoryId

Category.tenantId

Inventory.tenantId
Inventory.productId

Order.tenantId
Order.customerId

Customer.tenantId
Customer.email

Deployment.tenantId
Deployment.websiteId

Domain.domain
Domain.tenantId
```

The exact indexes should be adjusted after observing production query patterns.

---

# 43. Recommended Unique Constraints

Examples:

```text
Tenant.slug

User(tenantId, email)

Website(tenantId, slug)

Page(websiteId, slug)

PageSection(pageId, sectionKey)

PageContent(tenantId, pageId, sectionKey, fieldKey)

Product(tenantId, sku)

Product(tenantId, slug)

Category(tenantId, slug)

Domain.domain
```

Be careful with global uniqueness versus tenant-scoped uniqueness.

For example, two different tenants should be able to have:

```text
tenantA / products
tenantB / products
```

without conflict.

---

# 44. Dynamic Schema vs JSONB

JSONB is useful for:

```text
page schema definitions
website configuration
flexible metadata
structured field values
AI-generated structured content
```

But JSONB should not replace every relational table.

Use relational tables when data requires:

```text
joins
foreign keys
transactions
constraints
frequent filtering
reporting
inventory calculations
order processing
```

Therefore:

```text
Dynamic marketing/page content → schema + JSONB/value records
Products → relational
Orders → relational
Inventory → relational
Customers → relational
```

---

# 45. Final Data Architecture

The intended architecture is:

```text
                         PLATFORM
                            │
                         TENANT
                            │
                         WEBSITE
                            │
                 ┌──────────┴──────────┐
                 │                     │
             TEMPLATE              BUSINESS DATA
                 │                     │
             templateId             Products
                 │                   Categories
              PAGES                 Inventory
                 │                   Customers
            PAGE SCHEMA               Orders
                 │
           PAGE SECTIONS
                 │
            PAGE CONTENT
                 │
       ┌─────────┴──────────┐
       │                    │
   Admin CMS                AI
       │                    │
       └──────────┬─────────┘
                  │
          FIELD-LEVEL UPDATES
                  │
               DATABASE
```

The core formula is:

```text
Template
+
Page Schema
+
Tenant Configuration
+
Dynamic Page Content
+
Business Data
=
Customer Website
```

---

# 46. Example End-to-End Flow

Customer selects:

```text
templateId = ecommerce-01
```

They provide:

```text
companyName = XYZ
businessType = Luxury Furniture
businessGoal = Sell premium furniture online
products = sofas, chairs, tables
```

The platform creates:

```text
Tenant
 ↓
Website
 ↓
Pages
 ↓
Page Schemas
 ↓
Page Sections
 ↓
Initial Page Content
```

AI generates initial content:

```text
home.hero.title
home.hero.description
home.features.title
home.about.description
```

The values are stored in `page_content`.

Later the customer asks:

```text
"Make the homepage hero more luxurious."
```

AI identifies:

```text
page = home
section = hero
fields = title + description
```

Only those records are updated.

The template itself is untouched.

The frontend immediately renders the new values.

This is the intended architecture for dynamic website content.

---

# 47. Concrete Prisma Schema (Build Reference)

The sections above define the conceptual model. This section is the literal `packages/database/schema.prisma` that implements it, so implementation can start directly from this file. Field names use Prisma/TypeScript camelCase; Prisma maps them to snake_case columns via `@map`/`@@map`.

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ---------- Enums ----------

enum UserRole {
  PLATFORM_ADMIN
  TENANT_OWNER
  TENANT_ADMIN
  TENANT_EDITOR
}

enum TenantStatus {
  ACTIVE
  SUSPENDED
  CANCELLED
}

enum WebsiteStatus {
  DRAFT
  PUBLISHED
  ARCHIVED
}

enum PageStatus {
  DRAFT
  PUBLISHED
}

enum ProductStatus {
  DRAFT
  ACTIVE
  ARCHIVED
}

enum OrderStatus {
  PENDING
  CONFIRMED
  PROCESSING
  SHIPPED
  DELIVERED
  CANCELLED
}

enum DeploymentStatus {
  PENDING
  VALIDATING
  PREPARING
  BUILDING
  DEPLOYING
  LIVE
  FAILED
  CANCELLED
}

enum DomainStatus {
  PENDING
  VERIFYING
  ACTIVE
  FAILED
}

enum ImportStatus {
  PENDING
  PROCESSING
  COMPLETED
  FAILED
}

enum ChangeSource {
  ADMIN
  AI
  SYSTEM
  IMPORT
}

// ---------- Platform / Business Data ----------

model Tenant {
  id        String       @id @default(cuid())
  name      String
  slug      String       @unique
  status    TenantStatus @default(ACTIVE)
  planId    String?
  createdAt DateTime     @default(now())
  updatedAt DateTime     @updatedAt

  users       User[]
  websites    Website[]
  products    Product[]
  categories  Category[]
  inventory   Inventory[]
  customers   Customer[]
  orders      Order[]
  media       Media[]
  importJobs  ImportJob[]
  deployments Deployment[]
  domains     Domain[]
  pageContent PageContent[]

  @@map("tenants")
}

model User {
  id           String     @id @default(cuid())
  tenantId     String
  email        String
  passwordHash String
  role         UserRole
  status       String     @default("ACTIVE")
  createdAt    DateTime   @default(now())
  updatedAt    DateTime   @updatedAt

  tenant Tenant @relation(fields: [tenantId], references: [id], onDelete: Cascade)

  @@unique([tenantId, email])
  @@index([email])
  @@map("users")
}

model Template {
  id         String   @id @default(cuid())
  templateId String   @unique // e.g. "ecommerce-01"
  name       String
  category   String
  version    String
  status     String   @default("ACTIVE")
  metadata   Json?
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt

  pageSchemas PageSchema[]

  @@map("templates")
}

model Website {
  id            String        @id @default(cuid())
  tenantId      String
  templateId    String
  name          String
  slug          String
  configuration Json
  status        WebsiteStatus @default(DRAFT)
  createdAt     DateTime      @default(now())
  updatedAt     DateTime      @updatedAt

  tenant      Tenant       @relation(fields: [tenantId], references: [id], onDelete: Cascade)
  pages       Page[]
  deployments Deployment[]
  domains     Domain[]

  @@unique([tenantId, slug])
  @@index([templateId])
  @@map("websites")
}

// ---------- Dynamic Page Content System ----------

model Page {
  id         String     @id @default(cuid())
  tenantId   String
  websiteId  String
  slug       String
  name       String
  templateId String
  schemaId   String
  status     PageStatus @default(DRAFT)
  sortOrder  Int        @default(0)
  createdAt  DateTime   @default(now())
  updatedAt  DateTime   @updatedAt

  website  Website      @relation(fields: [websiteId], references: [id], onDelete: Cascade)
  schema   PageSchema   @relation(fields: [schemaId], references: [id])
  sections PageSection[]
  content  PageContent[]

  @@unique([websiteId, slug])
  @@index([tenantId])
  @@map("pages")
}

model PageSchema {
  id         String   @id @default(cuid())
  templateId String
  pageType   String // e.g. "home", "product-list"
  version    String
  schema     Json // field/section definitions, see section 6
  status     String   @default("ACTIVE")
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt

  template Template @relation(fields: [templateId], references: [templateId])
  pages    Page[]

  @@index([templateId])
  @@map("page_schemas")
}

model PageSection {
  id            String   @id @default(cuid())
  pageId        String
  sectionKey    String
  sectionType   String
  sortOrder     Int      @default(0)
  schemaVersion String
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  page    Page          @relation(fields: [pageId], references: [id], onDelete: Cascade)
  content PageContent[]

  @@unique([pageId, sectionKey])
  @@map("page_sections")
}

model PageContent {
  id        String   @id @default(cuid())
  tenantId  String
  websiteId String
  pageId    String
  sectionId String
  sectionKey String
  fieldKey  String
  fieldType String
  value     Json
  metadata  Json?
  version   Int      @default(1)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  tenant  Tenant      @relation(fields: [tenantId], references: [id], onDelete: Cascade)
  page    Page        @relation(fields: [pageId], references: [id], onDelete: Cascade)
  section PageSection @relation(fields: [sectionId], references: [id], onDelete: Cascade)

  @@unique([tenantId, pageId, sectionKey, fieldKey])
  @@index([pageId, sectionKey, fieldKey])
  @@map("page_content")
}

// ---------- Business Data (relational) ----------

model Category {
  id          String   @id @default(cuid())
  tenantId    String
  name        String
  slug        String
  description String?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  tenant   Tenant    @relation(fields: [tenantId], references: [id], onDelete: Cascade)
  products Product[]

  @@unique([tenantId, slug])
  @@map("categories")
}

model Product {
  id            String        @id @default(cuid())
  tenantId      String
  categoryId    String?
  name          String
  slug          String
  sku           String
  description   String?
  price         Decimal       @db.Decimal(12, 2)
  discountPrice Decimal?      @db.Decimal(12, 2)
  status        ProductStatus @default(DRAFT)
  attributes    Json?
  createdAt     DateTime      @default(now())
  updatedAt     DateTime      @updatedAt

  tenant     Tenant      @relation(fields: [tenantId], references: [id], onDelete: Cascade)
  category   Category?   @relation(fields: [categoryId], references: [id])
  media      Media[]
  inventory  Inventory?
  orderItems OrderItem[]

  @@unique([tenantId, sku])
  @@unique([tenantId, slug])
  @@index([categoryId])
  @@map("products")
}

model Media {
  id         String   @id @default(cuid())
  tenantId   String
  productId  String?
  storageKey String
  url        String
  mimeType   String
  size       Int
  altText    String?
  sortOrder  Int      @default(0)
  metadata   Json?
  createdAt  DateTime @default(now())

  tenant  Tenant   @relation(fields: [tenantId], references: [id], onDelete: Cascade)
  product Product? @relation(fields: [productId], references: [id], onDelete: Cascade)

  @@index([productId])
  @@map("media")
}

model Inventory {
  id                 String   @id @default(cuid())
  tenantId           String
  productId          String   @unique
  quantity           Int      @default(0)
  reservedQuantity   Int      @default(0)
  lowStockThreshold  Int      @default(5)
  updatedAt          DateTime @updatedAt

  tenant  Tenant  @relation(fields: [tenantId], references: [id], onDelete: Cascade)
  product Product @relation(fields: [productId], references: [id], onDelete: Cascade)

  @@index([tenantId])
  @@map("inventory")
}

model Customer {
  id        String   @id @default(cuid())
  tenantId  String
  name      String
  email     String
  phone     String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  tenant Tenant  @relation(fields: [tenantId], references: [id], onDelete: Cascade)
  orders Order[]

  @@unique([tenantId, email])
  @@map("customers")
}

model Order {
  id         String      @id @default(cuid())
  tenantId   String
  customerId String
  status     OrderStatus @default(PENDING)
  subtotal   Decimal     @db.Decimal(12, 2)
  discount   Decimal     @default(0) @db.Decimal(12, 2)
  tax        Decimal     @default(0) @db.Decimal(12, 2)
  shipping   Decimal     @default(0) @db.Decimal(12, 2)
  total      Decimal     @db.Decimal(12, 2)
  currency   String      @default("USD")
  createdAt  DateTime    @default(now())
  updatedAt  DateTime    @updatedAt

  tenant   Tenant      @relation(fields: [tenantId], references: [id], onDelete: Cascade)
  customer Customer    @relation(fields: [customerId], references: [id])
  items    OrderItem[]

  @@index([tenantId])
  @@index([customerId])
  @@map("orders")
}

model OrderItem {
  id          String  @id @default(cuid())
  orderId     String
  productId   String
  productName String // snapshot, see section 33
  quantity    Int
  unitPrice   Decimal @db.Decimal(12, 2)
  total       Decimal @db.Decimal(12, 2)

  order   Order   @relation(fields: [orderId], references: [id], onDelete: Cascade)
  product Product @relation(fields: [productId], references: [id])

  @@index([orderId])
  @@map("order_items")
}

model ImportJob {
  id             String       @id @default(cuid())
  tenantId       String
  fileUrl        String
  status         ImportStatus @default(PENDING)
  totalRows      Int          @default(0)
  successfulRows Int          @default(0)
  failedRows     Int          @default(0)
  errors         Json?
  createdAt      DateTime     @default(now())
  completedAt    DateTime?

  tenant Tenant @relation(fields: [tenantId], references: [id], onDelete: Cascade)

  @@index([tenantId])
  @@map("import_jobs")
}

// ---------- Deployment ----------

model Deployment {
  id                   String           @id @default(cuid())
  tenantId             String
  websiteId            String
  provider             String
  repositoryUrl        String?
  deploymentUrl        String?
  status               DeploymentStatus @default(PENDING)
  providerDeploymentId String?
  errorMessage         String?
  createdAt            DateTime         @default(now())
  updatedAt            DateTime         @updatedAt

  tenant  Tenant  @relation(fields: [tenantId], references: [id], onDelete: Cascade)
  website Website @relation(fields: [websiteId], references: [id], onDelete: Cascade)

  @@index([tenantId])
  @@index([websiteId])
  @@map("deployments")
}

model Domain {
  id               String       @id @default(cuid())
  tenantId         String
  websiteId        String
  domain           String       @unique
  status           DomainStatus @default(PENDING)
  providerDomainId String?
  verifiedAt       DateTime?
  createdAt        DateTime     @default(now())
  updatedAt        DateTime     @updatedAt

  tenant  Tenant  @relation(fields: [tenantId], references: [id], onDelete: Cascade)
  website Website @relation(fields: [websiteId], references: [id], onDelete: Cascade)

  @@index([tenantId])
  @@map("domains")
}
```

Notes on translating this schema to code:
- `id` fields use `cuid()` rather than auto-increment integers, so IDs are safe to expose in URLs and generate without a round-trip to the DB.
- `Decimal` (not `Float`) is used for all money fields to avoid floating-point rounding errors in totals.
- Every tenant-owned model has `onDelete: Cascade` from `Tenant` so deleting a tenant (e.g. in tests, or account deletion) cannot leave orphaned rows.
- `page_content_versions` (section 39) is intentionally omitted from the MVP schema; add it as a follow-up migration once auditing is needed.
