# Development Rules

1. Read `.claude/skill.md`, `docs/PROJECT.md` and `docs/ARCHITECTURE.md` before major architectural changes. Follow `docs/BUILD_PLAN.md` for step order; don't start a later step before the current one's "Done when" criteria pass.
2. Never replace deterministic templates with AI-generated frontend code unless explicitly requested.
3. Never create a separate backend for each tenant.
4. Never bypass tenant authorization.
5. Never commit secrets.
6. Never hardcode customer-specific content inside templates; use configuration.
7. Do not modify unrelated parts of the project.
8. Reuse existing components/utilities before creating duplicates.
9. Validate all external input: API requests, AI responses, spreadsheets, images and provider callbacks.
10. Implement features as: Understand -> Plan -> Implement -> Validate -> Test.
11. Keep template-specific logic inside templates and shared business logic in shared services.
12. Do not introduce microservices prematurely.
13. Do not add dependencies without a real reason.
14. Record significant permanent architecture decisions in `docs/DECISIONS.md`.
15. Preserve the end-to-end flow: Template -> Business Information -> Content -> Preview -> Admin -> Products -> Deployment.
