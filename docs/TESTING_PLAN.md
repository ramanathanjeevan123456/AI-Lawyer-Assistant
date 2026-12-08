# VERITAX AI — Testing & Quality Assurance Plan

**Quality Standard:** No feature meets Definition of Done until automated tests pass, security/tenant boundaries are verified, and manual acceptance evidence is recorded.

---

## 1. Test Pyramid & Tooling

- **Frontend (`apps/web`):** Vitest + React Testing Library (components, hooks, role-aware routing) + Playwright (E2E critical user journeys).
- **Backend Gateway (`apps/api`):** Jest / Vitest + Supertest + MongoDB Memory Server / Docker test DB (unit, API contract, RBAC, IDOR, validation, rate limiting).
- **AI Service (`apps/ai`):** Pytest + httpx (unit, state machine transitions, RAG pipeline mocks, prompt-injection & citation verification).
- **CI Pipeline:** GitHub Actions running lint, typecheck, unit/integration tests, and Docker build on every PR.

---

## 2. Six Mandatory Test Areas

| Area | Minimum Required Checks |
| :--- | :--- |
| **1. Functional** | Registration/login, token refresh, role permissions, Client/Case CRUD, presigned S3 upload/download, async OCR job polling, AI Legal Assistant chat & export, FIR draft versioning & PDF/DOCX export, Courtroom turn flow & report export. |
| **2. Security** | Unauthenticated access (`401`), cross-role access (`403`), **cross-tenant IDOR (`403`/`404`)**, NoSQL/command injection, oversized/disallowed MIME upload rejection, Redis rate-limit enforcement (`429`), secret-leakage scan in logs/responses, audit log completeness. |
| **3. AI Quality** | Curated Indian law evaluation dataset: Retrieval Recall@5, Citation Correctness (0% fabricated `sourceId`), Unsupported-Claim Rate, Safe Abstention on unindexed queries, EN/TA/HI language quality, Prompt Injection Resistance (embedded instructions in uploaded PDFs ignored). |
| **4. Courtroom Simulator** | State machine turn-order enforcement (`409` on invalid speaker/phase), role boundary consistency (AI Judge never acts as Prosecutor), scenario confirmation gate, source reference linking, transcript persistence, `[SIMULATED]` labeling on all turns, report accuracy. |
| **5. Performance** | Concurrent API requests, large PDF (25MB) async OCR queue & retry behavior, API p95 latency (< 300ms for CRUD), vector retrieval latency, MongoDB compound index query plans. |
| **6. Operational** | MongoDB & S3 backup/restore drill, health check endpoints (`/health`, `/ready`), monitoring alerts, deployment rollback, incident response drill. |

---

## 3. Phase Release Gates

- **Phase 1 Gate:** Lint, typecheck, build, and `/health` checks pass across `web`, `api`, and `ai`.
- **Phase 2 Gate:** 100% pass on RBAC & cross-tenant IDOR test suite.
- **Phase 3 Gate:** AI Eval harness passes zero-fabrication and abstention thresholds.
- **Phase 4–5 Gate:** E2E Playwright journeys pass for Citizen, Lawyer, Admin, and Courtroom Simulator.
- **Phase 6 Gate:** Zero unresolved critical/high security findings; backup/restore drill signed off.
