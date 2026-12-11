# VERITAX AI — Task Tracker

## Phase 0: Discovery & Approval
- [x] Initialize Git repository and `.gitignore` (`4692b83`)
- [x] All 10 specification documents in `docs/`
- [x] Initialize persistent tracking & checkpoint files (`CP-20261208-01`)
- [x] Obtain user/founder approval to proceed to Phase 1

## Phase 1: Foundation (Complete — `CP-20261211-01`)
- [x] Create monorepo workspace (`package.json`, `tsconfig.base.json`, `apps/web`, `apps/api`, `apps/ai`, `packages/shared-contracts`)
- [x] Create `.env.example` and `infra/docker/docker-compose.yml` + Dockerfiles (MongoDB, Redis, MinIO, Qdrant, API, AI)
- [x] Setup `packages/shared-contracts` (roles, permissions, error codes, DTOs)
- [x] Setup `apps/api` (Express + TS + Zod + MongoDB + Health check + OpenAPI + JWT Auth + RBAC + Tenant isolation + AuditLog + HMAC signer)
- [x] Setup `apps/ai` (FastAPI + Pydantic + HMAC internal auth + Health check + Provider-agnostic LLM adapter with OpenAI default + Gemini/Anthropic/Mock)
- [x] Setup `apps/web` (React + Vite + TS + Tailwind + Design system tokens & reusable components `Alert`, `Badge`, `Button`, `Card`, `Input`, `Select` + API client)
- [x] Setup GitHub Actions CI pipeline (`.github/workflows/ci.yml`), `.prettierrc`, `ruff`, and automated Vitest + Pytest suites

## Phase 2: Core Platform (Next)
- [ ] Refresh token rotation & Redis session revocation
- [ ] Role-specific portal shells (Citizen, Lawyer, Police, Admin)
- [ ] Profile & lawyer/police verification workflow
- [ ] Tenant-scoped Case & Client CRUD APIs and UI
- [ ] Document metadata & presigned S3/MinIO upload flow
- [ ] Admin audit log viewer & user management
