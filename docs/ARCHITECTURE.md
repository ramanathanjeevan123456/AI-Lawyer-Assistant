# VERITAX AI — Technical Architecture

**Version:** 1.0  
**Architecture Style:** Modular Monorepo, API-Gateway-Centric Microservices (Node.js Core Gateway + Python AI Service)

---

## 1. System Context Diagram

```mermaid
flowchart LR
    User["Citizen / Lawyer / Police / Admin (Browser)"] -->|HTTPS / TLS| Web["Web Frontend (React + Vite + TS + Tailwind)"]
    Web -->|REST /api/v1/* + JWT| Gateway["Backend API Gateway (Node.js + Express + TS)"]
    
    Gateway -->|Mongoose / TLS| Mongo[("MongoDB (Primary DB)")]
    Gateway -->|Queues / Cache / Rate Limit| Redis[("Redis + BullMQ Workers")]
    Gateway -->|Signed Short-Lived URLs| S3[("Private S3-Compatible Storage")]
    Gateway -->|Internal HMAC/Service-Auth HTTP| AI["AI Service (Python + FastAPI)"]
    
    AI -->|Retrieve Embeddings| VectorDB[("Vector DB (Pinecone / Qdrant)")]
    AI -->|Configurable Provider| LLM["LLM Provider (Gemini / OpenAI / Anthropic)"]
    AI -->|OCR / Extraction| OCR["OCR & Document Pipeline"]
    Workers["Background Workers"] -->|Async Jobs| Redis
    Workers -->|Process Docs / Exports| AI
    Workers -->|Store Artifacts| S3
```

---

## 2. Service Boundaries & Ownership

| Layer | Technology | Primary Responsibilities |
| :--- | :--- | :--- |
| **Web Frontend** | React 18, Vite, TypeScript, Tailwind CSS | Role-based portals (Citizen, Lawyer, Police, Admin), AI Courtroom Simulator UI, shared design system, client-side validation, state management. Never holds secrets or enforces security alone. |
| **Backend API Gateway** | Node.js, Express.js, TypeScript | **Single source of truth for AuthN, AuthZ (RBAC), and Tenant Isolation.** Request validation (Zod), rate limiting, audit logging, CRUD APIs, signed S3 URL generation, job orchestration, proxying authorized context to FastAPI. |
| **AI Service** | Python 3.11+, FastAPI, Pydantic | Configurable LLM gateway, RAG pipeline, embedding generation, legal source ingestion, OCR orchestration, prompt/version management, Courtroom Simulator state machine & role agents, evaluation harness. **Never directly exposed to browsers.** |
| **Primary Database** | MongoDB | System-of-record for users, roles, profiles, cases, clients, complaints, FIR drafts, document metadata, evidence metadata/events, legal sources, conversations, simulations, audit logs. |
| **Vector Database** | Pinecone (configurable via adapter; Qdrant/Chroma for local dev) | Dense/hybrid embeddings of verified legal provisions, judgments, and authorized case chunks with strict tenant/public namespace isolation. |
| **Object Storage** | Private S3-compatible (AWS S3 / MinIO for local) | Encrypted storage for uploaded documents, evidence files, OCR outputs, and generated PDF/DOCX exports. Accessed only via short-lived signed URLs. |
| **Cache & Job Queue** | Redis + BullMQ | Distributed rate limiting, session/token revocation cache, async job queues (OCR, document analysis, bulk export, source indexing). |

---

## 3. Repository Structure (Modular Monorepo)

```text
veritax-ai/
├── apps/
│   ├── web/                    # React + Vite + TypeScript + Tailwind frontend
│   │   ├── src/
│   │   │   ├── components/     # Shared UI design system (buttons, modals, tables, alerts)
│   │   │   ├── features/       # Feature modules (auth, assistant, fir, cases, courtroom, admin)
│   │   │   ├── portals/        # Citizen, Lawyer, Police, Admin portal layouts & routes
│   │   │   ├── services/       # Typed API client & auth interceptors
│   │   │   └── types/          # Shared frontend TypeScript types
│   │   └── package.json
│   ├── api/                    # Node.js + Express + TypeScript main backend gateway
│   │   ├── src/
│   │   │   ├── config/         # Env validation, DB, Redis, S3, logger
│   │   │   ├── middleware/     # AuthN, RBAC, tenant isolation, rate-limit, audit, error handler
│   │   │   ├── models/         # Mongoose schemas & indexes
│   │   │   ├── modules/        # Domain modules (auth, users, cases, documents, evidence, etc.)
│   │   │   ├── workers/        # BullMQ background job consumers
│   │   │   └── openapi/        # OpenAPI 3.1 spec & Swagger UI setup
│   │   └── package.json
│   └── ai/                     # Python + FastAPI AI service
│       ├── app/
│       │   ├── api/v1/         # Internal FastAPI routers
│       │   ├── core/           # Config, internal service auth, structured logging
│       │   ├── providers/      # Configurable LLM, Embedding, VectorDB, Storage adapters
│       │   ├── rag/            # Ingestion, chunking, retrieval, citation verification
│       │   ├── ocr/            # PDF/DOCX/Image extraction & OCR pipeline
│       │   ├── courtroom/      # State machine, role prompts, turn orchestrator, report gen
│       │   └── eval/           # AI evaluation harness & prompt-injection test suite
│       ├── tests/
│       └── pyproject.toml
├── packages/
│   └── shared-contracts/       # Shared API DTOs, error codes, role/permission constants
├── infra/
│   ├── docker/                 # Dockerfiles & docker-compose.yml (Mongo, Redis, MinIO, Qdrant)
│   └── ci/                     # GitHub Actions workflows
├── docs/                       # Phase 0 planning & architecture documentation
├── .env.example
├── .gitignore
├── package.json                # Workspace root (npm/pnpm workspaces)
└── [Tracking files in root]    # PROJECT_STATUS.md, CURRENT_CHECKPOINT.md, etc.
```

---

## 4. Module Dependency Map

```mermaid
flowchart TD
    Auth["Auth, RBAC & Tenant Isolation"] --> Profiles["User Profiles & Verification"]
    Auth --> Audit["Audit Logging"]
    Auth --> Storage["Private S3 Storage & Upload Security"]
    
    Profiles --> Cases["Case & Client Management"]
    Storage --> Docs["Legal Document Metadata & Versions"]
    Storage --> Evidence["Evidence Management & Custody Log"]
    
    Docs --> OCR["AI: OCR & Document Intelligence"]
    Sources["Legal Source Ingestion & Governance"] --> RAG["AI: Embedding & RAG Pipeline"]
    
    RAG --> Assistant["AI Legal Assistant"]
    RAG --> Research["Legal Research Engine"]
    RAG --> FIR["FIR & Complaint Draft Assistant"]
    RAG --> DocGen["Legal Document Generator"]
    
    Cases --> Defense["Lawyer / Defense Assistant"]
    Cases --> Bail["Bail Assistant"]
    Docs --> Contradiction["Contradiction & Media Screening"]
    
    RAG --> Courtroom["AI Courtroom Simulator (Flagship)"]
    Cases --> Courtroom
    Docs --> Courtroom
    
    Multilingual["Multilingual Engine (EN/TA/HI)"] --> Assistant
    Multilingual --> FIR
    Multilingual --> OCR
```

---

## 5. Key Sequence Diagram — Authenticated AI Request

```mermaid
sequenceDiagram
    participant B as Browser
    participant G as Node.js API Gateway
    participant M as MongoDB
    participant A as Python FastAPI AI Service
    participant V as Vector DB
    participant L as LLM Provider

    B->>G: POST /api/v1/legal-assistant/messages (JWT)
    G->>G: Verify JWT, RBAC, Tenant ID, Rate Limit
    G->>M: Fetch conversation & verify tenant ownership
    G->>A: POST /internal/v1/assistant/respond (HMAC + user/tenant context)
    A->>V: Query legal_sources (filter: jurisdiction, effective_date)
    V-->>A: Top-k passages + source metadata
    A->>L: Prompt with system rules + retrieved passages + query
    L-->>A: Structured response + citations + confidence
    A->>A: Verify cited IDs exist in retrieved passages
    A-->>G: Response + source_refs + model_metadata + uncertainty_flag
    G->>M: Persist message, ai_generation log, audit_log
    G-->>B: 200 OK (grounded answer + citations)
```

---

## 6. Deployment Topology

- **Local / Dev:** Docker Compose running `web` (Vite dev), `api` (Node), `ai` (FastAPI), `mongodb`, `redis`, `minio` (S3), and `qdrant` (local vector DB) or Pinecone cloud.
- **Staging / Production (Linux):** Containerized services behind TLS-terminating Reverse Proxy (Nginx/Traefik/Cloud LB). Private VPC network for MongoDB, Redis, S3, and FastAPI AI service (no public ingress to FastAPI or DBs).
- **CI/CD:** GitHub Actions running lint, typecheck, unit/integration tests, security scans, and Docker image builds on every PR.
