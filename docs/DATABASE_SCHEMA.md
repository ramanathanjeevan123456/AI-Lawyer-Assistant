# VERITAX AI — Database Schema Specification

**Primary Database:** MongoDB (Mongoose ODM with strict schema validation)  
**Binary Storage:** Private S3-compatible object storage (binaries are **never** stored in MongoDB)  

---

## 1. Tenant Model & Data Design Rules

1. **Tenant Isolation:** Every user-owned or organization-owned collection includes `tenantId` (ObjectId/string) and `ownerId` (ObjectId). For individual citizens, `tenantId` = `user._id`. For law firms or police stations, `tenantId` = organization/unit ID.
2. **Access Control:** Queries in the Node.js gateway must always include `{ tenantId: req.auth.tenantId }` unless explicitly authorized as `admin` on system-wide or public collections (`legal_sources`, `judgments`, `legal_provisions`).
3. **Immutability:** `audit_logs` and `evidence_events` are **append-only**. Application code must never expose `UPDATE` or `DELETE` operations on them.
4. **Pagination & Indexing:** All listable collections use cursor or offset pagination (`page`, `limit`, `sort`) backed by compound indexes starting with `tenantId`.
5. **Retention & Deletion:** Soft-delete (`deletedAt`) for user records with configurable DPDP retention policies; hard-purge scheduled via background workers.

---

## 2. Collections Inventory (29 Collections)

### A. Identity & Access Management
1. **`users`**
   - Fields: `_id`, `tenantId`, `email` (unique), `phone`, `passwordHash`, `fullName`, `roleId` (ref `roles`), `roleKey` (`citizen`|`lawyer`|`police`|`admin`), `status` (`active`|`suspended`|`pending_verification`), `preferredLanguage` (`en`|`ta`|`hi`), `mfaEnabled`, `mfaSecretEnc`, `lastLoginAt`, `createdAt`, `updatedAt`, `deletedAt`.
   - Indexes: `{ email: 1 }` (unique), `{ tenantId: 1, roleKey: 1, status: 1 }`.
2. **`roles`**
   - Fields: `_id`, `key` (unique: `citizen`, `lawyer`, `police`, `admin`), `name`, `description`, `permissionKeys` (`string[]`), `isSystem`, `createdAt`, `updatedAt`.
   - Indexes: `{ key: 1 }` (unique).
3. **`permissions`**
   - Fields: `_id`, `key` (unique, e.g., `cases:read`, `evidence:write`, `admin:audit:read`), `resource`, `action`, `description`.
   - Indexes: `{ key: 1 }` (unique).
4. **`citizen_profiles`**
   - Fields: `_id`, `userId` (unique ref `users`), `tenantId`, `city`, `state`, `preferredLanguage`, `consentAcceptedAt`, `createdAt`, `updatedAt`.
5. **`lawyer_profiles`**
   - Fields: `_id`, `userId` (unique ref `users`), `tenantId`, `barCouncilId`, `enrollmentState`, `practiceAreas` (`string[]`), `courts` (`string[]`), `verificationStatus` (`pending`|`verified`|`rejected`), `verifiedBy`, `verifiedAt`, `rejectionReason`, `createdAt`, `updatedAt`.
   - Indexes: `{ verificationStatus: 1, createdAt: -1 }`, `{ barCouncilId: 1 }`.
6. **`police_profiles`**
   - Fields: `_id`, `userId` (unique ref `users`), `tenantId`, `badgeNumber`, `rank`, `stationCode`, `district`, `state`, `verificationStatus` (`pending`|`verified`|`rejected`), `verifiedBy`, `verifiedAt`, `createdAt`, `updatedAt`.
   - Indexes: `{ verificationStatus: 1 }`, `{ stationCode: 1, badgeNumber: 1 }`.

### B. Clients, Cases, Complaints & FIR Drafts
7. **`clients`**
   - Fields: `_id`, `tenantId`, `ownerId`, `fullName`, `email`, `phone`, `address`, `notes`, `status` (`active`|`archived`), `createdAt`, `updatedAt`, `deletedAt`.
   - Indexes: `{ tenantId: 1, fullName: 1 }`.
8. **`cases`**
   - Fields: `_id`, `tenantId`, `ownerId`, `clientId` (ref `clients`), `caseNumber`, `title`, `category` (`criminal`|`civil`|`family`|`constitutional`|`corporate`|`other`), `status` (`open`|`pending_hearing`|`closed`|`archived`), `courtName`, `nextHearingDate`, `assignedUserIds` (`ObjectId[]`), `tasks` (`[{ title, dueDate, completed }]`), `notes` (`[{ authorId, text, createdAt }]`), `timeline` (`[{ event, actorId, timestamp }]`), `createdAt`, `updatedAt`, `deletedAt`.
   - Indexes: `{ tenantId: 1, status: 1, nextHearingDate: 1 }`, `{ tenantId: 1, clientId: 1 }`.
9. **`complaints`**
   - Fields: `_id`, `tenantId`, `ownerId`, `caseId` (optional ref `cases`), `category`, `incidentDate`, `incidentLocation`, `partiesInvolved`, `narrative`, `language` (`en`|`ta`|`hi`), `status` (`intake`|`drafted`|`reviewed`), `createdAt`, `updatedAt`.
   - Indexes: `{ tenantId: 1, ownerId: 1, createdAt: -1 }`.
10. **`fir_drafts`**
    - Fields: `_id`, `tenantId`, `ownerId`, `complaintId` (ref `complaints`), `title`, `draftText`, `suggestedProvisions` (`[{ act, section, sourceId, reason }]`), `version`, `history` (`[{ version, draftText, editedBy, editedAt }]`), `exportKeys` (`{ pdfS3Key, docxS3Key }`), `disclaimerAcknowledged` (`boolean`, required `true`), `createdAt`, `updatedAt`.
    - Indexes: `{ tenantId: 1, complaintId: 1 }`.

### C. Documents & Evidence
11. **`legal_documents`**
    - Fields: `_id`, `tenantId`, `ownerId`, `caseId` (optional), `title`, `documentType` (`uploaded`|`generated_notice`|`affidavit`|`petition`|`agreement`|`other`), `mimeType`, `sizeBytes`, `currentVersion`, `s3Key`, `sha256`, `ocrStatus` (`pending`|`processing`|`completed`|`failed`), `extractedTextS3Key`, `analysisSummary`, `extractedEntities` (`{ parties, dates, clauses }`), `language`, `createdAt`, `updatedAt`, `deletedAt`.
    - Indexes: `{ tenantId: 1, caseId: 1, createdAt: -1 }`, `{ tenantId: 1, ocrStatus: 1 }`.
12. **`document_versions`**
    - Fields: `_id`, `tenantId`, `documentId` (ref `legal_documents`), `versionNumber`, `s3Key`, `sha256`, `changeNote`, `createdBy`, `createdAt`.
    - Indexes: `{ tenantId: 1, documentId: 1, versionNumber: -1 }`.
13. **`evidence`**
    - Fields: `_id`, `tenantId`, `ownerId`, `caseId` (ref `cases`), `title`, `description`, `mediaType` (`document`|`image`|`audio`|`video`), `s3Key`, `mimeType`, `sizeBytes`, `sha256` (immutable at upload), `uploadedBy`, `collectedAt`, `legalDisclaimerShown` (`true`), `createdAt`.
    - Indexes: `{ tenantId: 1, caseId: 1, createdAt: -1 }`, `{ sha256: 1 }`.
14. **`evidence_events`** *(Append-Only)*
    - Fields: `_id`, `tenantId`, `evidenceId` (ref `evidence`), `eventType` (`uploaded`|`viewed`|`downloaded`|`exported`|`hash_verified`|`transferred`), `actorId`, `actorRole`, `ipAddress`, `userAgent`, `notes`, `timestamp`.
    - Indexes: `{ tenantId: 1, evidenceId: 1, timestamp: -1 }`.

### D. Legal Knowledge & AI Traceability
15. **`legal_sources`** *(Global/Public Reference)*
    - Fields: `_id`, `title`, `publisher` (`India Code`|`Supreme Court of India`|`High Court`|`Gazette`), `jurisdiction` (`India`|state), `court`, `citationId`, `publicationDate`, `effectiveDate`, `repealedDate`, `supersededById`, `retrievalDate`, `sourceUrl`, `licenseType`, `ingestionStatus` (`pending`|`indexed`|`deprecated`), `createdAt`, `updatedAt`.
    - Indexes: `{ citationId: 1 }`, `{ jurisdiction: 1, effectiveDate: 1 }`.
16. **`judgments`**
    - Fields: `_id`, `sourceId` (ref `legal_sources`), `caseName`, `court`, `bench`, `decisionDate`, `neutralCitation`, `parties`, `headnotes`, `summary`, `s3FullTextKey`, `vectorNamespace`, `createdAt`.
    - Indexes: `{ neutralCitation: 1 }`, `{ court: 1, decisionDate: -1 }`, text index on `{ caseName, headnotes }`.
17. **`legal_provisions`**
    - Fields: `_id`, `sourceId` (ref `legal_sources`), `actName`, `sectionNumber`, `title`, `text`, `commencementDate`, `amendmentNotes`, `isRepealed`, `replacedByProvisionId`, `createdAt`.
    - Indexes: `{ actName: 1, sectionNumber: 1 }`, `{ isRepealed: 1 }`.
18. **`conversations`**
    - Fields: `_id`, `tenantId`, `ownerId`, `title`, `language` (`en`|`ta`|`hi`), `legalDomain`, `createdAt`, `updatedAt`, `deletedAt`.
    - Indexes: `{ tenantId: 1, ownerId: 1, updatedAt: -1 }`.
19. **`messages`**
    - Fields: `_id`, `tenantId`, `conversationId` (ref `conversations`), `sender` (`user`|`assistant`), `content`, `language`, `citations` (`[{ sourceId, citationId, title, passage, url }]`), `uncertaintyLevel` (`low`|`medium`|`high`|`abstained`), `aiGenerationId` (ref `ai_generations`), `createdAt`.
    - Indexes: `{ tenantId: 1, conversationId: 1, createdAt: 1 }`.
20. **`ai_generations`**
    - Fields: `_id`, `tenantId`, `userId`, `module`, `modelProvider`, `modelName`, `promptVersion`, `retrievedSourceIds` (`ObjectId[]`), `inputTokens`, `outputTokens`, `latencyMs`, `abstained` (`boolean`), `error`, `createdAt`.
    - Indexes: `{ tenantId: 1, module: 1, createdAt: -1 }`.

### E. AI Courtroom Simulator
21. **`simulations`**
    - Fields: `_id`, `tenantId`, `ownerId`, `caseId` (optional), `title`, `scenarioSummary`, `scenarioConfirmed` (`boolean`), `language` (`en`|`ta`|`hi`), `activeRoles` (`string[]`), `humanRole` (`defense`|`prosecution`|`observer`), `state` (`DRAFT`|`SCENARIO_CONFIRMED`|`OPENING`|`EXAMINATION`|`CROSS_EXAMINATION`|`CLOSING`|`COMPLETED`|`ABORTED`), `currentTurnSpeaker`, `roundConfig` (`{ maxRounds, currentRound }`), `evidenceDocIds` (`ObjectId[]`), `consentAcceptedAt`, `retentionDays`, `createdAt`, `updatedAt`.
    - Indexes: `{ tenantId: 1, ownerId: 1, createdAt: -1 }`, `{ state: 1 }`.
22. **`simulation_turns`**
    - Fields: `_id`, `tenantId`, `simulationId` (ref `simulations`), `turnNumber`, `phase`, `speakerRole` (`human`|`ai_judge`|`ai_prosecutor`|`ai_defense`|`ai_witness`), `content`, `isSimulated` (`true`), `citedSources` (`[{ sourceId, citationId, passage }]`), `unsupportedAssertions` (`string[]`), `aiGenerationId`, `createdAt`.
    - Indexes: `{ tenantId: 1, simulationId: 1, turnNumber: 1 }`.
23. **`simulation_reports`**
    - Fields: `_id`, `tenantId`, `simulationId` (unique ref `simulations`), `argumentSummaries`, `unansweredQuestions` (`string[]`), `unsupportedClaimsCount`, `practiceRecommendations` (`string[]`), `sourceReferences` (`object[]`), `limitationsNote`, `exportS3Key`, `createdAt`.

### F. Platform Operations, Billing & Audit
24. **`consultations`** — `tenantId`, `citizenId`, `lawyerId`, `caseId`, `scheduledAt`, `status`, `notes`, `createdAt`.
25. **`notifications`** — `tenantId`, `userId`, `type`, `title`, `body`, `readAt`, `link`, `createdAt`. Index: `{ userId: 1, readAt: 1, createdAt: -1 }`.
26. **`subscriptions`** — `tenantId`, `userId`, `planCode` (`free`|`citizen_pro`|`lawyer_pro`|`enterprise`), `status` (`active`|`past_due`|`cancelled`), `currentPeriodStart`, `currentPeriodEnd`, `usageCounters` (`{ aiQueries, ocrPages, simulations }`).
27. **`payments`** — `tenantId`, `subscriptionId`, `provider`, `providerPaymentId`, `amountInr`, `currency`, `status`, `createdAt`.
28. **`audit_logs`** *(Append-Only)* — `_id`, `tenantId`, `actorId`, `actorRole`, `action`, `resourceType`, `resourceId`, `status` (`success`|`denied`|`error`), `ipAddress`, `requestId`, `metadata` (non-confidential only), `timestamp`. Index: `{ tenantId: 1, timestamp: -1 }`, `{ actorId: 1, timestamp: -1 }`.
29. **`admin_settings`** — `_id`, `key` (unique), `value`, `updatedBy`, `updatedAt`.
