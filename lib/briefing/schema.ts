import { z } from "zod";

export const TONES = [
  "direct",
  "grounded",
  "cinematic",
  "reflective",
  "executive",
  "soft-reset",
] as const;

export const BRIEFING_LENGTHS = ["30", "60", "90"] as const;

export const VOICES = ["marin", "cedar", "coral", "sage", "onyx", "nova"] as const;

const optionalTrimmedString = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((value) => (value && value.length > 0 ? value : undefined));

const requiredTrimmedString = (max: number) => z.string().trim().min(1).max(max);

export const briefingProfileSchema = z
  .object({
    name: requiredTrimmedString(80),
    preferredName: optionalTrimmedString(80),
    assistantStyle: optionalTrimmedString(600),
    tone: z.enum(TONES).default("grounded"),
    briefingLength: z.enum(BRIEFING_LENGTHS).default("60"),
    currentSeasonOfLife: optionalTrimmedString(900),
    currentFocus: optionalTrimmedString(900),
    emotionalPatternsToRemember: optionalTrimmedString(1000),
    patternsToInterrupt: optionalTrimmedString(900),
    thingsToAvoidSaying: optionalTrimmedString(700),
    dailyAnchors: optionalTrimmedString(900),
    recurringReminders: optionalTrimmedString(900),
    arrivalState: optionalTrimmedString(700),
    pressurePattern: optionalTrimmedString(900),
    preferredVoice: z.enum(VOICES).default("marin"),
  })
  .strict();

export const briefingContextSchema = z
  .object({
    localTime: optionalTrimmedString(120),
    weatherSummary: optionalTrimmedString(300),
    calendarSummary: optionalTrimmedString(900),
    drivePurpose: optionalTrimmedString(300),
    destination: optionalTrimmedString(300),
    recentReflection: optionalTrimmedString(900),
    currentEmotionalState: optionalTrimmedString(400),
  })
  .strict();

export const briefingTextRequestSchema = z
  .object({
    profile: briefingProfileSchema,
    context: briefingContextSchema.optional().default({}),
  })
  .strict();

export const briefingOutputSchema = z
  .object({
    briefingText: requiredTrimmedString(1800),
    estimatedDurationSeconds: z.number().int().min(1).max(120),
    title: requiredTrimmedString(90),
    voiceDirection: requiredTrimmedString(300),
    mock: z.boolean().default(false),
  })
  .strict();

export const audioRequestSchema = z
  .object({
    briefingText: requiredTrimmedString(1800),
    voice: z.enum(VOICES).default("marin"),
  })
  .strict();

export type BriefingProfile = z.infer<typeof briefingProfileSchema>;
export type BriefingContext = z.infer<typeof briefingContextSchema>;
export type BriefingTextRequest = z.infer<typeof briefingTextRequestSchema>;
export type BriefingOutput = z.infer<typeof briefingOutputSchema>;
export type Voice = (typeof VOICES)[number];
