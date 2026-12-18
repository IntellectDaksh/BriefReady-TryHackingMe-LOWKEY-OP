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
  [/वेबसाइट/g, "website", "वेबसाइट → website"],
  [/ऐप|एप/g, "app", "ऐप → app"],
  [/पेमेंट/g, "payment", "पेमेंट → payment"],
  [/एडमिन/g, "admin", "एडमिन → admin"],
  [/लोगो/g, "logo", "लोगो → logo"],
  [/रील/g, "reel", "रील → reel"],
  [/वीडियो/g, "video", "वीडियो → video"],
  [/चाहिए|चाहते\s+हैं/g, "needed", "चाहिए → needed"],
  [/जल्दी/g, "quickly", "जल्दी → quickly"],
  [/अर्जेंट/g, "urgent", "अर्जेंट → urgent"],
  [/बजट/g, "budget", "बजट → budget"],
  [/तारीख|डेडलाइन/g, "deadline", "डेडलाइन → deadline"],
  [/बनाना\s+है|बनाओ/g, "need to build", "बनाना है → need to build"],
  [/सिंपल/g, "simple", "सिंपल → simple"],
  [/क्लीन/g, "clean", "क्लीन → clean"],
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
