# Website Platform — Development Skill

## 1. Project Identity
This project is a template-driven SaaS platform that lets users create and deploy professional websites with minimal technical knowledge.

The platform is NOT an AI website generator. Website generation is deterministic and template-based. AI is only used for generating or adapting textual content.

The platform should eventually support e-commerce, business, restaurant, portfolio, agency, SaaS and other predefined website categories.

## 2. Core Concept
The most important architectural concept is `templateId`.

Every generated website belongs to exactly one template.

Example:
- `ecommerce-01`
- `ecommerce-02`
- `business-01`
- `restaurant-01`
- `portfolio-01`

The template determines visual structure and behavior. Client information determines content. Product data determines dynamic store data.

Website = Template + Website Configuration + Generated Content + Tenant Data.

Do NOT generate an entire application dynamically with AI.

## 3. Core Architecture
The system consists of four primary systems:

### Website Builder
- Template selection
- Business information
- Logo upload
- Website configuration
- AI-generated content
- Preview

### CMS / Admin
- Products
- Categories
- Inventory
- Orders
- Customers
- Images
- Bulk product upload
- Website settings

### Multi-Tenant Backend
- Authentication
- Tenants
- Users
- Products
- Inventory
- Orders
- Website configuration
- Authorization

### Deployment Engine
- Repository creation
- Website generation
- Build configuration
- Deployment
- Deployment status
- Domain configuration

## 4. Non-Negotiable Principles
Do not duplicate backend code per customer. Use multi-tenancy.

Every tenant has a unique `tenantId`. Tenant-owned records must be associated with that tenant.

Never return another tenant's data.

## 5. Template Architecture
Templates are predefined applications.

Recommended structure:
```text
templates/
├── ecommerce-01/
├── ecommerce-02/
├── ecommerce-03/
├── business-01/
├── restaurant-01/
└── portfolio-01/
```

Templates consume a common configuration object and must not contain customer-specific hardcoded data.

## 6. AI Responsibilities
AI handles content only.

Example input:
```json
{
  "companyName": "ABC Furniture",
  "businessType": "Furniture manufacturer",
  "businessGoal": "Increase online sales",
  "whatTheySell": "Premium wooden furniture"
}
```

AI returns structured JSON such as:
```json
{
  "heroTitle": "Furniture Crafted for Modern Living",
  "heroDescription": "...",
  "about": "...",
  "cta": "Explore Collection",
  "features": []
}
```

AI must NOT:
- Generate arbitrary application code
- Generate database schemas
- Modify backend logic
- Modify authentication
- Modify deployment infrastructure
- Decide permissions
- Execute arbitrary code

## 7. Database
Preferred production database: PostgreSQL.

Core entities are relational:
Tenant, User, Website, Template, Product, Category, Inventory, Order, OrderItem, Customer, Media, ImportJob, Deployment and Domain.

Do not normally store product images as Base64 in the database. Use object storage and store image URLs.

## 8. Authentication
Two main user levels:
- Platform users
- Tenant users

Tenant users can only manage their own website and business data.

## 9. Product Management
Products should support:
- Name
- SKU
- Description
- Price
- Discount
- Stock
- Category
- Images
- Status
- Attributes
- Created/updated dates

Support both GUI entry and Excel/CSV bulk upload.

Bulk flow:
Upload -> Parse -> Validate -> Preview -> Confirm -> Import -> Report.

## 10. Deployment
Deployment is asynchronous.

Flow:
Validate -> Create deployment job -> Prepare repository -> Inject configuration -> Push repository -> Create deployment -> Monitor -> Live.

Possible statuses:
PENDING, VALIDATING, PREPARING, BUILDING, DEPLOYING, LIVE, FAILED, CANCELLED.

Never report success before the deployment provider confirms it.

## 11. Repository Strategy
Each deployed customer website may have its own repository.

The central backend remains shared.

## 12. Domain Strategy
Basic users can receive a platform-controlled subdomain. Paid users can connect custom domains.

## 13. MVP Scope
First MVP:
1. Authentication
2. Template selection
3. Business information form
4. AI content generation
5. Website preview
6. Tenant creation
7. Product CRUD
8. Inventory
9. Admin dashboard
10. Image upload
11. Deployment
12. Basic subdomain
13. Deployment status

Avoid advanced page builders, payments and complex domain management until the core system works.

## 14. Coding Rules
Use TypeScript wherever practical. Prefer strong typing, small modules, reusable services, validation, error handling, environment variables, centralized configuration and clear API contracts.

Avoid `any`, hardcoded secrets, hardcoded customer data, duplicate business logic, direct DB access from UI components, huge components and unvalidated AI/spreadsheet input.

## 15. Development Order
Foundation -> Database -> Authentication -> Tenant system -> Template system -> Website builder -> AI content -> Admin/CMS -> Products -> Bulk upload -> Deployment -> Domains -> Payments.

## 16. Definition of Done
A feature is complete only when it works, is typed, validates input, handles errors, respects tenant isolation, protects secrets, follows API boundaries and does not unnecessarily break existing behavior.
