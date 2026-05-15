import type { BriefingProfile, Voice } from "./schema";

export type ProfileFormState = {
  name: string;
  preferredName: string;
  assistantStyle: string;
  tone: BriefingProfile["tone"];
  briefingLength: BriefingProfile["briefingLength"];
  currentSeasonOfLife: string;
  currentFocus: string;
  emotionalPatternsToRemember: string;
  patternsToInterrupt: string;
  thingsToAvoidSaying: string;
  dailyAnchors: string;
  recurringReminders: string;
  arrivalState: string;
  pressurePattern: string;
  preferredVoice: Voice;
  useOwnOpenAIKey: boolean;
  rememberOpenAIKey: boolean;
};

export const defaultProfile: ProfileFormState = {
  name: "",
  preferredName: "",
  assistantStyle: "",
  tone: "grounded",
  briefingLength: "60",
  currentSeasonOfLife: "",
  currentFocus: "",
  emotionalPatternsToRemember: "",
  patternsToInterrupt: "",
  thingsToAvoidSaying: "",
  dailyAnchors: "",
  recurringReminders: "",
  arrivalState: "",
  pressurePattern: "",
  preferredVoice: "marin",
  useOwnOpenAIKey: false,
  rememberOpenAIKey: false,
};

const optional = (value: string) => {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
};

export function toApiProfile(profile: ProfileFormState): BriefingProfile {
  return {
    name: optional(profile.name) || "Driver",
    preferredName: optional(profile.preferredName),
    assistantStyle: optional(profile.assistantStyle),
    tone: profile.tone,
    briefingLength: profile.briefingLength,
    currentSeasonOfLife: optional(profile.currentSeasonOfLife),
    currentFocus: optional(profile.currentFocus),
    emotionalPatternsToRemember: optional(profile.emotionalPatternsToRemember),
    patternsToInterrupt: optional(profile.patternsToInterrupt),
    thingsToAvoidSaying: optional(profile.thingsToAvoidSaying),
    dailyAnchors: optional(profile.dailyAnchors),
    recurringReminders: optional(profile.recurringReminders),
    arrivalState: optional(profile.arrivalState),
    pressurePattern: optional(profile.pressurePattern),
    preferredVoice: profile.preferredVoice,
  };
}

export function createShortcutPayload(profile: ProfileFormState) {
  return {
    profile: toApiProfile(profile),
    context: {
      localTime: "Provided by Shortcut",
      drivePurpose: "Leaving now",
      destination: "Optional destination",
      weatherSummary: "Optional weather summary",
      calendarSummary: "Optional next calendar event",
      recentReflection: "Optional note from the user",
      currentEmotionalState: "Optional current state",
    },
  };
}
