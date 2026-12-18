export interface SuggestedOption {
  id: string;
  group: "Screens & Flows" | "Compliance & Payments" | "Users, Roles & Acceptance";
  label: string;
  note: string;
}

export const PAYMENT_KYC_SAMPLE_TEXT =
  "Hi! Need a payment app with admin panel and KYC verification flow. Users should have a wallet, send/receive money, and view receipts. Admins need to approve KYC and monitor disputes. Need it clean and fast, launch soon.";

export const PROJECT_SUGGESTIONS: Record<string, { label: string; options: SuggestedOption[] }> = {
  payment_kyc: {
    label: "Payment app with admin and KYC",
    options: [
      { id: "pk1", group: "Screens & Flows", label: "Sign up & KYC verification flow (ID + selfie)", note: "2 screens: account creation + document upload/status" },
      { id: "pk2", group: "Screens & Flows", label: "User wallet & balance overview screen", note: "1 screen" },
      { id: "pk3", group: "Screens & Flows", label: "Send / pay / transfer checkout screen", note: "1 screen" },
      { id: "pk4", group: "Screens & Flows", label: "Transaction history & receipts screen", note: "1 screen" },
      { id: "pk5", group: "Screens & Flows", label: "Admin KYC review & approval queue", note: "1 admin screen" },
      { id: "pk6", group: "Screens & Flows", label: "Admin transaction monitoring & dispute view", note: "1 admin screen" },
      { id: "pk7", group: "Compliance & Payments", label: "Third-party KYC provider integration (Persona, Sumsub, Stripe Identity)", note: "Avoids building raw ID OCR in-house" },
      { id: "pk8", group: "Compliance & Payments", label: "Two-factor authentication (2FA) & session audit log", note: "Security baseline" },
      { id: "pk9", group: "Compliance & Payments", label: "Idempotent payment webhooks & ledger reconciliation", note: "Prevents duplicate charges" },
      { id: "pk10", group: "Users, Roles & Acceptance", label: "Roles: End User, Compliance Reviewer, Super Admin", note: "Clear RBAC separation" },
      { id: "pk11", group: "Users, Roles & Acceptance", label: "Definition of done: Sandbox end-to-end KYC + test payment pass", note: "Testable milestone" },
    ],
  },
  web: {
    label: "Web & App",
    options: [
      { id: "w1", group: "Screens & Flows", label: "Marketing landing page + pricing section", note: "Responsive desktop & mobile" },
      { id: "w2", group: "Screens & Flows", label: "Contact / lead capture form with email alert", note: "Spam protection included" },
      { id: "w3", group: "Compliance & Payments", label: "Analytics & SEO metadata setup", note: "Open Graph + sitemap" },
      { id: "w4", group: "Users, Roles & Acceptance", label: "Lighthouse performance >= 90 on staging", note: "Testable milestone" },
    ],
  },
  branding: {
    label: "Branding & Packaging",
    options: [
      { id: "b1", group: "Screens & Flows", label: "Primary logo, monochrome mark & icon set", note: "SVG, PNG, PDF deliverables" },
      { id: "b2", group: "Screens & Flows", label: "Packaging dieline & print-ready CMYK files", note: "Bleed margins included" },
      { id: "b3", group: "Users, Roles & Acceptance", label: "Mini brand guidelines PDF (color, type, spacing)", note: "2 revision rounds" },
    ],
  },
  video: {
    label: "Video & Reel",
    options: [
      { id: "v1", group: "Screens & Flows", label: "3 hook variations (first 3 seconds)", note: "A/B retention testing" },
      { id: "v2", group: "Screens & Flows", label: "Vertical 9:16 + 1:1 exports with burned-in captions", note: "Instagram/Shorts ready" },
      { id: "v3", group: "Compliance & Payments", label: "Licensed royalty-free music & SFX pack", note: "Commercial safe" },
    ],
  },
};
