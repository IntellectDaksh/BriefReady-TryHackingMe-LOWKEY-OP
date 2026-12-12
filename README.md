# BriefReady — Scope-Lock Redliner & Dependency Auditor

> **Live App:** https://briefready-seven-gules.vercel.app  
> **Team:** **LOWKEY OP** — Daksh Agrawal (Team Leader) & Avni Yadav (Member)  
> **Track:** BriefReady Project Brief Review (Round 2: The Build)

BriefReady turns vague, informal client project requests (WhatsApp, Slack, email) into an **evidence-grounded, editable draft brief**. Every confirmed requirement is locked to a verbatim quote from the client's message; vague wording and missing decisions stay explicitly flagged as **To be confirmed**—never silently invented.

---

## 30-Second Judge Walkthrough

1. Open **https://briefready-seven-gules.vercel.app** (no login or setup required).
2. Click any sample preset (**Bakery Website**, **SaaS MVP Dashboard**, **Agency Redesign**) or paste any messy client message and click **Review Brief**.
3. **Left Pane (Original Client Request):** Inspect inline highlighted phrases (`Confirmed` in green, `Unclear` in amber). Click any highlight to inspect its risk reason.
4. **Right Pane (Editable Brief & Checklist):**
   - Filter by `All`, `Confirmed`, `Unclear`, or `To be confirmed`.
   - Edit any title/detail inline, toggle checkboxes, change statuses, or add custom items.
   - Click any `"quote"` chip to pulse the exact source phrase in the left pane.
5. **Copy & Merge:** Click **Copy Brief** or **Copy Questions** to send to the client. Paste a client's reply into **Client Reply Merge** (e.g. `5 pages. Launch by Friday using Stripe.`) to auto-resolve open blockers.

---

## Why BriefReady Beats a Standard AI Chat

| Standard AI Prompt | BriefReady |
| :--- | :--- |
| Silently invents unstated pages, deadlines, and tech stacks | **Zero-Hallucination Span Gate** blocks unquoted claims from `Confirmed` |
| Misses hedging (`"maybe"`, `"if possible"`) and design buzzwords (`"new age"`, `"immersive"`) | **Adversarial Skeptic + Lexicon** flags subjective, temporal, and hedged phrases inline |
| Stops at a static checklist | **Domain Dependency Graph** surfaces hidden implied work (e.g. payment gateway, custom graphics ownership, shared vs. bespoke page templates) |
| Requires starting over when the client replies | **Client Reply Merge (v1 -> v2 Diff)** resolves open blockers with new reply quotes |

---

## Completed Features (Round 2)

- **Side-by-Side Provenance Redliner:** Original request remains visible with clickable inline phrase highlights synced bidirectionally with the brief.
- **Deterministic Span Alignment & Verifier (`spanVerifier.ts`):** Computes true `[start, end]` offsets; rejects paraphrased or unverified quotes from `Confirmed` status.
- **Designer & Scope Vagueness Lexicon (`lexicon.ts`):** Flags subjective aesthetic/motion terms (`modern`, `new age`, `techy`, `immersive`, `fun`, `user friendly`), temporal vagueness (`quickly`, `ASAP`), and open-ended lists (`etc`).
- **Domain Dependency & Gap Engine (`dependencyGraph.ts`):** Automatically detects missing core dimensions (Exact Sitemap, Brand/Copy Owner, Launch Date, Deliverable Format, Definition of Done) and implied technical/design dependencies (Payment Gateway, Custom Graphics Source, Motion Tier, Shared vs. Bespoke Page Layouts).
- **Inline-Editable Brief, Checklist & Client Questions (`BriefEditorPane.tsx`):** Full inline editing, status switching, custom item creation, and 1-click Markdown/plain-text copy.
- **Client Reply Merge (`replyDiff.ts`):** Parses follow-up client replies to flip resolved `To be confirmed` items to `Confirmed`.
- **Resilient Hybrid Backend (`/api/audit`):** Uses Google Gemini 2.5 Flash (when `GEMINI_API_KEY` is configured) with automatic deterministic NLP fallback so the deployed app works reliably without external key dependencies.

---

## Architecture & Tech Stack

- **Framework:** Next.js 15 (App Router, TypeScript), React 19
- **Styling:** Tailwind CSS v4 (Ghost/Ice sky-glass UI inspired by [AdSnitch](https://github.com/IntellectDaksh/AdSnitch-CodeTitans-2026))
- **Validation & AI:** Zod runtime schemas + optional Gemini 2.5 Flash REST integration + deterministic TypeScript NLP/Dependency engine
- **Persistence:** Stateless server + browser `localStorage` (zero server-side PII retention)
- **Testing:** `tests/briefready.test.ts` (unit & integration tests for span verification, lexicon, dependency graph, reply diff, and real-world marketing agency briefs)

---

## Three Planned Improvements for Round 3

1. **Shareable 1-Click Client Decision Link:** Generate a read-only micro-poll link so clients can tap A/B/C answers directly and auto-update the freelancer's brief.
2. **Domain-Specific Audit Profiles:** Toggleable rulebooks tailored for Web/App Dev, UI/UX & Branding, and Content/Marketing briefs.
3. **Timestamped Scope Receipt PDF Export:** Export a finalized, client-confirmed brief into a clean, signable Scope Receipt PDF.

---

## Local Development & Tests

```bash
npm install
npm test
npm run dev
```

---

## Team & Disclosures

- **Daksh Agrawal** — Team Leader (Full-Stack & AI Architecture) — `Agrawaldaksh008@gmail.com`
- **Avni Yadav** — Member (QA, Testing, User Research & Documentation) — `yadavavni341@gmail.com`

**Disclosures:** Built with Next.js, React, TypeScript, Tailwind CSS, Zod, Lucide icons, and optional Google Gemini 2.5 Flash API. Sky-glass visual palette inspired by [AdSnitch](https://github.com/IntellectDaksh/AdSnitch-CodeTitans-2026).
