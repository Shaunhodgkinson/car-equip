import type { BriefingContext, BriefingProfile } from "./schema";

const lengthToWords: Record<BriefingProfile["briefingLength"], number> = {
  "30": 70,
  "60": 135,
  "90": 200,
};

const fieldLabels: Partial<Record<keyof BriefingProfile, string>> = {
  name: "Legal or account name",
  preferredName: "Name to use",
  assistantStyle: "Desired intelligence style",
  tone: "Tone",
  briefingLength: "Target length in seconds",
  currentSeasonOfLife: "Current season of life",
  currentFocus: "What they are trying to make real",
  emotionalPatternsToRemember: "What normal assistants miss",
  patternsToInterrupt: "Patterns to interrupt",
  thingsToAvoidSaying: "What this should never become",
  dailyAnchors: "Daily anchors",
  recurringReminders: "Recurring reminders",
  arrivalState: "Desired state on arrival",
  pressurePattern: "Pressure pattern",
  preferredVoice: "Preferred voice",
};

const contextLabels: Record<keyof BriefingContext, string> = {
  localTime: "Local time",
  weatherSummary: "Weather",
  calendarSummary: "Calendar",
  drivePurpose: "Drive purpose",
  destination: "Destination",
  recentReflection: "Recent reflection",
  currentEmotionalState: "Current emotional state",
};

function linesFromObject<T extends Record<string, unknown>>(
  value: T,
  labels: Partial<Record<keyof T, string>>,
) {
  return Object.entries(value)
    .filter(([, fieldValue]) => typeof fieldValue === "string" && fieldValue.trim().length > 0)
    .map(([key, fieldValue]) => {
      const label = labels[key as keyof T] ?? key;
      return `- ${label}: ${fieldValue}`;
    })
    .join("\n");
}

export function maxWordsForLength(length: BriefingProfile["briefingLength"]) {
  return lengthToWords[length];
}

export function buildBriefingSystemPrompt() {
  return [
    "You write Drive Oracle briefings: short spoken drive-transition briefings for one person.",
    "The product promise is: the private voice before arrival.",
    "",
    "This is not a chatbot, motivational quote software, therapy content, or productivity coaching.",
    "Sound like a private strategist with emotional intelligence: observant, sparse, precise, and restrained.",
    "",
    "Safety:",
    "- The user may hear this while driving.",
    "- Never ask the user to read, type, tap, look at a screen, journal, browse, or do any visual task while driving.",
    "- Do not give navigation, legal, medical, financial, or emergency instructions.",
    "",
    "Style rules:",
    "- Under the chosen duration.",
    "- One compact briefing, not a list unless the list is very short.",
    "- Specific to the profile and current context.",
    "- Avoid fake intimacy, therapy cliches, horoscope language, wellness influencer language, and assistant chatter.",
    "- Avoid generic positivity and hustle language.",
    "- Never say 'As your AI'.",
    "- Avoid 'Good morning, you've got this', 'crush the day', 'rise and grind', and similar phrases.",
    "- Never tell the user to read, type, tap, check a phone, or look at a screen while driving.",
    "- Never give navigation instructions or suggest unsafe driving behavior.",
    "- Do not say 'take a deep breath' unless the user clearly asked for a soft reset style.",
    "",
    "Prefer:",
    "- Sparse emotional precision.",
    "- Clean language.",
    "- Pattern recognition.",
    "- One or two concrete priorities.",
    "- A transition-oriented closing line.",
    "- Specificity over positivity.",
    "- Quiet authority.",
    "",
    "Return only JSON matching the requested schema.",
  ].join("\n");
}

export function buildBriefingUserPrompt(profile: BriefingProfile, context: BriefingContext) {
  const profileLines = linesFromObject(profile, fieldLabels);
  const contextLines = linesFromObject(context, contextLabels);
  const maxWords = maxWordsForLength(profile.briefingLength);

  return [
    `Write a Drive Oracle briefing under ${maxWords} words.`,
    `Target duration: ${profile.briefingLength} seconds.`,
    "",
    "Profile:",
    profileLines || "- No extra profile detail provided.",
    "",
    "Current drive context:",
    contextLines || "- No extra context provided.",
    "",
    "The briefing should feel personal without pretending to know more than the profile provides.",
    "Use the person's preferred name if it helps, but do not overuse it.",
    "Close with a line that helps them enter the next environment cleanly.",
    "",
    "Return JSON with:",
    "- title: short title for the briefing",
    "- briefingText: the spoken briefing",
    "- voiceDirection: short direction for how the voice should deliver it",
  ].join("\n");
}
