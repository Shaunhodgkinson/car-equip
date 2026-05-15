import { createHash, timingSafeEqual } from "node:crypto";

export const SHORTCUT_TOKEN_HEADER = "x-drive-oracle-token";

export function isProduction() {
  return process.env.NODE_ENV === "production";
}

export function getBooleanEnv(name: string, defaultValue: boolean) {
  const raw = process.env[name];
  if (raw === undefined || raw.trim() === "") return defaultValue;
  return ["1", "true", "yes", "on"].includes(raw.trim().toLowerCase());
}

export function mockBriefingsEnabled() {
  return getBooleanEnv("MOCK_BRIEFINGS_ENABLED", !isProduction());
}

export function shortcutSecretRequired() {
  return getBooleanEnv("DRIVE_ORACLE_REQUIRE_SHORTCUT_SECRET", false);
}

export function getShortcutSecret() {
  return process.env.DRIVE_ORACLE_SHORTCUT_SECRET?.trim() || undefined;
}

export function hashValue(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

function safeCompare(left: string, right: string) {
  const leftHash = createHash("sha256").update(left).digest();
  const rightHash = createHash("sha256").update(right).digest();
  return timingSafeEqual(leftHash, rightHash);
}

export function validateShortcutSecret(request: Request) {
  if (!shortcutSecretRequired()) {
    return { ok: true as const, required: false };
  }

  const expected = getShortcutSecret();
  const provided = request.headers.get(SHORTCUT_TOKEN_HEADER)?.trim();

  if (!expected || !provided || !safeCompare(provided, expected)) {
    return { ok: false as const, required: true };
  }

  return {
    ok: true as const,
    required: true,
    tokenHash: hashValue(provided).slice(0, 32),
  };
}

export function shortcutTokenHash(request: Request) {
  const token = request.headers.get(SHORTCUT_TOKEN_HEADER)?.trim();
  return token ? hashValue(token).slice(0, 32) : undefined;
}
