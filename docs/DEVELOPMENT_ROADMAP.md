# VERITAX AI — Development Roadmap & Sprint Plan

**Version:** 1.0  
**Approach:** Phased MVP-First Delivery (Phases 0–6)

---

## 1. Team Allocation & Ownership (Baseline 4-Developer Model)

| Role | Ownership | Primary Deliverables |
| :--- | :--- | :--- |
| **Team Lead / Architect** | Architecture, API contracts, sprint plan, code review, release gates, risk & blocker management | Planning package, dependency map, OpenAPI governance, legal/security review coordination |
| **Frontend Dev 1** | Citizen Portal, Lawyer Portal, Shared Legal Workspace | Auth UI, Citizen dashboard, AI Legal Assistant UI, FIR/Complaint draft UI, Doc upload/analyzer, Legal Research UI, Lawyer dashboard, Client/Case UI, Doc Generator UI |
| **Frontend Dev 2** | Police Portal, Admin Portal, AI Courtroom Simulator UI, Design System | Shared component library, Police dashboard & evidence UI, Admin dashboard/verification/audit UI, Complete Courtroom Simulator UI (setup, room, transcript, turn controls, review, export) |
| **Backend Dev 1** | Node.js/Express Gateway, Identity, MongoDB, Core Business APIs, Security | OpenAPI setup, JWT/MFA/RBAC/Tenant isolation, MongoDB schemas/indexes, Profile/Verification APIs, Case/Client/Complaint/FIR/Doc/Evidence APIs, S3 signed URLs, Audit logs, Rate limiting |
| **Backend Dev 2** | Python/FastAPI AI Service, RAG, OCR, Courtroom Backend | Internal service contracts, LLM/Embedding/VectorDB adapters, Legal source ingestion, OCR pipeline, AI Legal Assistant, Research, Doc Analysis, Courtroom state machine & report gen, Eval harness |

*Note: Dedicated Legal Domain Reviewer, Security Reviewer, and QA Engineer sign-offs are required before Phase 6 production release.*

---

## 2. Phase-by-Phase Roadmap & Exit Criteria

| Phase | Name | Key Deliverables | Exit Criteria |
| :--- | :--- | :--- | :--- |
| **Phase 0** | **Discovery & Approval** | 10 planning & spec documents, repo structure, MVP scope, wireframes, API contracts, risk register. | Founders & Team Lead approve planning package and MVP scope. |
| **Phase 1** | **Foundation** | Monorepo setup, `.env.example`, Docker Compose, CI pipeline, shared design system, Node & FastAPI health checks, MongoDB/Redis/S3 connections, auth skeleton. | Clean setup works; frontend ↔ Node ↔ FastAPI ↔ DBs communicate; lint/test/build pipeline passes. |
| **Phase 2** | **Core Platform** | Registration/login, JWT + refresh, RBAC, tenant isolation, Citizen/Lawyer/Police/Admin portal shells, profiles, verification workflow, Case/Client CRUD, Document metadata & secure S3 upload, Audit logging. | Role & tenant isolation tests pass (0 IDOR); core records created/viewed/updated end-to-end. |
| **Phase 3** | **AI Foundation** | Configurable LLM gateway, RAG pipeline, legal source ingestion (India Code / SC / HC metadata), vector retrieval, OCR orchestration, citation traceability, AI evaluation harness, prompt-injection defense. | Curated eval test set demonstrates relevant retrieval, accurate citations, and safe abstention when sources are insufficient. |
| **Phase 4** | **Core Legal Workflows** | AI Legal Assistant (EN/TA/HI), FIR & Complaint Draft Assistant (PDF/DOCX export), Legal Document Intelligence (OCR/summary/clauses), Legal Research Engine, Legal Document Generator, Case workflows. | Each workflow passes E2E acceptance tests, authorization checks, and human review. |
| **Phase 5** | **Courtroom & Advanced Modules** | **AI Courtroom Simulator** (state machine, AI Judge/Prosecutor/Defense/Witness, transcript, report), Evidence Management (SHA-256 + custody log), Lawyer/Defense Assistant, Bail Assistant, Contradiction & Media Screening (labeled experimental), Multilingual expansion. | Simulation state, role boundaries, transcript & report pass tests; experimental features clearly labeled. |
| **Phase 6** | **Hardening & Launch** | Security pentest/review, DPDP privacy review, performance/load testing, backup & restore drill, monitoring/alerting, production CI/CD deployment, runbooks. | 0 unresolved critical security issues; restore test passed; founder launch approval. |

---

## 3. MVP Release Scope (First Usable Release)

The MVP prioritizes:
1. **Citizen:** Auth, AI Legal Assistant with citations (EN/TA/HI), Complaint/FIR Draft Assistant, basic document explanation & personal document list.
2. **Lawyer:** Lawyer profile & verification, Client/Case management, Legal Research prototype (approved sources), Document analysis & draft generation.
3. **Admin:** User/role administration, Lawyer/Police verification queue, Audit log viewer, basic usage monitoring.
4. **Courtroom (MVP):** Controlled text-based simulator with AI Judge, AI Prosecutor, AI Defense Lawyer, session transcript, turn state machine, and practice report. *(AI Witness & Voice mode follow in Phase 5).*
5. **Platform:** Private S3 upload, tenant isolation, immutable audit trail, error monitoring, backup, and AI evaluation harness.

---

## 4. Technical Risks & Mitigations

| Risk | Severity | Mitigation |
| :--- | :--- | :--- |
| **AI Hallucination / Fabricated Citations** | Critical | Strict RAG grounding; post-generation citation ID verification against retrieved chunks; mandatory abstention prompt when retrieval score < threshold; human review disclaimers. |
| **Tenant / IDOR Data Leakage** | Critical | Enforce `tenantId` & `ownerId` scoping in Node.js middleware and Mongoose query plugins; automated IDOR test suite in CI. |
| **Prompt Injection via Uploaded Docs** | High | Isolate extracted document text as untrusted data; wrap in delimiters; strip/neutralize instruction-like payloads; run automated injection tests in AI eval suite. |
| **Outdated / Repealed Legal Provisions** | High | Track `effective_date`, `repealed_date`, and `amendment_status` on all `legal_sources`; filter or warn users on superseded laws (e.g., IPC/CrPC/IEA vs BNS/BNSS/BSA transitions). |
| **Quota / Session Interruption During Build** | Medium | Mandatory checkpointing after every milestone using `PROJECT_STATUS.md`, `CURRENT_CHECKPOINT.md`, `TASK_TRACKER.md`, and `NEXT_SESSION_PROMPT.md`. |
