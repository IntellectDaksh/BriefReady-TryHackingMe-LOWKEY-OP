import type { BriefItem, ClientQuestion, RequirementCategory } from "./types";

interface DependencyRule {
  trigger: RegExp;
  triggerLabel: string;
  impliedItems: Array<{
    category: RequirementCategory;
    title: string;
    detail: string;
    question: string;
    options: string[];
    priority: 1 | 2 | 3;
  }>;
}

const DEPENDENCY_RULES: DependencyRule[] = [
  {
    trigger: /\b(online\s+order(?:ing|s)?|e-?commerce|checkout|cart|shop|store|payments?|stripe|razorpay)\b/i,
    triggerLabel: "Online Ordering / E-Commerce",
    impliedItems: [
      {
        category: "feature",
        title: "Payment Gateway & Order Flow",
        detail: "To be confirmed — online ordering implies payment processing or manual order handoff.",
        question: "For online ordering, how should customers pay and place orders?",
        options: [
          "A) Simple order form / WhatsApp checkout (no payment gateway, faster v1)",
          "B) Full Stripe / Razorpay checkout with automated receipts",
          "C) Cash on delivery / pay at pickup only",
        ],
        priority: 1,
      },
      {
        category: "responsibility",
        title: "Product / Menu Data & Pricing Owner",
        detail: "To be confirmed — who supplies product names, prices, variants, and photos.",
        question: "Who will provide the product/menu list, prices, and photos?",
        options: [
          "A) Client provides spreadsheet + photos before build starts",
          "B) Builder imports from existing menu/PDF",
        ],
        priority: 2,
      },
    ],
  },
  {
    trigger: /\b(login|auth|sign\s*in|account|dashboard|portal|member|profile)\b/i,
    triggerLabel: "User Accounts / Portal",
    impliedItems: [
      {
        category: "feature",
        title: "Authentication Method & Roles",
        detail: "To be confirmed — login method (email/magic link/OAuth) and user roles not specified.",
        question: "How should users sign in and what roles exist?",
        options: [
          "A) Email + password / magic link for standard users only",
          "B) Google OAuth + separate Admin role",
        ],
        priority: 1,
      },
    ],
  },
  {
    trigger: /\b(booking|appointment|schedule|reservation|calendar|slot)\b/i,
    triggerLabel: "Booking / Scheduling",
    impliedItems: [
      {
        category: "feature",
        title: "Booking Sync & Confirmation Rules",
        detail: "To be confirmed — calendar integration (Calendly/Google) and cancellation rules.",
        question: "How should bookings be managed?",
        options: [
          "A) Embed existing Calendly / Cal.com link",
          "B) Custom slot picker + email confirmation",
        ],
        priority: 1,
      },
    ],
  },
  {
    trigger: /\b(blog|cms|news|articles?|editable|update\s+content)\b/i,
    triggerLabel: "Content Management",
    impliedItems: [
      {
        category: "constraint",
        title: "CMS / Self-Editing Requirement",
        detail: "To be confirmed — whether client needs an admin CMS to edit pages/posts.",
        question: "Do you need to edit text/posts yourself after launch?",
        options: [
          "A) Static pages (developer updates when needed)",
          "B) Headless CMS / admin editor included",
        ],
        priority: 2,
      },
    ],
  },
];

interface CoreDimensionCheck {
  id: string;
  category: RequirementCategory;
  title: string;
  coveredBy: (items: BriefItem[], rawText: string) => boolean;
  question: string;
  options: string[];
  priority: 1 | 2 | 3;
}

const CORE_DIMENSIONS: CoreDimensionCheck[] = [
  {
    id: "core-pages",
    category: "deliverable",
    title: "Exact Page / Screen Count",
    coveredBy: (items, raw) =>
      /\b\d+\s*(pages?|screens?|sections?|views?)\b/i.test(raw) ||
      items.some((i) => i.status === "confirmed" && i.category === "deliverable" && /\b(page|screen|home|about|contact|menu)\b/i.test(i.detail)),
    question: "How many pages or screens are needed in v1?",
    options: [
      "A) Single landing page (1–5 sections)",
      "B) Standard 4–5 page site (Home, About, Services, Contact, etc.)",
      "C) Custom list (please name exact pages)",
    ],
    priority: 1,
  },
  {
    id: "core-content",
    category: "responsibility",
    title: "Copywriting, Photos & Brand Assets Owner",
    coveredBy: (_items, raw) =>
      /\b(we will provide|i will send|copywriting|our photos|we have copy|assets ready|brand guidelines)\b/i.test(raw),
    question: "Who will provide the text copy, images, and logo?",
    options: [
      "A) Client provides all final text, logo, and photos",
      "B) Builder uses placeholder/stock content for v1",
      "C) Copywriting/design sourcing needed as add-on",
    ],
    priority: 1,
  },
  {
    id: "core-deadline",
    category: "date",
    title: "Target Launch Date / Deadline",
    coveredBy: (items) => items.some((i) => i.status === "confirmed" && i.category === "date"),
    question: "What is your target launch date?",
    options: [
      "A) Flexible — within 2–3 weeks",
      "B) Specific hard date (please share date)",
    ],
    priority: 1,
  },
  {
    id: "core-done",
    category: "constraint",
    title: "Definition of Done & Hosting Handoff",
    coveredBy: (_items, raw) =>
      /\b(definition of done|acceptance|deploy to|vercel|netlify|host on|domain)\b/i.test(raw),
    question: "What defines 'done' at handoff (hosting, domain, revisions)?",
    options: [
      "A) Deployed live on your domain + 2 revision rounds",
      "B) Code/design handoff only (you handle hosting)",
    ],
    priority: 2,
  },
];

export function expandDependenciesAndGaps(
  rawText: string,
  existingItems: BriefItem[]
): { extraItems: BriefItem[]; extraQuestions: ClientQuestion[] } {
  const extraItems: BriefItem[] = [];
  const extraQuestions: ClientQuestion[] = [];
  let qCounter = 1;

  // 1. Check 4 core brief dimensions
  for (const dim of CORE_DIMENSIONS) {
    if (!dim.coveredBy(existingItems, rawText)) {
      const itemId = `gap-${dim.id}`;
      extraItems.push({
        id: itemId,
        category: dim.category,
        status: "missing",
        title: dim.title,
        detail: "To be confirmed — not settled in the original request.",
        source: "explicit",
        checked: false,
      });
      extraQuestions.push({
        id: `q-${qCounter++}`,
        priority: dim.priority,
        topic: dim.title,
        question: dim.question,
        options: dim.options,
        linkedItemId: itemId,
      });
    }
  }

  // 2. Expand implied technical dependencies from detected features
  for (const rule of DEPENDENCY_RULES) {
    if (rule.trigger.test(rawText)) {
      for (const imp of rule.impliedItems) {
        const alreadyMentioned = existingItems.some(
          (i) => i.status === "confirmed" && i.title.toLowerCase().includes(imp.title.split(" ")[0].toLowerCase())
        );
        if (!alreadyMentioned) {
          const itemId = `dep-${extraItems.length + 1}`;
          extraItems.push({
            id: itemId,
            category: imp.category,
            status: "missing",
            title: `${imp.title} (Implied by ${rule.triggerLabel})`,
            detail: imp.detail,
            source: "dependency_graph",
            checked: false,
          });
          extraQuestions.push({
            id: `q-${qCounter++}`,
            priority: imp.priority,
            topic: imp.title,
            question: imp.question,
            options: imp.options,
            linkedItemId: itemId,
          });
        }
      }
    }
  }

  return { extraItems, extraQuestions };
}
