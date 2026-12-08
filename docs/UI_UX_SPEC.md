# VERITAX AI — UI/UX & Design System Specification

**Frontend Stack:** React 18 + Vite + TypeScript + Tailwind CSS  
**Design Philosophy:** Authoritative, accessible, high-contrast legal workspace with unmistakable visual separation between **Official/Verified Records** and **AI-Generated / Simulated Content**.

---

## 1. Design System & Tokens

- **Color Palette:**
  - Primary Navy (`#0F172A` / `slate-900`) — authority, navigation, headers.
  - Accent Gold/Amber (`#B45309` / `amber-700`) — judicial highlights, verification badges.
  - Neutral Slate (`#F8FAFC` / `slate-50` background, `#FFFFFF` cards, `#E2E8F0` borders).
  - Semantic Badges:
    - **Verified Source:** Emerald (`#047857`)
    - **AI Suggestion / Draft:** Indigo (`#4338CA`) with mandatory "Requires Human Review" tag
    - **Simulation Mode:** Amber/Orange (`#C2410C`) persistent top banner
    - **Uncertainty / Abstention:** Rose/Red (`#BE123C`)
- **Typography:** `Inter` (UI & body), `Noto Sans Tamil` & `Noto Sans Devanagari` (Tamil & Hindi rendering), `JetBrains Mono` (citations, SHA-256 hashes, case numbers).
- **Mandatory UI States:** Every data-driven view must implement **Loading** (skeleton), **Empty** (actionable prompt), **Error** (retry + requestId), and **Permission Denied** states.

---

## 2. Portal Navigation & Screen Flows (Wireframes)

### A. Citizen Portal
```text
+-------------------------------------------------------------------+
| [VERITAX AI]   [EN | தமிழ் | हिन्दी]        [Profile] [Logout]     |
+---------------+---------------------------------------------------+
| Dashboard     |  Welcome, Citizen                                 |
| AI Assistant  |  +---------------------+  +---------------------+ |
| FIR / Drafts  |  | Ask AI Legal        |  | Prepare Complaint / | |
| My Documents  |  | Assistant           |  | FIR Draft           | |
| Notifications |  +---------------------+  +---------------------+ |
|               |  Recent Conversations & Drafts                    |
+---------------+---------------------------------------------------+
```
- **AI Legal Assistant Screen:** Split view — Chat thread (with citation chips & uncertainty indicator) + Right Drawer showing exact retrieved source passages & legal currency.
- **FIR & Complaint Draft Screen:** Step-by-step intake form → Generated Draft Editor → Version History → PDF/DOCX Export. Top banner: *"This is a prepared draft, NOT an officially registered FIR."*

### B. Lawyer / Advocate Portal
```text
+-------------------------------------------------------------------+
| [VERITAX AI]  [Verification: Verified]       [Profile] [Logout]   |
+---------------+---------------------------------------------------+
| Dashboard     |  Active Cases (Hearing Calendar) | Quick Actions  |
| Clients       |  +----------------------------------------------+ |
| Cases         |  | Case # | Client | Court | Next Hearing | Act | |
| Legal Research|  +----------------------------------------------+ |
| Doc Intel     |                                                   |
| Doc Generator |  [+ New Case]  [Open Courtroom Simulator]         |
| Courtroom Sim |                                                   |
+---------------+---------------------------------------------------+
```
- **Legal Research Screen:** Search bar + filters (Court, Date, Jurisdiction, Act) → Results list with `Verified Source` metadata → Judgment Summary & Similar Cases panel.
- **Document Intelligence & Generator:** Upload modal (presigned S3) → Async OCR progress bar → Extracted Entities (Parties, Dates, Clauses) + Summary; Template selector for Notices/Affidavits/Petitions with live preview & DOCX/PDF export.

### C. Police Portal
- **Dashboard:** Station-scoped complaint/FIR draft review queue, active case records, and Evidence Manager.
- **Evidence Manager:** Upload form → Auto-computed SHA-256 hash display → Append-only Custody Event Log table → Exportable Evidence Register. Persistent disclaimer: *"SHA-256 hash verifies file integrity at upload; it does not alone prove authenticity or admissibility."*

### D. Admin Portal
- **Dashboard:** System health, active users, AI usage metrics.
- **Verification Queue:** Pending Lawyer (Bar Council ID) & Police (Badge/Station Code) applications with Approve/Reject + audit reason.
- **Audit Logs:** Filterable immutable log table (`actorId`, `action`, `resource`, `status`, `timestamp`).
- **Source & Settings:** Legal source ingestion status & platform configuration.

### E. AI Courtroom Simulator (Flagship UI)
```text
+===================================================================+
| ⚠️ SIMULATION ENVIRONMENT — NOT A REAL COURT OR LEGAL ORDER       |
+===================================================================+
| [Phase: EXAMINATION | Round 1/3]        [Text Mode] [End Session] |
+-----------------------+-------------------------------------------+
| ROLE PANELS           | LIVE TRANSCRIPT                           |
| [AI Judge]            | [AI Judge - SIMULATED]: Counsel, address  |
| [AI Prosecutor]       |  the admissibility of Exhibit A...        |
| [Human: Defense] *ACT |  > Cited: BSA Sec 63 [View Passage]       |
|                       |                                           |
| EVIDENCE & AUTHORITIES| [Human - Defense]: Your Honor...          |
| - Exhibit A (PDF)     +-------------------------------------------+
| - BNS Sec 303         | [Enter argument or question...]  [Submit] |
+-----------------------+-------------------------------------------+
```
- **5 Required Screens:** Simulation Dashboard, New Simulation Setup (with mandatory Fact Confirmation step), Courtroom Room, Evidence & Authorities Side Panel, and Session Review & Report Export.

---

## 3. Accessibility & Responsiveness

- **WCAG 2.1 AA Compliance:** Full keyboard navigation, `aria-live` regions for streaming AI responses and courtroom turns, >= 4.5:1 color contrast, descriptive form labels.
- **Responsive Breakpoints:** Desktop (`>=1024px`) multi-pane workspace; Tablet/Mobile (`<1024px`) collapsible sidebar and tabbed Evidence/Citations drawer.
