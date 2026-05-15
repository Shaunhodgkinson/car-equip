import { describe, expect, it } from "vitest";
import {
  assessBriefingQuality,
  cleanBriefingText,
} from "@/lib/briefing/quality";

describe("briefing quality", () => {
  it("detects banned motivational language", () => {
    const result = assessBriefingQuality("Good morning, you've got this. Crush the day.");

    expect(result.ok).toBe(false);
    expect(result.issues.map((issue) => issue.code)).toContain("banned_phrase");
  });

  it("detects unsafe driving instructions", () => {
    const result = assessBriefingQuality("Read the next message while driving.");

    expect(result.ok).toBe(false);
    expect(result.issues.map((issue) => issue.code)).toContain(
      "unsafe_driving_instruction",
    );
  });

  it("allows deep breath only for soft reset tone", () => {
    expect(
      assessBriefingQuality("Take a deep breath before the next room.", {
        tone: "direct",
        briefingLength: "30",
      }).ok,
    ).toBe(false);

    expect(
      assessBriefingQuality("Take a deep breath before the next room.", {
        tone: "soft-reset",
        briefingLength: "30",
      }).ok,
    ).toBe(true);
  });

  it("cleans unsafe and generic phrasing deterministically", () => {
    const cleaned = cleanBriefingText(
      "You've got this. Look at your phone before driving.",
      { tone: "grounded" },
    );

    expect(cleaned.toLowerCase()).not.toContain("you've got this");
    expect(cleaned.toLowerCase()).not.toContain("look at your phone");
  });
});
