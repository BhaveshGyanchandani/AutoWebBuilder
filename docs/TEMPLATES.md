# TEMPLATES.md

# Template System
Templates are the foundation of the product. There are 55, covering most small businesses.

# Where templates live
`templates/` (see `templates/README.md`): each template is a folder exporting a `TemplateModule` (page schemas + default content + `build()`).
Shared delivery concerns (CDN, caching, security headers, rate limiting, pagination, SEO, minification, resilience) are in
`templates/System_design_and_optimization/` and are applied automatically to every template by `buildSite()`.
The flagship template is `templates/ecommerce-01` (multi-page store with product pages).

# Categories
The list shown to customers comes from `templates/verticals.ts`; this is a summary.

- Food: cafe-01, restaurant-02, kitchen-01, bakery-01/02/03, sweets-01, icecream-01, grocery-01, organic-01, spices-01
- Fashion and beauty: fashion-01, ethnic-01, footwear-01, jewel-01, optical-01, beauty-01, salon-01, barber-01
- Home: decor-01, furniture-01, nursery-01, crafts-01, flowers-01, hardware-01, repair-01, interior-01
- Health and sport: clinic-01, pharmacy-01, yoga-01, gym-01, sports-01
- Shops: ecommerce-01/02/03, electronics-01, toys-01, pets-01, books-01, stationery-01, auto-01, instrument-01/02
- Services: education-01, consulting-01, studio-01, photography-01, events-01, realestate-01, hotel-01, travel-01
- Build your own: custom-01
- Older single-page designs: business-01, restaurant-01, portfolio-01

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
