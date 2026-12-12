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
    trigger: /\b(graphic(?:s)?|illustration(?:s)?|visual(?:s)?|3d|lottie|immersive|fun|new\s+age|techy)\b/i,
    triggerLabel: "Custom Visuals & Motion",
    impliedItems: [
      {
        category: "responsibility",
        title: "Custom Graphics & Illustration Source",
        detail: "To be confirmed — bespoke illustrations/3D graphics vs. curated stock/icon assets.",
        question: "Who creates or supplies the custom graphics for each page?",
        options: [
          "A) Client provides existing brand graphics / illustrations",
          "B) Designer uses curated stock/icon library (included in base scope)",
          "C) Designer creates bespoke illustrations / 3D assets (scoped separately)",
        ],
        priority: 1,
      },
      {
        category: "constraint",
        title: "Motion & Animation Complexity Tier",
        detail: "To be confirmed — subtle CSS transitions vs. scroll-triggered/WebGL animations.",
        question: "What level of animation/interactivity do you expect?",
        options: [
          "A) Clean hover & page transitions (fast load, standard scope)",
          "B) Custom scroll animations / Lottie / WebGL (adds dev & QA time)",
        ],
        priority: 2,
      },
    ],
  },
  {
    trigger: /\b(own\s+page|separate\s+page|services?\s+offered|multiple\s+pages)\b/i,
    triggerLabel: "Multi-Page Service Architecture",
    impliedItems: [
      {
        category: "deliverable",
        title: "Shared Template vs. Bespoke Page Layouts",
        detail: "To be confirmed — whether each service page shares 1 reusable layout or needs unique custom layouts.",
        question: "Should all service pages share one reusable layout template, or does each need a unique custom design?",
        options: [
          "A) 1 shared layout template populated with each service's copy & graphic",
          "B) Unique custom layout per service page (multiplies design & dev effort)",
        ],
        priority: 1,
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
    title: "Exact Page / Sitemap List",
    coveredBy: (_items, raw) =>
      /\b\d+\s*(pages?|screens?|sections?|views?)\b/i.test(raw) && !/\betc\b/i.test(raw),
    question: "What is the exact, final list of pages needed in v1 (e.g., Home, About, Contact, plus named service pages)?",
    options: [
      "A) Single landing page (1–5 sections)",
      "B) Core pages + fixed list of service pages (please list all—no 'etc.')",
    ],
    priority: 1,
  },
  {
    id: "core-content",
    category: "responsibility",
    title: "Copywriting, Brand Kit & Assets Owner",
    coveredBy: (_items, raw) =>
      /\b(we will provide|i will send|copywriting|our photos|we have copy|assets ready|brand guidelines)\b/i.test(raw),
    question: "Who provides the brand kit (logo, colors, fonts), written copy, and images?",
    options: [
      "A) Client provides final brand kit, copy, and assets before design starts",
      "B) Designer/builder creates with placeholder copy for v1",
      "C) Copywriting & brand design needed as add-on",
    ],
    priority: 1,
  },
  {
    id: "core-deadline",
    category: "date",
    title: "Target Launch Date / Milestone Schedule",
    coveredBy: (items) => items.some((i) => i.status === "confirmed" && i.category === "date"),
    question: "What is your target launch date and review turnaround?",
    options: [
      "A) Flexible — within 2–3 weeks",
      "B) Specific hard date (please share calendar date)",
    ],
    priority: 1,
  },
  {
    id: "core-platform",
    category: "constraint",
    title: "Deliverable Format & Platform (Figma vs. Live Site)",
    coveredBy: (_items, raw) =>
      /\b(figma|webflow|framer|wordpress|shopify|next\.?js|react|html|live site|deployed)\b/i.test(raw),
    question: "What is the expected final handoff (Figma design only, or live built website on Webflow/Next.js/etc.)?",
    options: [
      "A) Figma design files only",
      "B) Design + live deployed website (specify platform/hosting)",
    ],
    priority: 1,
  },
  {
    id: "core-done",
    category: "constraint",
    title: "Definition of Done, Devices & Revision Limits",
    coveredBy: (_items, raw) =>
      /\b(definition of done|acceptance|revisions?|breakpoints?|mobile and desktop)\b/i.test(raw),
    question: "What defines 'done' at handoff (mobile + desktop breakpoints, revision rounds, hosting)?",
    options: [
      "A) Desktop + mobile responsive + 2 revision rounds + live deploy",
      "B) Custom acceptance criteria (please specify)",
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

  // 1. Check core brief & design dimensions
  for (const dim of CORE_DIMENSIONS) {
    if (!dim.coveredBy(existingItems, rawText)) {
      const itemId = `gap-${dim.id}`;
      extraItems.push({
        id: itemId,
        category: dim.category,
        status: "missing",
        title: dim.title,
        detail: "To be confirmed — not settled in the original request.",
        needToKnow: dim.question,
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

  // 2. Expand implied technical & design dependencies from detected features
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
            needToKnow: imp.question,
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
