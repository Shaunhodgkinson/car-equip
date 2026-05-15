import { describe, expect, it } from "vitest";
import {
  briefingOutputSchema,
  briefingTextRequestSchema,
} from "@/lib/briefing/schema";

describe("briefing schemas", () => {
  it("trims profile and context strings", () => {
    const parsed = briefingTextRequestSchema.parse({
      profile: {
        name: "  Alex  ",
        tone: "grounded",
        briefingLength: "30",
        preferredVoice: "marin",
      },
      context: {
        destination: "  Studio  ",
      },
    });

    expect(parsed.profile.name).toBe("Alex");
    expect(parsed.context.destination).toBe("Studio");
  });

  it("rejects overlong freeform fields", () => {
    const result = briefingTextRequestSchema.safeParse({
      profile: {
        name: "Alex",
        tone: "grounded",
        briefingLength: "30",
        preferredVoice: "marin",
        currentFocus: "x".repeat(1001),
      },
    });

    expect(result.success).toBe(false);
  });

  it("requires stable output shape", () => {
    const parsed = briefingOutputSchema.parse({
      briefingText: "Keep the signal narrow.",
      estimatedDurationSeconds: 7,
      title: "Clean Signal",
      voiceDirection: "Restrained and precise.",
    });

    expect(parsed.mock).toBe(false);
  });
});
