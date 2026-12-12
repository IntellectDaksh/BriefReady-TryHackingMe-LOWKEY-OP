export type RequirementStatus = "confirmed" | "unclear" | "missing";

export type RequirementCategory =
  | "deliverable"
  | "feature"
  | "constraint"
  | "date"
  | "responsibility";

export type CreativeDiscipline =
  | "web"
  | "branding"
  | "video"
  | "copywriting"
  | "general";

export const DISCIPLINE_LABELS: Record<CreativeDiscipline, string> = {
  web: "Web & App",
  branding: "Branding & Design",
  video: "Video & Motion",
  copywriting: "Copywriting & Content",
  general: "General Creative",
};

export interface BriefItem {
  id: string;
  category: RequirementCategory;
  status: RequirementStatus;
  title: string;
  detail: string;
  exactQuote?: string;
  span?: [number, number];
  riskReason?: string;
  needToKnow?: string;
  source: "explicit" | "dependency_graph" | "reply_diff" | "user_filled";
  checked: boolean;
}

export interface ClientQuestion {
  id: string;
  priority: 1 | 2 | 3;
  topic: string;
  question: string;
  options: string[];
  linkedItemId?: string;
}

export interface AuditResult {
  rawText: string;
  discipline: CreativeDiscipline;
  projectGoal: string;
  items: BriefItem[];
  questions: ClientQuestion[];
  engineMode: "gemini+verifier" | "deterministic-engine";
  summary: {
    confirmedCount: number;
    unclearCount: number;
    missingCount: number;
    impliedDependencyCount: number;
  };
}
