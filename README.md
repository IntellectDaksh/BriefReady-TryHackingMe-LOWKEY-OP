# Lockinn — Span-Verified Client Brief Auditor & Scope-Lock Workbench

**Live App:** [https://lockinn-app.vercel.app](https://lockinn-app.vercel.app)  
**Repository:** [https://github.com/IntellectDaksh/lockinn-TryHackingMe-2026](https://github.com/IntellectDaksh/lockinn-TryHackingMe-2026)  
**Judge Demo Access:** Click **Sign in** &rarr; **Open Judge Demo Workspace (No Login Needed)** (or use `judge@Lockinn.dev` / `Lockinn2026!`)

Lockinn stops scope creep before work begins. Paste any messy client email, WhatsApp thread, PDF, screenshot (OCR), or live voice dictation. Lockinn anchors every confirmed requirement to an exact client quote span, flags vague buzzwords and missing decisions, generates copy-ready follow-up questions or a PIN/expiry-protected `/intake/[id]` link, builds multi-currency 40/30/30 milestone quotes, and locks a SHA-256 signed Statement of Work (SOW) PDF.

---

## Live Screenshots

| Home (Day Sky) | Home (Starry Night) |
|---|---|
| ![Lockinn Home Light](docs/screenshots/home-light.png) | ![Lockinn Home Dark](docs/screenshots/home-dark.png) |

| Audited Workbench (`/app`) |
|---|
| ![Lockinn Audited Workbench](docs/screenshots/workbench-audited.png) |

---

## Technical Architecture & Security

```mermaid
flowchart LR
  U[Client / Freelancer Browser] -->|Next.js App Router| UI["/ Home, /login, /app, /intake/[id]"]
  UI -->|Bearer JWT + Rate-Limited JSON| API["Next.js API Routes (/api/*)"]
  API -->|Strict Span Verifier| ENG["Hybrid Audit Engine\n(Gemini 2.5 Flash + Deterministic Lexicon)"]
  API -->|Service Role + Verified JWT| SB[(Supabase PostgreSQL + RLS)]
  UI -->|Browser OAuth / Email Auth| SBA[Supabase Auth]
  UI -->|Client-Side Export| EXP["SOW PDF (jsPDF), Linear JSON,\nJira CSV, Notion MD, Contract Packet"]
```

### Core Backend & Security Layers
- **Hybrid Audit & Span Verification (`src/lib/briefready/geminiExtractor.ts`, `deterministicEngine.ts`, `spanVerifier.ts`)**: Runs Gemini 2.5 Flash with strict zero-invention system rules and verifies every confirmed item against exact character spans (`[start, end]`) in the raw client brief, falling back seamlessly to the deterministic engine on timeout or rate limit.
- **Hardened Vague-Term & Slang Lexicon (`src/lib/briefready/lexicon.ts`)**: Detects 100+ vague, temporal, hedging, and modern creator/Gen-Z terms (`modern`, `ASAP`, `pookified`, `brainrot`, `sense of humor`, `comic timing`, `meme references`, `not dated`, etc.).
- **Authenticated API & Ownership Checks (`src/lib/supabase/server.ts`, `src/app/api/rooms/`, `src/app/api/studio/`)**: Verifies Supabase Bearer JWTs via `getVerifiedUserId(req)` before deriving `owner_id`, enforces slug ownership checks (`403 Forbidden` on unauthorized overwrites), and uses cryptographic `crypto.randomUUID()` anonymous tokens.
- **Database Row-Level Security (`supabase/security_hardening.sql`)**: Enforces `auth.uid() = owner_id` RLS policies on `briefready_project_rooms`, `briefready_studio_profiles`, and `briefready_effort_actuals`.
- **Rate Limiting & HTTP Security (`src/lib/rateLimit.ts`, `next.config.ts`)**: Sliding-window IP rate limiter (`35 req/min`, HTTP `429`) on `/api/audit` and `/api/improve`, plus `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, and `Strict-Transport-Security`.

### API Endpoints
| Endpoint | Method | Purpose |
|---|---|---|
| `/api/audit` | `POST` | Runs hybrid Gemini + deterministic span-verified brief audit (`maxDuration = 25`, rate-limited) |
| `/api/improve` | `POST` | Non-inventive grammar/Hinglish brief cleanup (`maxDuration = 25`, rate-limited) |
| `/api/rooms` | `GET`, `POST` | Lists or upserts persistent project rooms with verified JWT / owner-token guard |
| `/api/rooms/[id]` | `GET` | Fetches room metadata, audit JSON, and client sign-off status for `/intake/[id]` |
| `/api/rooms/[id]/intake` | `POST` | Submits client answers from `/intake/[id]` and merges resolved blockers |
| `/api/rooms/[id]/signoff` | `POST` | Records immutable SHA-256 SOW snapshot hash and client sign-off |
| `/api/studio` | `GET`, `POST` | Loads or saves Studio Rules, custom lexicon, exclusions, and effort calibration actuals |

---

## Complete Feature List
- **Multi-Modal Ingest**: Paste raw emails/chats, upload PDFs/DOCX, run Tesseract OCR on screenshots, or dictate live via Web Speech Voice Mic with Hinglish/filler cleanup.
- **1-Click AI Improve**: Cleans grammar and shorthand (`ASAP`, `w/`, Hinglish) without inventing new scope.
- **WhatsApp / Email Thread Speaker Filter**: Automatically filters out freelancer/studio replies (`[10:42 AM, Me]:`) and tracks superseded mid-thread decisions.
- **Span-Verified Redline Inspector**: Click any highlighted phrase (`All | Confirmed | Unclear`) to inspect exact quote provenance or jump to checklist resolution.
- **Split-View Redline + Checklist Mode**: Optional wide-screen toggle (`Split View`) showing Original Request and interactive Checklist side-by-side.
- **Readiness Ring Gauge & Breakdown**: Live `% Ready` ring gauge and category progress bars (`Deliverables`, `Features`, `Timeline`, `Constraints`, `Ownership`).
- **Prioritised Client Questions + Tone Switcher**: Filter by `P1 Blocker | P2 Scope | P3 Nice-to-Have`, switch tone (`Friendly | Formal | Firm`), format for `Email | WhatsApp | Slack`, or edit in a focused modal.
- **Shareable Client Intake Room (`/intake/[id]`)**: Send a read-only link with optional **7-day expiry** and **4-digit PIN** so clients answer missing questions directly.
- **Multi-Currency Quote & Milestones**: Instant `USD | INR | EUR | GBP | AUD` conversion, `Discovery / Build / Revisions / Buffer` stacked bar, 40/30/30 milestone split, and **Revision Cap Calculator**.
- **Live Scope Creep Detector**: Paste mid-project client asks to flag out-of-scope additions with estimated extra hours and cost.
- **Studio Rules & Effort Calibration**: Custom studio hourly rate, custom vague-word rules, default exclusions, historical `estimatedHours` vs `actualHours` calibration, and **Custom SOW Logo Upload**.
- **SHA-256 SOW Lock & Task Bridges**: Export branded SOW PDF (with optional IP ownership, late-fee, and kill-fee clauses), Linear JSON, Jira CSV, Notion Markdown, and Contract Packet Markdown.

---

## Three Round 2 &rarr; Round 3 Improvements Delivered
1. **Persistent Project Rooms & Shareable Client Intake (`/intake/[id]`)**: Implemented Supabase-backed rooms (`/api/rooms`), direct client intake submission (`/api/rooms/[id]/intake`), plus 7-day expiry and 4-digit PIN protection.
2. **SHA-256 Cryptographic SOW Lock & Client Sign-Off**: Implemented `computeSowSha256` (`src/lib/briefready/roomCrypto.ts`) and `/api/rooms/[id]/signoff` storing verifiable SHA-256 snapshot hashes and client sign-off records.
3. **Studio Lexicon, Custom Exclusions & Effort Calibration Loop**: Implemented `StudioRulesModal.tsx` and `/api/studio` persisting custom vague-word scanners, default exclusions, studio logo branding, and historical effort calibration multipliers (`computeCalibratedFactor`).

---

## Testing
- **Deterministic Core & Integration Suite (`tests/briefready.test.ts`)**: Verifies span verification, 5-discipline detection, reply merge diffing, thread cancellation parsing, and change-order generation.
- **Round 3 Hardening Matrix (`tests/round3.test.ts` — 544 Verified Assertions)**: Stress-tests 45 vague/Gen-Z/slang terms (`pookified`, `brainrot`, `comic timing`, etc.), 5 currencies, 30 discipline/hour revision-cap combinations, 9 scope-creep ask categories, 20 PIN/expiry intake payloads, 12 WhatsApp speaker-filter threads, SHA-256 hashing, and all 4 export bridges.
- **Production Build Check**: `npm run build` compiles all 15 Next.js App Router pages and API routes cleanly with zero TypeScript errors.

---

## Local Setup (Clone & Run)

```bash
git clone https://github.com/IntellectDaksh/lockinn-TryHackingMe-2026.git
cd lockinn-TryHackingMe-2026
npm install
```

Create `.env.local`:
```env
GEMINI_API_KEY=your_gemini_api_key
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

Run tests, build, and start locally:
```bash
npx tsx tests/briefready.test.ts
npx tsx tests/round3.test.ts
npm run dev
```

*(Apply `supabase/security_hardening.sql` in the Supabase SQL Editor to enable strict RLS policies on your project tables.)*

---

## Product Roadmap
1. **Q1 — Distributed Caching & Auth**: Move rate limiting and audit caching to Upstash Redis across edge/serverless nodes; add magic-link client verification on `/intake/[id]`.
2. **Q2 — Native Integrations**: Direct OAuth push to Linear, Jira, Notion, and Slack webhooks when a room transitions to `locked`.
3. **Q3 — Stripe Deposit Link**: Auto-generate a 40% Kickoff Deposit Stripe Checkout link directly inside the signed `/intake/[id]` receipt.
4. **Q4 — Agency Team Workspaces**: Shared studio lexicon, multi-seat approval workflows, and historical margin analytics across projects.
