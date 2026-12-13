export interface CleanedTranscript {
  cleaned: string;
  changed: boolean;
  notes: string[];
}

const HINGLISH_MAP: Array<[RegExp, string, string]> = [
  [/\bjaldi(?:\s+se)?\b/gi, "quickly", "jaldi → quickly"],
  [/\bkal\s+tak\b/gi, "by tomorrow", "kal tak → by tomorrow"],
  [/\bagle\s+haft[ae]\b/gi, "next week", "agle hafte → next week"],
  [/\bchahiye\b/gi, "needed", "chahiye → needed"],
  [/\bbanana\s+hai\b/gi, "need to build", "banana hai → need to build"],
  [/\bbhej\s+raha\s+hu(?:n)?\b/gi, "sending", "bhej raha hu → sending"],
  [/\brakh(?:o|na)\b/gi, "keep it", "rakho → keep it"],
];

const FILLER_RE = /\b(?:uh+|um+|erm+|hmm+|you know|like basically)\b[,\s]*/gi;

export function cleanVoiceOrHinglish(rawText: string): CleanedTranscript {
  let out = rawText;
  const notes: string[] = [];

  if (FILLER_RE.test(out)) {
    out = out.replace(FILLER_RE, " ");
    notes.push("Removed voice fillers");
  }

  for (const [pattern, replacement, label] of HINGLISH_MAP) {
    if (pattern.test(out)) {
      out = out.replace(pattern, replacement);
      notes.push(label);
    }
  }

  // Normalize shorthand currency like "15k rs" or "rs 15000" -> "₹15000"
  const currencyRe = /\b(?:rs\.?|inr)\s*(\d[\d,]*(?:k)?)\b/gi;
  if (currencyRe.test(out)) {
    out = out.replace(currencyRe, "₹$1");
    notes.push("Normalized INR currency");
  }

  out = out.replace(/\s{2,}/g, " ").trim();
  return { cleaned: out, changed: out !== rawText.trim(), notes };
}
