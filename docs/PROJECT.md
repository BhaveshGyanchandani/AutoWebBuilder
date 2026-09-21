# PROJECT.md

# Product Vision
Create a SaaS platform where a business owner can launch a professional website with minimal technical knowledge.

Customer flow:
1. Choose a professionally designed template.
2. Enter basic business information.
3. Generate customized website content.
4. Upload a logo.
5. Add products through an admin dashboard.
6. Manage inventory.
7. Bulk upload products through Excel/CSV.
8. Preview the website.
9. Deploy the website.
10. Receive a live website.
11. Upgrade to a custom domain when desired.

# Product Philosophy
The platform is template-first, not AI-first. The templates are the product. AI is a supporting feature.

# Target Users
- Clothing stores
- Furniture businesses
- Electronics stores
- Restaurants
- Local businesses
- Agencies
- Freelancers
- Service businesses
- Small manufacturers
- Startups

# Customer Journey

## 1. Landing Page
Explain the product, templates, pricing and examples. CTA: Create Your Website.

## 2. Template Selection
Customer chooses a template such as `ecommerce-01`. The selected value becomes `templateId`.

## 3. Business Information
Required:
- Company name
- Business type
- What they sell
- Business goal

Optional:
- Logo
- Phone
- Email
- Address
- Social links

## 4. Content Generation
AI receives the business information and returns structured content. Store generated content with website configuration.

## 5. Preview
Render selected template using `templateId + websiteConfig + generatedContent`.

## 6. Admin Account
Create a tenant admin account using a secure invitation/password setup. Never expose plaintext passwords.

## 7. Product Management
Support Create, Read, Update and Delete operations for products.

## 8. Bulk Upload
Upload -> Parse -> Validate -> Preview -> Confirm -> Import -> Results.

## 9. Deployment
Validate -> deployment job -> prepare repository -> generate website -> push -> deploy -> monitor.

# Website Naming
Initial website identity is based on the business information submitted by the customer. Changes should be handled through normal configuration/regeneration workflows rather than arbitrary technical restrictions.

# Monetization
Possible free plan:
- Platform subdomain
- Limited products
- Basic CMS
- Basic deployment

Possible paid plan:
- Custom domain
- More products
- More templates
- Advanced customization
- Analytics
- Bulk import
- Branding removal

Pricing should be validated after demand testing.

# Success Criteria
A customer can go from no website to a live website + admin dashboard + product catalog with minimal manual intervention.

# Long-Term Vision
Evolve into a complete website operating platform with component editing, themes, analytics, SEO, payments, email marketing, AI tools, custom domains, backups and integrations.
