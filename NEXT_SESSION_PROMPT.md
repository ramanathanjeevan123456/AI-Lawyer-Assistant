Continue development of VERITAX AI.

Read the complete project specification (`docs/`) and all persistent development tracking documents (`PROJECT_STATUS.md`, `CURRENT_CHECKPOINT.md`, `TASK_TRACKER.md`, `CHANGELOG.md`, `DECISIONS.md`, `BLOCKERS.md`).

The latest checkpoint is `CP-20261211-01`.

Phase 0 (Discovery & Approval, commit `4692b83`) and Phase 1 (Foundation) are complete and verified.

Begin Phase 2 — Core Platform according to `docs/DEVELOPMENT_ROADMAP.md`, `docs/SECURITY_DESIGN.md`, `docs/DATABASE_SCHEMA.md`, and `docs/API_DOCUMENTATION.md`:
1. Refresh token rotation and Redis session revocation.
2. Role-aware Citizen, Lawyer, Police, and Admin portal shells in `apps/web`.
3. Profile & Lawyer/Police verification workflow.
4. Tenant-scoped Case & Client CRUD APIs with automated IDOR tests.
5. Document metadata & private S3/MinIO presigned URL upload/download flow.
6. Admin audit log viewer & user management.

Keep `BLK-003` (Indian legal source corpus) open until Phase 3.
Preserve all existing working implementations and tests.
Update checkpoint documents after every major milestone.
