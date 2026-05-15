import { maxWordsForLength } from "./prompt";
import type { BriefingProfile } from "./schema";

export type QualityIssueCode =
  | "banned_phrase"
  | "cliche"
  | "unsafe_driving_instruction"
  | "too_long"
  | "repeated_phrase"
  | "fake_intimacy"
  | "overclaim";

export type QualityIssue = {
  code: QualityIssueCode;
  match: string;
};

export const BANNED_PHRASES = [
  "you've got this",
  "crush the day",
  "good vibes",
  "bestie",
  "manifest your dreams",
  "as your ai",
  "productivity hack",
  "unstoppable",
  "amazing day",
  "rise and grind",
  "today is full of opportunity",
  "let's make today count",
];

const CLICHE_PHRASES = [
  "believe in yourself",
  "unlock your potential",
  "seize the day",
  "one step at a time",
  "everything happens for a reason",
  "new beginnings",
  "your best self",
];

const FAKE_INTIMACY_PHRASES = [
  "hey bestie",
  "i'm proud of you",
  "i believe in you",
  "i know exactly how you feel",
  "we both know",
  "you and i",
];

const UNSAFE_DRIVING_PATTERNS = [
  /\bread\b[^.]{0,60}\b(driving|drive|road|car)\b/i,
  /\btype\b[^.]{0,60}\b(driving|drive|road|car)\b/i,
  /\btap\b[^.]{0,60}\b(screen|phone|app)\b/i,
  /\blook at\b[^.]{0,40}\b(screen|phone|app)\b/i,
  /\bcheck\b[^.]{0,40}\b(phone|screen|notification|message)\b/i,
  /\btext\b[^.]{0,60}\b(driving|drive|road|car)\b/i,
  /\bspeed up\b/i,
  /\bdrive faster\b/i,
  /\brun the light\b/i,
];

function normalize(text: string) {
  return text.toLowerCase().replace(/[’]/g, "'").replace(/\s+/g, " ").trim();
}

function wordCount(text: string) {
  return text
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

function phraseIssues(
  normalized: string,
  phrases: string[],
  code: QualityIssueCode,
) {
  return phrases
    .filter((phrase) => normalized.includes(phrase))
    .map((phrase) => ({ code, match: phrase }));
}

function repeatedPhraseIssues(normalized: string): QualityIssue[] {
  const words = normalized
    .replace(/[^a-z0-9'\s-]/g, "")
    .split(/\s+/)
    .filter(Boolean);

  const seen = new Map<string, number>();
  for (let index = 0; index <= words.length - 4; index += 1) {
    const phrase = words.slice(index, index + 4).join(" ");
    seen.set(phrase, (seen.get(phrase) ?? 0) + 1);
  }

  return [...seen.entries()]
    .filter(([, count]) => count >= 3)
    .slice(0, 2)
    .map(([phrase]) => ({ code: "repeated_phrase", match: phrase }));
}

export function assessBriefingQuality(
  text: string,
  profile?: Pick<BriefingProfile, "tone" | "briefingLength" | "assistantStyle">,
) {
  const normalized = normalize(text);
  const issues: QualityIssue[] = [
    ...phraseIssues(normalized, BANNED_PHRASES, "banned_phrase"),
    ...phraseIssues(normalized, CLICHE_PHRASES, "cliche"),
    ...phraseIssues(normalized, FAKE_INTIMACY_PHRASES, "fake_intimacy"),
    ...repeatedPhraseIssues(normalized),
  ];

  if (normalized.includes("deep breath") && profile?.tone !== "soft-reset") {
    issues.push({ code: "cliche", match: "deep breath" });
  }

  if (normalized.includes("i believe in you") && !profile?.assistantStyle?.toLowerCase().includes("warm")) {
    issues.push({ code: "fake_intimacy", match: "i believe in you" });
  }

  for (const pattern of UNSAFE_DRIVING_PATTERNS) {
    const match = normalized.match(pattern);
    if (match?.[0]) {
      issues.push({
        code: "unsafe_driving_instruction",
        match: match[0],
      });
    }
  }

  if (/\bi know\b[^.]{0,45}\b(you feel|your heart|your soul|exactly)\b/i.test(text)) {
    issues.push({ code: "overclaim", match: "overclaims emotional knowledge" });
  }

  if (profile && wordCount(text) > maxWordsForLength(profile.briefingLength) + 24) {
    issues.push({ code: "too_long", match: "word count above target" });
  }

  return {
    ok: issues.length === 0,
    issues,
  };
}

export function cleanBriefingText(text: string, profile?: Pick<BriefingProfile, "tone">) {
  let cleaned = text
    .replace(/you[’']ve got this/gi, "stay exact")
    .replace(/crush the day/gi, "move through the day cleanly")
    .replace(/good vibes/gi, "clear signal")
    .replace(/hey bestie|bestie/gi, "")
    .replace(/manifest your dreams/gi, "make the next decision real")
    .replace(/as your ai/gi, "")
    .replace(/productivity hack/gi, "working pattern")
    .replace(/unstoppable/gi, "steady")
    .replace(/amazing day/gi, "clean day")
    .replace(/rise and grind/gi, "begin cleanly")
    .replace(/today is full of opportunity/gi, "today needs one clean axis")
    .replace(/let[’']s make today count/gi, "make the first decision clean")
    .replace(/i know exactly how you feel/gi, "the pattern is visible")
    .replace(/we both know/gi, "the pattern suggests")
    .replace(/you and i/gi, "this voice")
    .replace(/\bread\b[^.]{0,60}\b(driving|drive|road|car)\b/gi, "keep your attention on the road")
    .replace(/\btype\b[^.]{0,60}\b(driving|drive|road|car)\b/gi, "keep your hands with the drive")
    .replace(/\blook at\b[^.]{0,40}\b(screen|phone|app)\b/gi, "keep your attention forward")
    .replace(/\s{2,}/g, " ")
    .trim();

  if (profile?.tone !== "soft-reset") {
    cleaned = cleaned.replace(/take a deep breath/gi, "give the moment a little space");
  }

  return cleaned;
}
