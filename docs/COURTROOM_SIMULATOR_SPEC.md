# VERITAX AI — AI Courtroom Simulator Specification (Flagship Feature)

**Classification:** Mandatory Flagship Module  
**Purpose:** Educational, advocacy-practice, and case-preparation environment.  
**Core Safety Rule:** Every screen and AI-generated utterance must display an explicit **SIMULATION** banner/badge. It must never claim to be a real court, issue real legal orders, or predict real case outcomes.

---

## 1. Simulated & Human Roles

| Role | Identifier | Behavior & Constraints |
| :--- | :--- | :--- |
| **AI Judge** | `ai_judge` | Neutral questioning; identifies legal and factual issues; evaluates argument clarity; gives structured practice feedback. Never issues binding orders. |
| **AI Prosecutor** | `ai_prosecutor` | Presents prosecution arguments grounded in the confirmed scenario and supplied evidence. |
| **AI Defense Lawyer** | `ai_defense` | Presents defense arguments; identifies evidentiary gaps, assumptions, and weaknesses. |
| **AI Witness** *(Phase 5)* | `ai_witness` | Responds strictly according to a user-defined fictional or training witness profile. Must never impersonate a real living or historical person. |
| **Human Participant** | `human` | Lawyer, law student, or authorized user acting as Defense, Prosecution, or Observer. |

**Role Isolation:** Each AI role uses a dedicated system prompt + turn-context wrapper that forbids it from speaking on behalf of or assuming another role.

---

## 2. Simulation State Machine

```mermaid
stateDiagram-v2
    [*] --> DRAFT: Create Simulation
    DRAFT --> SCENARIO_CONFIRMED: User Confirms Extracted Facts
    SCENARIO_CONFIRMED --> OPENING: Start Simulation
    OPENING --> EXAMINATION: Opening Rounds Complete
    EXAMINATION --> CROSS_EXAMINATION: Direct Exam Complete
    CROSS_EXAMINATION --> CLOSING: Cross-Exam Complete
    CLOSING --> COMPLETED: Closing Rounds Complete & Report Generated
    DRAFT --> ABORTED: User Cancels
    OPENING --> ABORTED: User Ends Early
    EXAMINATION --> ABORTED: User Ends Early
    CROSS_EXAMINATION --> ABORTED: User Ends Early
    CLOSING --> ABORTED: User Ends Early
```

### Turn Protocol Enforcement
- The backend state machine (`apps/ai/app/courtroom/state_machine.py`) validates every `POST /turns` request against `(current_state, current_turn_speaker, round_config)`.
- Out-of-order speaker or phase requests return `409 INVALID_STATE_TRANSITION`.
- Each turn records: `turnNumber`, `phase`, `speakerRole`, `content`, `isSimulated: true`, `citedSources`, and `unsupportedAssertions`.

---

## 3. End-to-End Simulation Workflow

1. **Create Simulation:** Select a curated training scenario or upload/link authorized case materials (`evidenceDocIds`).
2. **Fact Extraction & Confirmation:** System extracts key facts, parties, and issues, then requires explicit user confirmation (`SCENARIO_CONFIRMED`) before starting.
3. **Configuration:** Select active roles (MVP: Judge, Prosecutor, Defense; Phase 5: + Witness), language (`en`/`ta`/`hi`), human role, and round limits.
4. **Execution (Opening → Examination → Cross-Examination → Closing):**
   - Turns alternate per state machine rules.
   - AI links legal claims to retrieved `legal_sources` where available and flags unsupported factual/legal assertions.
5. **Session Report & Export:** On `COMPLETED`, generates `simulation_reports` containing:
   - Argument summaries per side
   - Unanswered questions identified by AI Judge
   - Unsupported claims count & details
   - Source references & legal citations
   - Practice recommendations & explicit simulation limitations note
   - PDF/DOCX export stored in private S3.

---

## 4. Required Simulator UI Screens

1. **Simulation Dashboard:** Past/active simulations, status badges, quick launch.
2. **New Simulation Setup:** Scenario/document selector, fact confirmation step, role & language configurator.
3. **Courtroom Room:** Persistent Simulation Banner, Role Panels (Judge, Prosecutor, Defense, Witness/Human), Live Transcript with `[SIMULATED]` tags & citation chips, Turn Controls (Submit Argument / Advance AI Turn / Pause / End), and Text/Voice toggle (Voice optional in Phase 5; Text fully functional in MVP).
4. **Evidence & Authorities Panel:** Side drawer showing linked case documents and cited legal sources.
5. **Session Review & Export:** Full transcript, AI Judge evaluation scorecard, unanswered questions, limitations disclaimer, and PDF/DOCX export.
