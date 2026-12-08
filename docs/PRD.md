# VERITAX AI — Product Requirements Document (PRD)

**Company:** JM Vertex Technologies  
**Product:** VERITAX AI — AI-Powered Legal & Judicial Ecosystem  
**Version:** 1.0 (Greenfield Rebuild)  
**Target Market:** India first (English, Tamil, Hindi); international expansion after validation  
**Status:** Phase 0 — Pending Founder & Team Lead Approval  

---

## 1. Executive Summary & Product Mission

VERITAX AI is a secure, source-grounded, commercially maintainable legal and judicial technology platform designed for India. It serves citizens seeking understandable legal information and structured complaint preparation, legal professionals managing research and case workflows, authorized police personnel organizing complaint and evidence records, and platform administrators governing access, verification, and compliance.

> **Product Mission:** Build a secure, source-grounded, and commercially maintainable legal assistance platform—not merely a chatbot.

### Core Product Principles
1. **Source Grounding:** Ground legal answers in verifiable official sources (India Code, Supreme Court of India, High Court repositories) and display citations and source passages wherever possible. Never fabricate citations; abstain when coverage is insufficient.
2. **Strict Separation of AI & Official Records:** Clearly distinguish AI-generated drafts, suggestions, and courtroom simulations from official legal records, registered FIRs, and real judicial orders.
3. **Confidentiality & Isolation:** Protect client and institutional data via strict tenant isolation, least-privilege RBAC, short-lived signed storage URLs, and immutable audit logging.
4. **Modularity & Configurability:** Decouple LLM, embedding, vector database, and object storage providers via clean abstractions.
5. **MVP-First Delivery:** Ship a reliable, verified MVP across Citizen, Lawyer, Admin, Courtroom, and Platform foundations before expanding into advanced experimental capabilities.

---

## 2. User Personas

| Persona | Role Key | Primary Goals | Key Constraints & Safety Rules |
| :--- | :--- | :--- | :--- |
| **Citizen** | `citizen` | Understand legal rights/provisions in English, Tamil, or Hindi; prepare structured complaint/FIR drafts; manage personal legal documents. | Must see clear disclaimers that AI info is not legal advice and a draft is not an officially registered FIR. |
| **Lawyer / Advocate** | `lawyer` | Conduct source-backed legal research; manage clients and cases; analyze/compare documents; generate legal drafts; prepare defense/bail arguments; practice in AI Courtroom Simulator. | Bar Council / verification status tracked; AI arguments labeled as suggestions requiring professional human review. |
| **Police User** | `police` | Use authorized workflows for complaint/FIR draft review, case-related document organization, and evidence register management with SHA-256 integrity hashing and custody logs. | Requires institutional verification; strict tenant/station isolation; hash alone does not prove admissibility. |
| **Platform Administrator** | `admin` | Manage users, roles, permissions, lawyer/police verification queues, subscriptions, legal source ingestion, audit trails, and platform settings. | All privileged actions are immutably logged; cannot view confidential client document contents without explicit legal/audit basis. |

---

## 3. Functional Scope — Twelve Core Modules

| # | Module | Functional Requirements | MVP Inclusion |
| :--- | :--- | :--- | :--- |
| 1 | **AI Legal Assistant** | Conversational legal Q&A, follow-up context, legal domain identification, source-backed answers with citations & passages, English/Tamil/Hindi, chat history, export, uncertainty indicators, safe abstention. | **Yes (MVP)** |
| 2 | **FIR & Complaint Draft Assistant** | Structured incident intake, complaint categorization, FIR/complaint draft preparation, suggested legal provisions with references, draft editing, version history, PDF/DOCX export. Explicit non-official-FIR banner. | **Yes (MVP)** |
| 3 | **Legal Document Intelligence** | PDF/DOCX/image upload, OCR, text extraction, summarization, parties/dates/clauses extraction, document comparison, translation, downloadable analysis. | **Yes (Basic explanation & analysis in MVP; comparison/advanced in Phase 4/5)** |
| 4 | **Legal Research Engine** | Search by topic, court, date, case name, citation; retrieve original sources; summarize judgments; discover similar cases; display source metadata & legal currency. | **Yes (Prototype with approved sources in MVP)** |
| 5 | **Lawyer / Defense Assistant** | Case fact analysis, chronological event construction, issue spotting, evidence organization, prosecution/defense arguments, missing facts, cross-examination questions, case prep report. | **Phase 5** |
| 6 | **Bail Assistant** | Bail research, relevant provisions & judgments, case-factor checklist, supporting-document checklist, advocate-reviewed draft export. | **Phase 5** |
| 7 | **Case Management** | Client profiles, case records, categories & statuses, court & hearing info, assigned users, tasks, notes, document associations, activity timeline, reminders, reports. | **Yes (Core Client/Case CRUD in MVP)** |
| 8 | **Evidence Management** | Secure file upload, evidence metadata, SHA-256 integrity hashing, access history, custody-event logging, exportable evidence register. Disclaimer on hash vs admissibility. | **Phase 5 (Upload/hash foundation in Phase 2)** |
| 9 | **Legal Document Generator** | Templates for legal notices, affidavits, petitions, applications, agreements, replies, correspondence; dynamic fields, preview, edit, PDF/DOCX export. | **Yes (Core templates in MVP/Phase 4)** |
| 10 | **AI Courtroom Simulator (Flagship)** | 4 simulated roles (AI Judge, AI Prosecutor, AI Defense Lawyer, AI Witness) + Human participant; scenario setup & confirmation; state-machine turn control (opening, examination, cross-exam, closing); transcript; evidence/authorities panel; session report & export. | **Yes (MVP: Text-based with AI Judge, Prosecutor, Defense, turn state, transcript & report; Witness & Voice in Phase 5)** |
| 11 | **Contradiction & Media Screening** | Compare statements/versions, flag inconsistent dates/facts, potential alterations, preliminary image/audio/video deepfake risk indicators with confidence & limitations. | **Phase 5 (Experimental, clearly labeled)** |
| 12 | **Multilingual Legal Engine** | English, Tamil, Hindi language detection, question translation, legal explanations, document translation, multilingual OCR preserving legal terminology. | **Core EN/TA/HI in MVP; full doc translation & OCR expansion in Phase 5** |

---

## 4. Core User Journeys (MVP Priority)

1. **Citizen Legal Inquiry & Complaint Prep:** Register/Login → Select language (EN/TA/HI) → Ask AI Legal Assistant → Review cited source passages & uncertainty indicator → Launch FIR/Complaint Draft Assistant → Complete structured incident intake → Edit draft → Export PDF/DOCX with non-official-FIR disclaimer.
2. **Lawyer Case & Research Workflow:** Login (verified lawyer) → Create Client & Case → Upload Case Document → Run OCR & Document Analysis → Search Legal Research Engine → Generate Legal Notice/Petition from template → Practice arguments in AI Courtroom Simulator → Export Session Report.
3. **Admin Governance Workflow:** Login (admin) → Review pending Lawyer/Police verification requests → Approve/Reject with audit log → Monitor user usage, subscriptions, and audit trail → Configure platform settings.
4. **Courtroom Simulation Workflow:** Select "New Simulation" → Choose training scenario or upload authorized case materials → Confirm AI-extracted scenario summary → Select roles, language, and round settings → Run Opening Statements → Examination/Cross-Examination → Closing Arguments → Review AI Judge feedback & unsupported-assertion flags → Export Session Report.

---

## 5. Exclusions & Non-Goals (MVP)

- **No automated filing** with police stations (CCTNS) or e-Courts portals in MVP.
- **No real-time voice/audio** in Courtroom Simulator MVP (text-first; voice added in Phase 5).
- **No AI Witness role** in Courtroom Simulator MVP (AI Judge, Prosecutor, Defense first; Witness added in Phase 5).
- **No deepfake media screening** in MVP (deferred to Phase 5 with explicit experimental disclaimers).
- **No model training/fine-tuning** on user/client confidential documents.
- **No direct client-side S3 or AI-service access**; all traffic routes through the Node.js API gateway.

---

## 6. Acceptance Criteria (Release Gates)

- Every MVP user journey executes end-to-end against real MongoDB, Redis, S3-compatible storage, and FastAPI AI services—zero hardcoded mock responses.
- RBAC and tenant isolation tests pass with 0 IDOR vulnerabilities.
- AI Legal Assistant and Legal Research achieve 0 fabricated citations on the curated evaluation set and properly abstain when sources are insufficient.
- AI Courtroom Simulator enforces valid state-machine transitions, maintains role boundaries, labels all AI output as simulated, and persists transcripts and reports.
- All automated unit, integration, security, and E2E tests pass in CI.
