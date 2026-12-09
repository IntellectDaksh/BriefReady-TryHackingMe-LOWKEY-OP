# BriefReady — Scope-Lock Redliner & Dependency Auditor

**Team LOWKEY OP:** Daksh Agrawal (Team Leader) & Avni Yadav (Member)

BriefReady turns vague client project requests (chat/email) into an evidence-grounded, editable draft brief—separating **Confirmed** requirements (locked to verbatim quotes), **Unclear** wording (hedging/vagueness flagged), and **To be confirmed** decisions (including implied hidden dependencies).

## Core Architecture
- **Adversarial Extraction & Deterministic Span Gate** (`src/lib/briefready/spanVerifier.ts`): Every `Confirmed` requirement must pass exact substring/offset verification against the pasted text. Hedged claims (`maybe`, `probably`, `if possible`) are downgraded to `Unclear`; unverified quotes are blocked as `To be confirmed`.
- **Domain Dependency Graph** (`src/lib/briefready/dependencyGraph.ts`): Expands confirmed features (e.g., `online ordering`) into implied missing decisions (Payment Gateway, Menu Data Owner) and checks core brief dimensions (Pages, Content Owner, Deadline, Definition of Done).
- **Hybrid Audit + Offline Engine** (`src/lib/briefready/geminiExtractor.ts`, `deterministicEngine.ts`): Uses Gemini 2.5 Flash (when `GEMINI_API_KEY` is set) with automatic deterministic NLP fallback so the app works reliably out of the box.
- **Reply Merge Diff** (`src/lib/briefready/replyDiff.ts`): Paste a client's follow-up reply to resolve open `To be confirmed` blockers into `Confirmed`.

## Local Development & Tests
```bash
npm install
npm test
npm run dev
```

## Disclosures
Built with Next.js 15, React 19, TypeScript, Tailwind CSS v4, Zod, Lucide icons, and optional Google Gemini 2.5 Flash API. UI glass/sky palette inspired by [AdSnitch](https://github.com/IntellectDaksh/AdSnitch-CodeTitans-2026).
