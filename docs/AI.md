# AI.md

# AI Content Generation

AI is intentionally limited. It generates content; it does not generate complete applications.

# Input
```json
{
  "companyName": "ABC Furniture",
  "businessType": "Furniture manufacturer",
  "whatTheySell": "Premium wooden furniture",
  "businessGoal": "Increase online sales"
}
```

# Output
Example:
```json
{
  "hero": {
    "title": "",
    "description": "",
    "cta": ""
  },
  "about": "",
  "features": [],
  "services": [],
  "faq": [],
  "footerDescription": ""
}
```

# Template-Aware Generation
AI may receive template category, required sections, capabilities, tone and business information. It generates only content required by the selected template.

# Validation
AI -> JSON parse -> schema validation -> sanitization -> persistence.

If validation fails, retry or use predefined fallback content.

# AI Failure
The website must remain usable if AI is unavailable. Use template default content.

# Cost Control
Store generated content and regenerate only when explicitly requested or when relevant business information changes.

# Future AI
- Rewrite sections
- Tone changes
- SEO metadata
- Product descriptions
- Blog generation
- Translation
- Image generation
- Design suggestions

These are outside MVP.
