import { afterEach, describe, expect, it, vi } from "vitest";
import { resolveOpenAIKey } from "@/lib/openai/client";
import {
  mockBriefingsEnabled,
  validateShortcutSecret,
} from "@/lib/security/env";

const originalEnv = { ...process.env };

afterEach(() => {
  process.env = { ...originalEnv };
  vi.unstubAllEnvs();
});

describe("security helpers", () => {
  it("prefers a BYO authorization key for a single request", () => {
    process.env.OPENAI_API_KEY = "owner-key";
    const request = new Request("https://example.com/api/briefing/text", {
      headers: {
        Authorization: "Bearer user-key",
      },
    });

    const result = resolveOpenAIKey(request);
    expect(result.source).toBe("authorization");
    expect(result.apiKey).toBe("user-key");
    expect(result.keyHash).toBeDefined();
  });

  it("falls back to the owner key when no authorization header exists", () => {
    process.env.OPENAI_API_KEY = "owner-key";
    const request = new Request("https://example.com/api/briefing/text");

    const result = resolveOpenAIKey(request);
    expect(result.source).toBe("environment");
    expect(result.apiKey).toBe("owner-key");
  });

  it("validates shortcut token when owner protection is required", () => {
    process.env.DRIVE_ORACLE_REQUIRE_SHORTCUT_SECRET = "true";
    process.env.DRIVE_ORACLE_SHORTCUT_SECRET = "secret";

    const missing = validateShortcutSecret(
      new Request("https://example.com/api/briefing/text"),
    );
    expect(missing.ok).toBe(false);

    const valid = validateShortcutSecret(
      new Request("https://example.com/api/briefing/text", {
        headers: { "X-Drive-Oracle-Token": "secret" },
      }),
    );
    expect(valid.ok).toBe(true);
  });

  it("defaults mock mode off in production when unset", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("MOCK_BRIEFINGS_ENABLED", "");

    expect(mockBriefingsEnabled()).toBe(false);
  });
});
