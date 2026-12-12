export type RequirementStatus = "confirmed" | "unclear" | "missing";

export type RequirementCategory =
  | "deliverable"
  | "feature"
  | "constraint"
  | "date"
  | "responsibility";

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
  source: "explicit" | "dependency_graph" | "reply_diff";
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
