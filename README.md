# Lockinn — Quote-Verified Client Brief Auditor & Scope-Lock Workbench

**Live App:** [https://lockinn-app.vercel.app](https://lockinn-app.vercel.app)  
**Interactive Overview & Architecture:** [https://lockinn-app.vercel.app/about](https://lockinn-app.vercel.app/about)  
**Repository:** [https://github.com/IntellectDaksh/lockinn-TryHackingMe-2026](https://github.com/IntellectDaksh/lockinn-TryHackingMe-2026)  
**Judge Demo Access:** Click **Sign in** &rarr; **Open Judge Demo Workspace (No Login Needed)** (or use `judge@Lockinn.dev` / `Lockinn2026!`)

Lockinn stops scope creep before work begins. Paste messy emails, WhatsApp threads, Hindi or Hinglish voice notes, PDFs, OCR screenshots, or record live Discord/Meet/Zoom calls directly in the browser. Lockinn pins every confirmed deliverable to exact client quote spans, runs a sequential 3-agent AI council debate (`Extractor`, `Skeptic`, `Judge`), blocks contradictory budgets with a Multi-Turn Conflict Hold, builds multi-currency 40/30/30 milestone quotes, and locks a studio-branded Statement of Work (SOW) PDF with an immutable SHA-256 hash.

---

## Key Numbers (Verified in Repository)

| Metric | Value | Source |
|---|---|---|
| Deterministic lexicon trigger entries | **146** | `src/lib/briefready/lexicon.ts` |
| Benchmark brief scenarios | **221** | `tests/benchmark_library.ts` |
| TypeScript engine modules | **22** | `src/lib/briefready/*.ts` |
| Serverless API routes | **8** | `src/app/api/**/route.ts` |
| Verified test assertions | **544** | `tests/briefready.test.ts` + `tests/round3.test.ts` |

---

## Live Screenshots

| Home (Day Sky) | Home (Starry Night) |
|---|---|
| ![Lockinn Home Light](docs/screenshots/home-light.png) | ![Lockinn Home Dark](docs/screenshots/home-dark.png) |

| Audited Workbench (`/app`) | Interactive Overview (`/about`) |
|---|---|
| ![Lockinn Audited Workbench](docs/screenshots/workbench-audited.png) | ![Lockinn About Overview](docs/screenshots/about-hero.png) |

| Live 6-Column System Architecture Mesh (`/about#architecture`) |
|---|
| ![Lockinn System Architecture Mesh](docs/screenshots/about-architecture.png) |

---

## Technical Architecture & Security

```mermaid
flowchart TB
  subgraph L1["01 / Ingress & Multi-Channel Intake Hub"]
    IN_CHAT["WhatsApp / Email Threads\n(threadParser.ts)"]
    IN_MIC["Voice Dictation\n(useVoiceDictation.ts)"]
    IN_CALL["Live Call WebM Blobs\n(Record Call Tab Audio)"]
    IN_FILE["PDF / DOCX / TXT Parser\n(fileExtractors.ts)"]
    IN_HI["Hindi / Hinglish Cleaner\n(transcriptCleaner.ts)"]
    IN_OCR["Tesseract OCR\n(Screenshot Brief Reader)"]
  end

  subgraph L2["02 / Next.js 15 Edge Router & API Gateway"]
    GW_JWT["JWT Bearer Verifier\n(getVerifiedUserId)"]
    GW_RL["Sliding-Window Rate Limiter\n(rateLimit.ts · 35 req/min)"]
    GW_OWN["Owner Access Guard\n(403 Forbidden on Mismatch)"]
    GW_HDR["HTTP Security Headers\n(next.config.ts · HSTS / XFO / CSP)"]
    GW_RT["Route Dispatcher\n(8 App Router Endpoints)"]
  end

  subgraph L3["03 / Hybrid AI Reasoning Core"]
    AI_GEM["Gemini 2.5 Flash Extractor\n(geminiExtractor.ts)"]
    AI_DET["Deterministic Rule Engine\n(deterministicEngine.ts)"]
    AI_LEX["146-Term Lexicon\n(lexicon.ts · Slang & Hinglish)"]
    AI_SHD["Scope Shield Rules\n(scopeShield.ts)"]
    AI_DEP["Dependency Graph\n(dependencyGraph.ts)"]
    AI_EFF["Effort Estimator\n(effortEstimator.ts)"]
  end

  subgraph L4["04 / 3-Agent Council & Span Verification Mesh"]
    AG_EXT["Extractor Agent\n(councilEngine.ts · Verbatim Facts)"]
    AG_SKP["Skeptic Agent\n(councilEngine.ts · Risks & KYC)"]
    AG_JDG["Judge Agent\n(councilEngine.ts · Quote Verdict)"]
    VER_SPN["Exact Span Matcher\n(spanVerifier.ts · [start, end])"]
    VER_OPT["Option Suggestions\n(suggestedOptions.ts)"]
    VER_DIF["Reply Version Diff\n(replyDiff.ts · v1 vs v2)"]
  end

  subgraph L5["05 / Conflict Hold & Safety Gate"]
    CF_CLASH["Multi-Turn Clash Detector\n(e.g. $500 vs $300)"]
    CF_EDIT["Superseded Edit Tracker\n(Mid-Thread Updates)"]
    CF_PIN["PIN & 7-Day Expiry Lock\n(intakeCodec.ts)"]
    CF_CHG["Change-Order Shield\n(changeOrder.ts)"]
    CF_HUM["Human Approval Gate\n(Nothing Auto-Sent)"]
  end

  subgraph L6["06 / Persistence, Cryptography & Export Layer"]
    DB_PG[("Supabase PostgreSQL\nProject Rooms & Studio Profiles")]
    DB_RLS["Row Level Security (RLS)\n(supabase/security_hardening.sql)"]
    CR_SHA["SHA-256 Sign-Off Ledger\n(roomCrypto.ts)"]
    EX_PDF["Branded SOW PDF Compiler\n(exportSowPdf.ts · jsPDF)"]
    EX_FX["Multi-Currency Converter\n(currency.ts · USD/INR/EUR/GBP/AUD)"]
    EX_BR["Task Bridges & Exports\n(taskBridges.ts · Linear/Jira/Notion/Word/JSON)"]
  end

  %% Ingress -> API Gateway
  IN_CALL -->|POST /api/transcribe| GW_JWT
  IN_CHAT --> GW_JWT
  IN_MIC --> IN_HI --> GW_JWT
  IN_FILE --> GW_JWT
  IN_OCR --> GW_JWT

  %% Gateway Pipeline
  GW_JWT --> GW_RL --> GW_OWN --> GW_HDR --> GW_RT

  %% Gateway -> Hybrid Engine
  GW_RT -->|POST /api/audit| AI_GEM
  GW_RT -->|POST /api/audit| AI_DET
  GW_RT -->|POST /api/improve| AI_GEM
  AI_DET --> AI_LEX --> AI_SHD --> AI_DEP --> AI_EFF
  AI_GEM -.->|Timeout / Quota Fallback| AI_DET

  %% Hybrid Engine -> Council & Verification
  AI_GEM --> AG_EXT
  AI_EFF --> AG_EXT
  AG_EXT --> AG_SKP --> AG_JDG --> VER_SPN
  VER_SPN --> VER_OPT
  VER_SPN --> VER_DIF

  %% Verification -> Safety Gate
  VER_SPN --> CF_CLASH --> CF_EDIT --> CF_PIN --> CF_CHG --> CF_HUM

  %% Safety Gate -> Persistence & Exports
  CF_HUM -->|GET/POST /api/rooms| DB_PG
  CF_HUM -->|POST /api/rooms/:id/signoff| CR_SHA
  CR_SHA --> DB_PG
  DB_PG --- DB_RLS
  CF_HUM --> EX_PDF
  CF_HUM --> EX_FX
  CF_HUM --> EX_BR

  %% Feedback Return Loop
  CF_PIN -.->|Client Replies via /api/rooms/:id/intake| IN_CHAT
```

### API Endpoints (All 8 Production Routes)

| Endpoint | Method | Purpose |
|---|---|---|
| `/api/audit` | `POST` | Runs hybrid Gemini 2.5 Flash + 146-term deterministic audit, span verification, and 3-agent council (`maxDuration = 25`, rate-limited) |
| `/api/improve` | `POST` | Non-inventive grammar and Hinglish clarity cleanup without adding new scope (`maxDuration = 25`, rate-limited) |
| `/api/transcribe` | `POST` | Server-side Gemini audio transcription for recorded WebM call blobs from Discord, Meet, or Zoom |
| `/api/studio` | `GET`, `POST` | Loads or saves Studio Settings (default hourly rate, effort accuracy, custom words, PDF exclusions, studio logo) |
| `/api/rooms` | `GET`, `POST` | Lists or upserts JWT-authenticated, RLS-isolated project rooms with owner-token guard |
| `/api/rooms/[id]` | `GET`, `PATCH`, `DELETE` | Fetches, updates, or deletes an owner-verified project room and revision history |
| `/api/rooms/[id]/intake` | `GET`, `POST` | Serves PIN- and expiry-gated `/intake/[id]` client links and merges resolved answers back |
| `/api/rooms/[id]/signoff` | `POST` | Records immutable SHA-256 SOW snapshot hash and client sign-off receipt |

### Security Controls
- **JWT Verification & Ownership Guard (`src/lib/supabase/server.ts`)**: Verifies Supabase Bearer JWTs via `getVerifiedUserId(req)` before deriving `owner_id`, returns `403 Forbidden` on unauthorized overwrites, and uses `crypto.randomUUID()` anonymous tokens.
- **Database Row-Level Security (`supabase/security_hardening.sql`)**: Enforces `auth.uid() = owner_id` RLS policies across `briefready_project_rooms`, `briefready_studio_profiles`, and `briefready_effort_actuals`.
- **Rate Limiting & HTTP Headers (`src/lib/rateLimit.ts`, `next.config.ts`)**: Sliding-window IP rate limiter (`35 req/min`, HTTP `429`) on `/api/audit` and `/api/improve`, plus `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, and `Strict-Transport-Security`.

---

## Complete Feature List
- **Multi-Modal Ingest & Live Call Capture**: Paste emails/chats (up to 50,000 chars), upload PDFs/DOCX/TXT, run Tesseract OCR on screenshots, dictate live via Web Speech Voice Mic (with 5-bar waveform), or hit **Record Call** to transcribe Discord/Meet/Zoom WebM blobs server-side via Gemini.
- **Hindi & Hinglish Normalization**: Cleans Devanagari Hindi, Hinglish phrasing, and voice fillers before auditing.
- **1-Click AI Improve**: Tightens grammar and shorthand without inventing unstated scope.
- **WhatsApp / Email Thread Speaker Filter**: Strips freelancer replies (`[10:42 AM, Me]:`) and detects superseded mid-thread decisions.
- **3-Agent AI Council Debate (`Extractor`, `Skeptic`, `Judge`)**: Challenges unverified claims, slang, and missing KYC/payment compliance before issuing the Safe-to-Quote verdict.
- **Span-Verified Redline Inspector & Split-View**: Click highlighted phrases (`All | Confirmed | Unclear`) to inspect exact character-span provenance side-by-side with the interactive Checklist.
- **Multi-Turn Conflict Hold**: Blocks `/intake/[id]` link sharing whenever contradictory budgets or deadlines appear across turns.
- **Prioritised Client Questions + Tone Switcher**: Filter `P1 Blocker | P2 Scope | P3 Nice-to-Have`, toggle `Friendly | Formal | Firm`, copy for `WhatsApp | Slack | Email`, or open direct Gmail/`mailto:` drafts.
- **Shareable Client Intake Room (`/intake/[id]`)**: Read-only link with optional **7-day expiry** and **4-digit PIN** protection.
- **Multi-Currency Quote & Scope Protection**: Live `USD | INR | EUR | GBP | AUD` toggle, `Discovery / Build / Revisions / Buffer` stacked bar, 40/30/30 milestones, **Revision Cap Calculator**, and **Live Scope Creep Detector**.
- **Studio Settings**: Editable default hourly rate (`$/hr`), historical `estimatedHours` vs `actualHours` Quote Accuracy calibration, 1-click preset flagged words & PDF exclusions, and **Custom SOW Logo Upload**.
- **SHA-256 SOW Lock & 7 Export Formats**: Branded SOW PDF (with IP ownership, late-fee, and kill-fee clauses), Validated JSON (`.json`), Word (`.doc`), Linear JSON, Jira CSV, Notion Markdown, and Contract Packet Markdown.
- **Interactive Judge Bio (`/about`)**: Frosted-glass overview matching the Workbench's `.workbench-surface` theme with live glowing SVG flow linkages, dense 6-column System Architecture Mesh, verified dataset bars, and scroll-reveal animations.

---

## Three Round 2 &rarr; Round 3 Improvements Delivered
1. **Persistent Project Rooms & Shareable Client Intake (`/intake/[id]`)**: Supabase-backed rooms (`/api/rooms`), direct client intake submission (`/api/rooms/[id]/intake`), plus 7-day expiry and 4-digit PIN protection.
2. **SHA-256 Cryptographic SOW Lock & Client Sign-Off**: `computeSowSha256` (`src/lib/briefready/roomCrypto.ts`) and `/api/rooms/[id]/signoff` storing verifiable SHA-256 snapshot hashes and sign-off records.
3. **Studio Settings, Custom Exclusions & Quote Accuracy Loop**: `StudioRulesModal.tsx` and `/api/studio` persisting default hourly rate, custom vague-word scanners, default PDF exclusions, studio logo branding, and historical effort calibration multipliers (`computeCalibratedFactor`).

---

## Testing
- **Core Integration Suite (`tests/briefready.test.ts`)**: Span verification, 5-discipline detection, reply merge diffing, thread cancellation parsing, and change-order generation.
- **Hardening Matrix (`tests/round3.test.ts` — 544 Verified Assertions)**: Stress-tests 146 lexicon terms (including Gen-Z slang like `pookified`, `brainrot`, `comic timing`), 221 benchmark briefs (including Payment App & KYC), 5 currencies, 30 revision-cap combinations, 9 scope-creep categories, 20 PIN/expiry intake payloads, 12 WhatsApp speaker-filter threads, SHA-256 hashing, and export bridges.
- **Production Build Check**: `npm run build` compiles all Next.js App Router pages and API routes cleanly with zero TypeScript errors.

---

## Product Roadmap
1. **Q1 — Distributed Caching & Auth**: Move rate limiting and audit caching to Upstash Redis across edge/serverless nodes; add magic-link client verification on `/intake/[id]`.
2. **Q2 — Native Integrations**: Direct OAuth push to Linear, Jira, Notion, and Slack webhooks when a room transitions to `locked`.
3. **Q3 — Stripe Deposit Link**: Auto-generate a 40% Kickoff Deposit Stripe Checkout link directly inside the signed `/intake/[id]` receipt.
4. **Q4 — Agency Team Workspaces**: Shared studio lexicon, multi-seat approval workflows, and historical margin analytics across projects.
