# VERITAX AI — Security, Privacy & Threat Model Design

**Compliance Baseline:** Indian Digital Personal Data Protection (DPDP) Act framework, OWASP Top 10, Least-Privilege & Zero-Trust Internal Boundaries.

---

## 1. Threat Model & Mitigations

| Threat | Vector | Mitigation |
| :--- | :--- | :--- |
| **IDOR / Cross-Tenant Data Access** | Manipulating `:id` in `/cases/:id` or `/documents/:id` | Mandatory `tenantId` scoping in Node.js auth middleware + Mongoose query filters; automated cross-tenant IDOR tests in CI. |
| **AI Service Bypass** | Direct network call to Python FastAPI | FastAPI runs on private internal network only; requires HMAC-SHA256 service signature + short timestamp window from Node.js gateway. |
| **Prompt Injection** | Malicious instructions hidden in uploaded PDFs or queries | Untrusted content wrapped in XML delimiters; system prompt hierarchy; output citation verification; automated injection test suite. |
| **Malicious File Upload** | Executable/oversized/polyglot files uploaded as evidence/docs | Allowlisted MIME types & extensions, magic-byte verification, strict size limits (e.g., 25MB), private S3 bucket (no public ACL), sandboxed OCR worker. |
| **Credential / Secret Leakage** | Hardcoded keys or secrets in logs/frontend | `.env` excluded via `.gitignore`; `VITE_*` prefix strictly limited to non-secret public config; structured logger redacts `Authorization`, `password`, tokens, and document text. |
| **Brute Force / API Abuse** | Automated login or expensive AI endpoint flooding | Redis-backed sliding-window rate limiting per IP and per `userId`/`tenantId` on `/auth/*` and `/legal-assistant/*`. |

---

## 2. Authentication & Authorization

- **Passwords:** Argon2id (or bcrypt cost >= 12) hashing.
- **Sessions:** Short-lived JWT Access Tokens (15 min, in-memory on client) + HttpOnly, Secure, SameSite=Strict Refresh Tokens (7 days, rotated on use, revocable in Redis).
- **MFA:** TOTP-based MFA integration points on `users` (`mfaEnabled`, `mfaSecretEnc`), mandatory for `admin` and recommended for `lawyer`/`police`.
- **RBAC:** `citizen`, `lawyer`, `police`, `admin` roles mapped to granular `permissions` (`cases:read`, `evidence:write`, `admin:audit:read`, etc.). Frontend navigation is role-aware, but **all** enforcement happens in Node.js middleware.

---

## 3. Data Protection, Storage & Privacy (DPDP)

- **In Transit:** TLS 1.2+ for all external and internal service-to-service communication.
- **At Rest:** MongoDB encryption at rest + S3 server-side encryption (SSE-S3/KMS).
- **Short-Lived Signed URLs:** Uploads and downloads use S3 presigned URLs (max 300s expiry). Never expose permanent or public S3 URLs.
- **Audit Logging:** Append-only `audit_logs` record all logins, failed auth, role changes, verifications, sensitive document views/downloads, and cross-tenant denials—without logging confidential document contents.
- **DPDP Rights:** Explicit user consent timestamp (`consentAcceptedAt`), purpose limitation, user data export, and account/data deletion workflows.
