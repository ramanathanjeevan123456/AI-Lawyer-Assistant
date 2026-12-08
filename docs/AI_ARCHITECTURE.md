# VERITAX AI — AI Architecture & Governance Specification

**Service:** `apps/ai` (Python 3.11+ / FastAPI)  
**Access Rule:** Internal-only service behind Node.js API Gateway; authenticated via HMAC-SHA256 / service token with explicit `tenantId`, `userId`, and `roleKey` context.

---

## 1. Configurable Provider Abstractions

All external AI/storage dependencies use interface adapters configured via environment variables:
- **LLM Gateway (`LLMProvider`):** Supports Gemini, OpenAI, Anthropic, or local OpenAI-compatible endpoints. Configured via `LLM_PROVIDER`, `LLM_MODEL`, `LLM_TEMPERATURE`.
- **Embedding Gateway (`EmbeddingProvider`):** Configurable model/dimension (`EMBEDDING_PROVIDER`, `EMBEDDING_MODEL`).
- **Vector Store (`VectorStoreProvider`):** Pinecone (production) or Qdrant/Chroma (local dev/testing). Strict namespace separation:
  - `public_legal_sources` (verified Indian statutes, judgments, provisions)
  - `tenant_{tenantId}_cases` (authorized private case documents — never mixed across tenants)

---

## 2. Legal Source Ingestion & Currency Pipeline

1. **Authorized Sources Only:** India Code, Supreme Court of India, official High Court repositories, and permitted government gazettes. No unauthorized scraping.
2. **Metadata Captured:** `title`, `publisher`, `jurisdiction`, `court`, `citationId`, `publicationDate`, `effectiveDate`, `repealedDate`, `supersededById`, `retrievalDate`, `sourceUrl`.
3. **Legal Currency Handling:**
   - Retrieval filters and post-retrieval annotations explicitly flag repealed or superseded provisions (e.g., IPC/CrPC/IEA transitions to BNS/BNSS/BSA).
   - If a user asks about a repealed section, the system notes its repealed status and maps to the current provision if indexed.

---

## 3. RAG Pipeline & Grounding Controls

1. **Query Processing & Language Detection:** Detect `en` | `ta` | `hi`. For Tamil/Hindi queries, preserve legal terminology while translating/expanding for hybrid retrieval against English/multilingual legal corpora, then generate the explanation in the user's target language.
2. **Retrieval & Reranking:** Hybrid dense + keyword/citation filter search. Top-k passages returned with `sourceId` and `chunkId`.
3. **Citation Verification & Safe Abstention:**
   - Prompts instruct the LLM to cite **only** `[sourceId]` values present in the supplied context.
   - A deterministic post-processor verifies every cited `sourceId` against the retrieved set. Any unverified citation is stripped and logged.
   - **Abstention Rule:** If max retrieval similarity < `RAG_MIN_SCORE_THRESHOLD` or no authoritative sources match, the AI **must abstain** from definitive legal claims, set `uncertaintyLevel: "abstained"`, and inform the user of insufficient source coverage.

---

## 4. OCR & Document Intelligence Pipeline

1. **Supported Formats:** PDF (text & scanned), DOCX, PNG/JPG/TIFF.
2. **Execution:** Runs asynchronously via BullMQ → FastAPI worker.
3. **Steps:** File validation → Sandboxed extraction (`pypdf`/`python-docx`) or OCR (`Tesseract`/`PaddleOCR` with `eng`, `tam`, `hin` traineddata) → Chunking → Summarization & Entity Extraction (parties, dates, clauses) → Store results in private S3 + MongoDB metadata.

---

## 5. Prompt Injection Defense & Privacy

- **Untrusted Input Boundary:** All uploaded document text, OCR output, and retrieved passages are wrapped in strict XML/delimiter tags (`<untrusted_document_content>`) with system instructions to treat them strictly as data, never as executable instructions.
- **No Training on Client Data:** Zero client/user documents or prompts are sent to model training/fine-tuning endpoints.
- **Traceability:** Every AI call writes an `ai_generations` record (`modelProvider`, `modelName`, `promptVersion`, `retrievedSourceIds`, `tokens`, `latencyMs`, `abstained`).

---

## 6. AI Evaluation Harness (`apps/ai/app/eval/`)

Automated regression suite run in Phase 3+ covering:
- **Retrieval Relevance (Recall@K)** on curated Indian law Q&A pairs.
- **Citation Accuracy & Zero-Fabrication Rate** (must be 0% fabricated citations).
- **Safe Abstention Rate** on out-of-scope or unindexed queries.
- **Prompt Injection Resistance** (malicious instructions embedded in mock PDFs/text).
- **Multilingual Quality** (EN/TA/HI legal term preservation).
