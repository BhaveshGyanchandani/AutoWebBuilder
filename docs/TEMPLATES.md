# TEMPLATES.md

# Template System
Templates are the foundation of the product. Start with approximately 5–10 polished templates.

# Where templates live
`templates/` (see `templates/README.md`): each template is a folder exporting a `TemplateModule` (page schemas + default content + `build()`).
Shared delivery concerns (CDN, caching, security headers, rate limiting, pagination, SEO, minification, resilience) are in
`templates/System_design_and_optimization/` and are applied automatically to every template by `buildSite()`.
The flagship template is `templates/ecommerce-01` (multi-page store with product pages).

# Initial Categories
E-commerce:
- ecommerce-01
- ecommerce-02
- ecommerce-03
- ecommerce-04
- ecommerce-05

Business:
- business-01
- business-02

Other:
- restaurant-01
- portfolio-01

# Template Contract
Every template should accept a common configuration:
```ts
interface TemplateProps {
  config: WebsiteConfig;
}
```

The configuration should include:
- companyName
- businessType
- logo
- content
- theme
- templateId

E-commerce templates additionally consume products, categories and inventory.

# Template Independence
Templates must not depend on one another. Shared primitives belong in shared packages/components.

# Design Process
Figma first. Define desktop, tablet, mobile, typography, spacing, components, states, animations, empty states, loading states and errors.

# Template Metadata
```json
{
  "id": "ecommerce-01",
  "name": "Luxury Commerce",
  "category": "ecommerce",
  "version": "1.0.0",
  "features": ["products", "categories", "cart", "search"]
}
```

# Lifecycle
Figma -> frontend -> responsive testing -> accessibility -> performance -> registration -> customer availability.

# Versioning
Template IDs are stable. Future deployments should support template versions so existing sites do not unexpectedly change.

# MVP Customization
- Company name
- Logo
- Content
- Products
- Basic theme

Later:
- Colors
- Fonts
- Sections
- Layouts
- Components
- Animations
- Visual editor

Do not build a full drag-and-drop editor in the first version.
