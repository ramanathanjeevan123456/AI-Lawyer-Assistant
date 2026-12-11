# VERITAX AI — Blockers & Unresolved Questions

| ID | Category | Description | Impact | Owner | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **BLK-001** | Approval Gate | Phase 0 planning package approved by user/founder on 2026-12-08. | Unblocked Phase 1 | User / Founder | **Resolved** |
| **BLK-002** | Environment / Docker | Docker CLI (`29.6.2`) and Docker Compose (`v5.3.1`) are installed locally on Windows, but the Docker Desktop daemon/engine is not currently running (`npipe:////./pipe/dockerDesktopLinuxEngine` unavailable). | Blocks local `docker compose up` runtime until Docker Desktop is started; `docker compose config` syntax is valid and Phase 1 tests pass using `MongoMemoryServer` & FastAPI `ASGITransport`. | User / DevOps | **Open (Docker Daemon Stopped)** |
| **BLK-003** | Legal Data | Confirm initial curated Indian legal source corpus (e.g., BNS/BNSS/BSA/Constitution samples) for Phase 3 RAG ingestion & evaluation. | Needed for Phase 3 | Legal Reviewer / User | **Open (Phase 3)** |
