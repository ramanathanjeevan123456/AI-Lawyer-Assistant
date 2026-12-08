# VERITAX AI — API Documentation (v1)

**Base URL:** `/api/v1`  
**OpenAPI Specification:** Served at `/api/v1/docs` (OpenAPI 3.1)  
**Authentication:** Bearer JWT (`Authorization: Bearer <access_token>`) + HttpOnly Refresh Cookie  
**Standard Error Envelope:**
```json
{
  "error": {
    "code": "FORBIDDEN_TENANT_ACCESS",
    "message": "You do not have permission to access this resource.",
    "requestId": "req_01J...",
    "details": []
  }
}
```

---

## 1. API Domains & Ownership

| Domain Prefix | Capabilities | Owner |
| :--- | :--- | :--- |
| `/api/v1/auth` | Register, login, refresh, logout, MFA verify, password reset | Backend 1 |
| `/api/v1/users` | Current user profile, citizen/lawyer/police profile updates, verification submission | Backend 1 |
| `/api/v1/roles` | List roles & permissions (Admin) | Backend 1 |
| `/api/v1/clients` | Client CRUD, search, pagination | Backend 1 |
| `/api/v1/cases` | Case CRUD, tasks, notes, hearing dates, timeline | Backend 1 |
| `/api/v1/complaints` | Structured incident intake & complaint categorization | Backend 1 + AI |
| `/api/v1/fir-drafts` | Generate FIR/complaint draft, edit, version history, export PDF/DOCX | Backend 1 + AI |
| `/api/v1/documents` | Presigned upload URL, document metadata, versions, signed download URL | Backend 1 |
| `/api/v1/evidence` | Evidence upload metadata, SHA-256 registration, custody event log, register export | Backend 1 |
| `/api/v1/legal-assistant` | Create conversation, send message, stream/get grounded answer, export chat | Backend 2 |
| `/api/v1/legal-research` | Search provisions & judgments, filters, summarize judgment, similar cases | Backend 2 |
| `/api/v1/document-analysis` | Trigger async OCR/analysis job, poll job status, get summary/clauses/comparison | Backend 2 |
| `/api/v1/courtroom-simulations` | Create simulation, confirm scenario, start, advance turn, get transcript, generate/export report | Backend 2 |
| `/api/v1/notifications` | List notifications, mark read, preferences | Backend 1 |
| `/api/v1/subscriptions` | View plans, current subscription & usage counters | Backend 1 |
| `/api/v1/admin` | User management, lawyer/police verification queue, audit logs, source ingestion triggers, settings | Backend 1 |

---

## 2. Key Endpoint Contracts (MVP Core)

### Auth (`/api/v1/auth`)
- `POST /register` — Public. Body: `{ email, password, fullName, roleKey: "citizen"|"lawyer"|"police", preferredLanguage }`. Returns `201 { user, accessToken }`.
- `POST /login` — Public (Rate-limited). Body: `{ email, password }`. Returns `200 { user, accessToken }` + Refresh Cookie.
- `POST /refresh` — Cookie-authenticated. Rotates refresh token, returns `200 { accessToken }`.
- `POST /logout` — Auth required. Revokes refresh token, logs audit event.

### Cases & Clients (`/api/v1/cases`, `/api/v1/clients`)
- `GET /cases?page=1&limit=20&status=open` — Auth (`lawyer`, `police`, `admin`). Tenant-scoped.
- `POST /cases` — Auth (`lawyer`, `police`). Body: `{ clientId?, title, category, courtName?, nextHearingDate? }`.
- `GET /cases/:id` — Auth + Tenant check. Returns `404` or `403` on cross-tenant access.

### Documents & Async Analysis (`/api/v1/documents`, `/api/v1/document-analysis`)
- `POST /documents/upload-url` — Auth. Body: `{ fileName, mimeType, sizeBytes, caseId? }`. Validates MIME/size, returns `{ documentId, uploadUrl, s3Key, expiresInSeconds: 300 }`.
- `POST /documents/:id/confirm-upload` — Auth. Verifies object exists in S3, computes/stores SHA-256, logs event.
- `POST /document-analysis/jobs` — Auth. Body: `{ documentId, tasks: ["ocr", "summary", "entities"] }`. Returns `202 { jobId, status: "queued" }`.
- `GET /document-analysis/jobs/:jobId` — Auth + Tenant check. Returns `{ jobId, status: "queued"|"processing"|"completed"|"failed", progress, result? }`.

### AI Legal Assistant (`/api/v1/legal-assistant`)
- `POST /legal-assistant/conversations` — Auth (`citizen`, `lawyer`, `police`, `admin`). Body: `{ title?, language: "en"|"ta"|"hi" }`.
- `POST /legal-assistant/conversations/:id/messages` — Auth + Owner/Tenant check. Body: `{ content, language? }`.
  - Response `200`:
    ```json
    {
      "message": {
        "id": "msg_...",
        "content": "...",
        "citations": [{ "sourceId": "...", "citationId": "BNS Sec 303", "title": "...", "passage": "...", "url": "..." }],
        "uncertaintyLevel": "low",
        "disclaimer": "Informational only; not formal legal advice."
      },
      "modelMetadata": { "provider": "gemini", "model": "...", "promptVersion": "v1.0" }
    }
    ```

### AI Courtroom Simulator (`/api/v1/courtroom-simulations`)
- `POST /courtroom-simulations` — Auth (`lawyer`, `citizen` [training], `admin`). Body: `{ title, scenarioText?, caseId?, language, humanRole, activeRoles }`.
- `POST /courtroom-simulations/:id/confirm-scenario` — Auth + Owner check. Confirms extracted facts, transitions `DRAFT` → `SCENARIO_CONFIRMED`.
- `POST /courtroom-simulations/:id/turns` — Auth + Owner check. Body: `{ content }` (when human turn) or `{ triggerAiTurn: true }` (when AI turn). Enforces state machine; returns `409 INVALID_TURN_TRANSITION` if out-of-order.
- `POST /courtroom-simulations/:id/complete` — Transitions to `COMPLETED`, triggers report generation, returns `simulation_report`.

### Admin (`/api/v1/admin`)
- `GET /admin/verifications?status=pending` — Auth (`admin`, permission `admin:verifications:read`).
- `PATCH /admin/verifications/:profileType/:id` — Auth (`admin`, permission `admin:verifications:write`). Body: `{ decision: "verified"|"rejected", reason? }`. Creates immutable `audit_log`.
- `GET /admin/audit-logs?page=1&limit=50&actorId=...` — Auth (`admin`, permission `admin:audit:read`).

---

## 3. Standard Error Codes

- `400 VALIDATION_ERROR` — Invalid request body/query (Zod schema details included).
- `401 UNAUTHENTICATED` — Missing, expired, or invalid JWT.
- `403 FORBIDDEN_ROLE` / `FORBIDDEN_TENANT_ACCESS` — Insufficient RBAC permission or cross-tenant IDOR attempt (audit-logged).
- `404 RESOURCE_NOT_FOUND` — Entity does not exist in caller's tenant.
- `409 INVALID_STATE_TRANSITION` — Invalid courtroom turn or workflow state transition.
- `413 PAYLOAD_TOO_LARGE` / `415 UNSUPPORTED_MEDIA_TYPE` — Upload policy violation.
- `429 RATE_LIMIT_EXCEEDED` — Redis rate limit triggered.
- `503 AI_SERVICE_UNAVAILABLE` — Upstream LLM/AI service timeout or failure.
