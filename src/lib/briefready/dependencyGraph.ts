import type {
  BriefItem,
  ClientQuestion,
  CreativeDiscipline,
  RequirementCategory,
} from "./types";

export function detectDiscipline(rawText: string): CreativeDiscipline {
  if (
    /\b(video|reel|reels|tiktok|youtube|shorts|footage|b-roll|voiceover|captions?|promo\s+video|video\s+edit(?:ing)?)\b/i.test(
      rawText
    )
  ) {
    return "video";
  }
  if (
    /\b(logo|brand(?:ing)?|brand\s*kit|brand\s*identity|packaging|poster|flyer|brochure|pitch\s*deck|thumbnail|mascot)\b/i.test(
      rawText
    )
  ) {
    return "branding";
  }
  if (
    /\b(copywriting|blog\s*posts?|articles?|newsletter|linkedin\s*posts?|ad\s*copy|email\s*sequence|script|content\s*writing)\b/i.test(
      rawText
    )
  ) {
    return "copywriting";
  }
  if (
    /\b(website|web\s*app|landing\s*page|saas|dashboard|portal|e-?commerce|online\s*order|webflow|framer|wordpress|shopify|next\.?js|mobile\s*app|ui\/ux)\b/i.test(
      rawText
    )
  ) {
    return "web";
  }
  return "general";
}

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
        detail: "Online ordering requires payment processing or manual order handoff.",
        question: "For online ordering, how should customers pay and place orders?",
        options: [
          "A) Simple order form / WhatsApp checkout (no payment gateway)",
          "B) Full Stripe / Razorpay checkout with automated receipts",
          "C) Cash on delivery / pay at pickup only",
        ],
        priority: 1,
      },
      {
        category: "responsibility",
        title: "Product / Menu Data & Pricing Owner",
        detail: "Who supplies product names, prices, variants, and photos.",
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
    trigger: /\b(graphic(?:s)?|illustration(?:s)?|visual(?:s)?|3d|lottie|immersive|fun|new\s+age|techy|aesthetic)\b/i,
    triggerLabel: "Custom Visuals & Motion",
    impliedItems: [
      {
        category: "responsibility",
        title: "Custom Graphics & Illustration Source",
        detail: "Bespoke illustrations/3D graphics vs. curated stock/icon assets.",
        question: "Who creates or supplies the custom graphics/visuals?",
        options: [
          "A) Client provides existing brand graphics / illustrations",
          "B) Designer uses curated stock/icon library (base scope)",
          "C) Designer creates bespoke illustrations / 3D assets (scoped separately)",
        ],
        priority: 1,
      },
      {
        category: "constraint",
        title: "Motion & Animation Complexity Tier",
        detail: "Subtle transitions vs. custom scroll/3D/motion graphics.",
        question: "What level of animation/motion do you expect?",
        options: [
          "A) Clean hover & standard transitions",
          "B) Custom scroll animations / Lottie / 3D motion",
        ],
        priority: 2,
      },
    ],
  },
  {
    trigger: /\b(own\s+page|separate\s+page|services?\s+offered|multiple\s+pages)\b/i,
    triggerLabel: "Multi-Page Architecture",
    impliedItems: [
      {
        category: "deliverable",
        title: "Shared Template vs. Bespoke Page Layouts",
        detail: "Whether service pages share 1 reusable layout or need unique custom layouts.",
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
        detail: "Login method (email/magic link/OAuth) and user roles not specified.",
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
    trigger: /\b(voiceover|vo|narration)\b/i,
    triggerLabel: "Voiceover",
    impliedItems: [
      {
        category: "responsibility",
        title: "Voiceover Script, Talent & Language",
        detail: "Who writes the VO script, who records it (client vs. hired/AI VO), and target language/accent.",
        question: "Who is providing the voiceover script and recording?",
        options: [
          "A) Client sends recorded audio + script",
          "B) Creator writes script & records / hires VO artist",
        ],
        priority: 1,
      },
    ],
  },
  {
    trigger: /\b(asmr|sfx|sound\s+effects?|foley)\b/i,
    triggerLabel: "ASMR / Sound Design",
    impliedItems: [
      {
        category: "responsibility",
        title: "ASMR & Sound Effects Source",
        detail: "Whether client supplies product-recorded ASMR clips or editor sources licensed foley/SFX.",
        question: "Where do the ASMR / ambient sounds come from?",
        options: [
          "A) Client supplies raw product ASMR audio",
          "B) Editor sources licensed foley & ambient SFX",
        ],
        priority: 1,
      },
    ],
  },
  {
    trigger: /\b(collab(?:oration)?|brand\s+collab|sponsored)\b/i,
    triggerLabel: "Brand Collaboration",
    impliedItems: [
      {
        category: "constraint",
        title: "Brand Guidelines, Usage Rights & Disclaimers",
        detail: "Mandatory product shots, logo/CTA rules, paid-ad whitelisting rights, and #ad/legal disclaimers.",
        question: "Are there mandatory brand guidelines, CTA text, or paid-ad usage rights?",
        options: [
          "A) Organic post only — standard brand logo/tag",
          "B) Paid ad / whitelisting rights + brand compliance review required",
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
        detail: "Calendar integration (Calendly/Google) and cancellation rules.",
        question: "How should bookings be managed?",
        options: [
          "A) Embed existing Calendly / Cal.com link",
          "B) Custom slot picker + email confirmation",
        ],
        priority: 1,
      },
    ],
  },
];

interface DimensionCheck {
  id: string;
  category: RequirementCategory;
  title: string;
  coveredBy: (items: BriefItem[], rawText: string) => boolean;
  question: string;
  options: string[];
  priority: 1 | 2 | 3;
}

const DIMENSIONS_BY_DISCIPLINE: Record<CreativeDiscipline, DimensionCheck[]> = {
  web: [
    {
      id: "web-pages",
      category: "deliverable",
      title: "Exact Page / Sitemap List",
      coveredBy: (_items, raw) =>
        /\b\d+\s*(pages?|screens?|sections?|views?)\b/i.test(raw) && !/\betc\b/i.test(raw),
      question: "What is the exact, final list of pages/screens needed in v1?",
      options: ["A) Single landing page", "B) Fixed multi-page list (name every page, no 'etc.')"],
      priority: 1,
    },
    {
      id: "web-content",
      category: "responsibility",
      title: "Copywriting, Brand Kit & Assets Owner",
      coveredBy: (_items, raw) =>
        /\b(we will provide|i will send|copywriting|our photos|we have copy|assets ready|brand guidelines)\b/i.test(raw),
      question: "Who provides the brand kit (logo, colors, fonts), written copy, and images?",
      options: [
        "A) Client provides final brand kit, copy, and assets before start",
        "B) Builder uses placeholder copy for v1",
      ],
      priority: 1,
    },
    {
      id: "web-platform",
      category: "constraint",
      title: "Deliverable Format & Platform (Figma vs. Live Site)",
      coveredBy: (_items, raw) =>
        /\b(figma|webflow|framer|wordpress|shopify|next\.?js|react|html|live site|deployed)\b/i.test(raw),
      question: "Is the final deliverable Figma designs only, or a live built website?",
      options: ["A) Figma design files only", "B) Design + live deployed website (specify platform)"],
      priority: 1,
    },
  ],
  branding: [
    {
      id: "brand-formats",
      category: "deliverable",
      title: "Required File Formats & Print Specs",
      coveredBy: (_items, raw) => /\b(svg|png|ai|eps|pdf|cmyk|figma|print-ready|source\s+files)\b/i.test(raw),
      question: "Which final file formats and color modes are needed?",
      options: [
        "A) Digital pack (SVG, PNG, Figma)",
        "B) Print + Digital pack (AI/EPS, CMYK PDF, SVG, PNG)",
      ],
      priority: 1,
    },
    {
      id: "brand-dimensions",
      category: "constraint",
      title: "Exact Dimensions, Variants & Aspect Ratios",
      coveredBy: (_items, raw) => /\b(\d+\s*x\s*\d+|a4|a3|square|1080|4:5|16:9|9:16|portrait|landscape)\b/i.test(raw),
      question: "What exact sizes, aspect ratios, or logo lockups (icon, wordmark, dark/light) are required?",
      options: ["A) Standard social + web sizes", "B) Specific print/packaging dielines (client supplies)"],
      priority: 1,
    },
    {
      id: "brand-existing",
      category: "responsibility",
      title: "Existing Brand Assets vs. From Scratch",
      coveredBy: (_items, raw) => /\b(existing\s+logo|brand\s+guidelines|from\s+scratch|we\s+have\s+colors)\b/i.test(raw),
      question: "Are we working from an existing logo/palette, or creating the brand identity from scratch?",
      options: ["A) Existing brand kit provided", "B) Creating new visual identity from scratch"],
      priority: 1,
    },
  ],
  video: [
    {
      id: "vid-duration",
      category: "constraint",
      title: "Target Runtime / Duration & Deliverable Count",
      coveredBy: (_items, raw) => /\b(\d+\s*(?:sec|secs|seconds|min|mins|minutes)|30s|60s)\b/i.test(raw),
      question: "How many final videos are needed and what is the exact target duration?",
      options: ["A) 1 short-form video (15–60 sec)", "B) Multiple deliverables (specify count & length)"],
      priority: 1,
    },
    {
      id: "vid-ratio",
      category: "constraint",
      title: "Aspect Ratio & Platform Format",
      coveredBy: (_items, raw) => /\b(9:16|16:9|1:1|4:5|vertical|horizontal|4k|1080p)\b/i.test(raw),
      question: "Which aspect ratio(s) and resolution do you need exported?",
      options: [
        "A) 9:16 Vertical only (Reels / TikTok / Shorts)",
        "B) 16:9 Horizontal only (YouTube / Web)",
        "C) Both 9:16 + 16:9 cuts",
      ],
      priority: 1,
    },
    {
      id: "vid-assets",
      category: "responsibility",
      title: "Raw Footage, Script & Music/SFX Owner",
      coveredBy: (_items, raw) => /\b(raw\s+footage|we\s+have\s+clips|script\s+ready|stock\s+footage)\b/i.test(raw),
      question: "Who provides the raw footage, script/voiceover, and licensed music?",
      options: [
        "A) Client supplies all raw clips & script; editor adds music/captions",
        "B) Editor sources stock footage & writes script",
      ],
      priority: 1,
    },
  ],
  copywriting: [
    {
      id: "copy-volume",
      category: "deliverable",
      title: "Exact Piece Count & Word Count",
      coveredBy: (_items, raw) => /\b\d+\s*(?:words?|posts?|articles?|emails?|pages?|scripts?)\b/i.test(raw),
      question: "How many pieces are needed and what is the target word count per piece?",
      options: ["A) Short-form (100–300 words each)", "B) Long-form (800–1,500+ words each)"],
      priority: 1,
    },
    {
      id: "copy-audience",
      category: "constraint",
      title: "Target Audience, Tone & SEO Keywords",
      coveredBy: (_items, raw) => /\b(tone\s+of\s+voice|target\s+audience|keywords?|b2b|b2c)\b/i.test(raw),
      question: "Who is the target reader, what tone of voice should be used, and are SEO keywords provided?",
      options: ["A) Client supplies brief + keywords", "B) Writer proposes tone & keyword plan"],
      priority: 1,
    },
    {
      id: "copy-research",
      category: "responsibility",
      title: "Source Material & Subject-Matter Interviews",
      coveredBy: (_items, raw) => /\b(we\s+will\s+send\s+notes|sme|interview|product\s+docs)\b/i.test(raw),
      question: "Will you provide product notes/references, or is independent research/interviewing required?",
      options: ["A) Client provides notes & links", "B) Writer conducts independent research"],
      priority: 2,
    },
  ],
  general: [
    {
      id: "gen-deliverables",
      category: "deliverable",
      title: "Exact Deliverable List & Quantities",
      coveredBy: (_items, raw) => /\b\d+\s+\w+/.test(raw) && !/\betc\b/i.test(raw),
      question: "What is the exact, finite list of deliverables and quantities for v1?",
      options: ["A) Single deliverable", "B) Fixed multi-item list (please enumerate all items)"],
      priority: 1,
    },
    {
      id: "gen-assets",
      category: "responsibility",
      title: "Client-Supplied Inputs & Assets Owner",
      coveredBy: (_items, raw) => /\b(we\s+will\s+provide|i\s+will\s+send|assets\s+ready)\b/i.test(raw),
      question: "Which materials/inputs will you provide before work begins?",
      options: ["A) Client provides all source material", "B) Creator sources/drafts from scratch"],
      priority: 1,
    },
  ],
};

const UNIVERSAL_DIMENSIONS: DimensionCheck[] = [
  {
    id: "univ-deadline",
    category: "date",
    title: "Target Delivery Date / Milestone Schedule",
    coveredBy: (items) => items.some((i) => i.status === "confirmed" && i.category === "date"),
    question: "What is your target final delivery date and first-draft review date?",
    options: ["A) Flexible — within 1–2 weeks", "B) Specific hard date (please share calendar date)"],
    priority: 1,
  },
  {
    id: "univ-done",
    category: "constraint",
    title: "Revision Rounds & Definition of Done",
    coveredBy: (_items, raw) => /\b(definition\s+of\s+done|acceptance|revisions?|rounds?\s+of\s+edits)\b/i.test(raw),
    question: "How many revision rounds are included and what marks the project as 'done'?",
    options: ["A) Final files delivered + 2 revision rounds", "B) Custom sign-off criteria (please specify)"],
    priority: 2,
  },
];

export function expandDependenciesAndGaps(
  rawText: string,
  existingItems: BriefItem[],
  discipline: CreativeDiscipline
): { extraItems: BriefItem[]; extraQuestions: ClientQuestion[] } {
  const extraItems: BriefItem[] = [];
  const extraQuestions: ClientQuestion[] = [];
  let qCounter = 1;

  const checks = [...DIMENSIONS_BY_DISCIPLINE[discipline], ...UNIVERSAL_DIMENSIONS];

  for (const dim of checks) {
    if (!dim.coveredBy(existingItems, rawText)) {
      const itemId = `gap-${dim.id}`;
      extraItems.push({
        id: itemId,
        category: dim.category,
        status: "missing",
        title: dim.title,
        detail: "Not stated in original request.",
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

  for (const rule of DEPENDENCY_RULES) {
    if (rule.trigger.test(rawText)) {
      for (const imp of rule.impliedItems) {
        const alreadyMentioned = existingItems.some(
          (i) => i.status === "confirmed" && i.title.toLowerCase() === imp.title.toLowerCase()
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
