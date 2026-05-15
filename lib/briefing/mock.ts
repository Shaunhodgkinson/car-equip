import { estimateDurationSeconds } from "./estimateDuration";
import type { BriefingContext, BriefingOutput, BriefingProfile } from "./schema";

export function createMockBriefing(
  profile: BriefingProfile,
  context: BriefingContext = {},
): BriefingOutput {
  const name = profile.preferredName || profile.name;
  const focus = profile.currentFocus
    ? `The work is still ${profile.currentFocus.toLowerCase()}.`
    : "The work is not to become louder. It is to become more exact.";
  const destination = context.destination ? `Before ${context.destination}, ` : "";
  const arrivalState = profile.arrivalState
    ? `Arrive in ${profile.arrivalState.toLowerCase()}, not in the residue of the last room.`
    : "Arrive with one clean axis, not the residue of the last room.";
  const pressure = profile.pressurePattern
    ? `You already know the pressure pattern: ${profile.pressurePattern.toLowerCase()}. Let it inform you without letting it drive.`
    : "Do not let urgency manufacture a personality for you.";

  const briefingText = [
    `${name}, ${destination}keep the signal narrow.`,
    focus,
    pressure,
    arrivalState,
  ].join(" ");

  return {
    briefingText,
    estimatedDurationSeconds: estimateDurationSeconds(briefingText),
    title: "Clean Axis",
    voiceDirection: "Calm, low-pressure, precise. Leave space between the sentences.",
    mock: true,
  };
}
