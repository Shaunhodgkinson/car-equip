import { describe, expect, it } from "vitest";
import { estimateDurationSeconds } from "@/lib/briefing/estimateDuration";
import { createMockBriefing } from "@/lib/briefing/mock";
import { briefingOutputSchema } from "@/lib/briefing/schema";

describe("mock briefing", () => {
  it("returns a valid stable response shape", () => {
    const briefing = createMockBriefing(
      {
        name: "Alex",
        tone: "grounded",
        briefingLength: "30",
        preferredVoice: "marin",
      },
      { destination: "studio" },
    );

    const parsed = briefingOutputSchema.parse(briefing);
    expect(parsed.mock).toBe(true);
    expect(parsed.briefingText).toContain("Alex");
  });
});

describe("duration estimate", () => {
  it("estimates non-empty text with a minimum spoken duration", () => {
    expect(estimateDurationSeconds("One clean decision.")).toBeGreaterThanOrEqual(5);
  });
});
