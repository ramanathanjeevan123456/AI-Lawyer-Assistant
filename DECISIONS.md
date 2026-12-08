# VERITAX AI — Architecture & Technical Decisions Log

| ID | Date | Decision | Rationale | Status |
| :--- | :--- | :--- | :--- | :--- |
| **DEC-001** | 2026-12-08 | **Modular Monorepo** (`apps/web`, `apps/api`, `apps/ai`, `packages/shared-contracts`) | Simplifies atomic API contract changes, shared TypeScript DTOs, unified CI, and developer onboarding while keeping service boundaries strict. | Proposed (Phase 0) |
| **DEC-002** | 2026-12-08 | **Node.js API Gateway as Single AuthZ Boundary** | Prevents Python AI service from ever bypassing RBAC, tenant isolation, or audit logging; FastAPI accepts only HMAC-authenticated internal requests. | Approved (Spec) |
| **DEC-003** | 2026-12-08 | **Pluggable Vector Store (Pinecone Prod / Qdrant Local)** | Allows zero-cost local Docker development & CI testing with Qdrant while supporting managed Pinecone in production via a clean adapter interface. | Proposed (Phase 0) |
| **DEC-004** | 2026-12-08 | **Pluggable S3 Storage (AWS S3 Prod / MinIO Local)** | Ensures identical presigned URL workflows in local dev and production without storing binaries in MongoDB. | Proposed (Phase 0) |
| **DEC-005** | 2026-12-08 | **MVP Courtroom Simulator: Text-First + 3 AI Roles** | Delivers controlled state-machine simulator with AI Judge, Prosecutor, and Defense first; defers AI Witness and optional Voice mode to Phase 5 per PDF Section 10. | Approved (Spec) |
| **DEC-006** | 2026-12-08 | **Provider-Agnostic LLM Adapter with OpenAI Default** | `apps/ai` uses an abstract `LLMProvider` interface with `openai` as default in `.env.example` and a `mock` adapter for credential-free Phase 1 testing. | Approved |
