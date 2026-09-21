# SECURITY.md

# Security Requirements

Security is especially important because multiple businesses share the same backend.

# Tenant Isolation
A user from tenant A must never access tenant B data.

Do not rely on browser-supplied tenant IDs for authorization. Resolve tenant identity from the authenticated session/token.

# Authentication
Passwords must never be stored in plaintext. Store secure password hashes.

# Authorization
Every protected request checks:
1. Is authenticated?
2. What role?
3. What tenant?
4. Does resource belong to tenant?

# Secrets
Never commit:
- DATABASE_URL
- JWT_SECRET
- AI_API_KEY
- GITHUB_TOKEN
- VERCEL_TOKEN
- RENDER_TOKEN

# AI Security
AI output is untrusted input. Validate schema, lengths, allowed fields and sanitize content. Never execute AI-generated code.

# File Upload Security
Validate file size, MIME type, extension and image dimensions. Never trust extension alone.

# Spreadsheet Security
Validate file type, size, row count, required columns and cell values. Consider spreadsheet formula injection.

# API Security
Use rate limiting, validation, authentication, authorization, CORS and secure headers. Do not expose stack traces in production.

# Logging
Never log passwords, tokens or API keys. Log useful identifiers and actions without sensitive values.

# Deployment Security
Generated websites contain only public configuration. Platform credentials stay in the central deployment service.
