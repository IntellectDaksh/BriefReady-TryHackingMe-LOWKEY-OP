# Lockinn — Evidence-Grounded SOW & Scope-Lock Auditor

> **Round 3 Finalist Build • Team LOWKEY OP**  
> **Live App:** [briefready-seven-gules.vercel.app](https://briefready-seven-gules.vercel.app) · **Workbench:** [/app](https://briefready-seven-gules.vercel.app/app) · **Sign In:** [/login](https://briefready-seven-gules.vercel.app/login)  
> **Judge Demo Access:** `judge@lockinn.dev` / `Lockinn2026!` *(or click **Try Now** — zero login wall)*

---

## What Lockinn Solves
Freelancers and small creative teams receive vague requests like *"Build a modern website quickly"* or *"Need a bold logo ASAP"*. Generic AI tools silently invent missing page counts, tech stacks, and deadlines—leaving teams eating unpaid scope creep.

**Lockinn** separates what the client **actually confirmed** (anchored to exact character-offset quotes) from **unclear buzzwords** and **missing decisions**, generates copy-ready client questions, and locks a quote-ready Statement of Work (SOW).

---

## Round 3 Improvements Delivered

1. **Persistent Multi-Tenant Project Rooms, Auth & SHA-256 Sign-Off Audit Trail**
   - Google OAuth + Email/Password authentication via Supabase (`src/app/login`, `src/app/auth/callback`).
   - Isolated `briefready_*` PostgreSQL schema with `CHECK` constraints, `updated_at` triggers, and RLS (`supabase/migrations/20261215_briefready_init.sql`).
   - Shareable client intake rooms (`/intake/[id]`) with direct answer submission and cryptographic SHA-256 SOW sign-off receipts (`/api/rooms/[id]/signoff`).

2. **Calibrated Effort Learning & Custom Studio Lexicon Engine**
   - Log actual hours spent vs. estimated hours per discipline to calibrate future quote multipliers (`src/lib/briefready/studioProfile.ts`, `/api/studio`).
   - Save custom studio red-flag phrases and default Out-of-Scope exclusions (`StudioRulesModal.tsx`).

3. **Structured Brief-to-Task & Contract Export Bridges**
   - One-click `Export ↓` menu (`src/lib/briefready/taskBridges.ts`) exporting verified deliverables, Acceptance Criteria, Out-of-Scope Shields, and 40/30/30 milestones to:
     - **SOW PDF** (`jsPDF` programmatic multi-section download)
     - **Linear** (JSON issue/sub-issue tree)
     - **Jira** (CSV import)
     - **Notion** (Markdown spec)
     - **Contract Packet** (Markdown with SHA-256 verification block)

---

## Core Product Highlights

- **Multi-Modal Input:** Paste text/WhatsApp threads, upload **PDFs** (`pdfjs-dist`), drop **screenshots** for local OCR (`tesseract.js`), or speak via **Live Voice Mic** (Web Speech API) with Hinglish/voice-filler cleanup.
- **1-Click AI `Improve` (`/api/improve`):** Rewrites messy client notes into clean English without inventing new scope.
- **5 Creative Disciplines:** Auto-detects and switches rules across *Web & App*, *Branding & Design*, *Video & Motion*, *Copywriting & Content*, and *General Creative*.
- **4-Tab Workbench:** `Overview` (redlined source + Confirmed vs. Top Blockers), `Checklist` (2-column inline editor + Bento brief grid), `Questions` (Email / WhatsApp / Slack live preview + enlarged edit modal), and `Quote & Milestones`.
- **Day Sky & Starry Night Themes:** Smooth circular-wipe theme switcher across `/`, `/login`, and `/app`.

---

## Tech Stack
- **Framework:** Next.js 15 (App Router), React 19, TypeScript 5.8, Tailwind CSS v4
- **Backend & Auth:** Supabase (PostgreSQL, Auth / Google OAuth, RLS), Zod 3.25
- **Client Engines:** `pdfjs-dist`, `tesseract.js`, `jspdf`, Web Speech API
- **Deployment:** Vercel

---

## Verification
```bash
npm test   # Unit tests + 221/221 cross-domain & red-team benchmark + Round 3 tests
npm run build
```

---

## Team LOWKEY OP
- **Daksh Agrawal** (Team Leader) — `Agrawaldaksh008@gmail.com`
- **Avni Yadav** (Member) — `yadavavni341@gmail.com`
