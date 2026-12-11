# VERITAX AI — Changelog

## [0.2.0-phase1] - 2026-12-11
### Added & Verified
- Completed Phase 1 Foundation (`CP-20261211-01`):
  - Monorepo workspaces (`apps/web`, `apps/api`, `apps/ai`, `packages/shared-contracts`) with TypeScript, Vite, Express, and FastAPI.
  - Shared contracts (`ROLES`, `PERMISSIONS`, `ROLE_PERMISSIONS`, `ERROR_CODES`, DTOs).
  - API Gateway: MongoDB connection, `/api/v1/health`, OpenAPI `/api/v1/docs`, JWT auth (`/register`, `/login`, `/me`, `/logout`), bcrypt cost 12, `consentAcceptedAt`, RBAC & tenant isolation (`requireRole`, `requirePermission`, `assertTenantAccess`), `AuditLog`, and HMAC-SHA256 service signer.
  - AI Service: FastAPI `/health`, HMAC-verified `/internal/v1/ping`, provider-agnostic `LLMProvider` (`openai` default, `gemini`, `anthropic`, `mock`).
  - Frontend: React + Tailwind design system (`Alert`, `Badge`, `Button`, `Card`, `Input`, `Select`), API client, and health/auth UI.
  - CI & Quality: `.github/workflows/ci.yml`, `.prettierrc`, `ruff`, Vitest (7 API + 2 Web tests), and Pytest (5 AI tests).

## [0.1.0-phase0] - 2026-12-08
### Added
- Initialized Git repository on `main` branch (`4692b83`) with `.gitignore`.
- Created complete Phase 0 planning package in `docs/` (`PRD.md`, `ARCHITECTURE.md`, `DATABASE_SCHEMA.md`, `API_DOCUMENTATION.md`, `AI_ARCHITECTURE.md`, `COURTROOM_SIMULATOR_SPEC.md`, `SECURITY_DESIGN.md`, `UI_UX_SPEC.md`, `TESTING_PLAN.md`, `DEVELOPMENT_ROADMAP.md`).
- Created persistent development state and checkpoint tracking files in project root.
