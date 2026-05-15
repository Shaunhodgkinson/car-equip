import { NextResponse } from "next/server";
import { audioRequestSchema } from "@/lib/briefing/schema";
import { validateShortcutSecret } from "@/lib/security/env";
import { jsonError } from "@/lib/security/errors";
import { logRequest } from "@/lib/security/logging";
import { readJsonWithLimit } from "@/lib/security/request";
import { resolveOpenAIKey } from "@/lib/openai/client";
import { normalizeOpenAIError } from "@/lib/openai/errors";
import { generateSpeech } from "@/lib/openai/generateSpeech";
import { checkRateLimit } from "@/lib/security/rateLimit";

export const runtime = "nodejs";
export const maxDuration = 30;

const MAX_BODY_BYTES = 8 * 1024;
const ENDPOINT = "/api/briefing/audio";

export async function POST(request: Request) {
  const startedAt = performance.now();
  let mode: "owner" | "byo" | "none" = "none";
  let rateLimitMode = "unknown";

  function finish(response: Response, status: number, errorCode?: string) {
    logRequest({
      endpoint: ENDPOINT,
      status,
      durationMs: performance.now() - startedAt,
      mode,
      errorCode,
      rateLimitMode,
    });
    return response;
  }

  const rateLimit = await checkRateLimit(request, {
    endpoint: ENDPOINT,
    limit: 5,
    windowMs: 60_000,
  });
  rateLimitMode = rateLimit.mode;

  if (!rateLimit.ok) {
    const status = rateLimit.errorCode === "rate_limit_unavailable" ? 503 : 429;
    const code = rateLimit.errorCode ?? "rate_limited";
    return finish(
      jsonError(
        code,
        status === 503
          ? "Rate limiting is temporarily unavailable. Try again shortly."
          : "Too many audio requests. Try again shortly.",
        status,
        { headers: { "Retry-After": String(rateLimit.retryAfterSeconds) } },
      ),
      status,
      code,
    );
  }

  const body = await readJsonWithLimit(request, audioRequestSchema, MAX_BODY_BYTES);
  if (!body.ok) {
    return finish(NextResponse.json(body.payload, { status: body.status }), body.status, body.payload.error.code);
  }

  const keyResolution = resolveOpenAIKey(request);
  mode =
    keyResolution.source === "authorization"
      ? "byo"
      : keyResolution.source === "environment"
        ? "owner"
        : "none";

  if (keyResolution.source === "environment") {
    const shortcutSecret = validateShortcutSecret(request);
    if (!shortcutSecret.ok) {
      return finish(
        jsonError(
          "shortcut_secret_required",
          "This owner-key endpoint requires X-Drive-Oracle-Token.",
          401,
        ),
        401,
        "shortcut_secret_required",
      );
    }
  }

  if (!keyResolution.apiKey) {
    return finish(
      jsonError(
        "openai_key_missing",
        "Audio preview requires an OpenAI API key. Text briefings can still use mock mode when enabled.",
        400,
      ),
      400,
      "openai_key_missing",
    );
  }

  try {
    const audio = await generateSpeech({
      apiKey: keyResolution.apiKey,
      briefingText: body.data.briefingText,
      voice: body.data.voice,
    });

    return finish(
      new Response(audio, {
        headers: {
          "Content-Type": "audio/mpeg",
          "Cache-Control": "no-store",
        },
      }),
      200,
    );
  } catch (error) {
    const publicError = normalizeOpenAIError(error);
    return finish(
      jsonError(publicError.code, publicError.message, publicError.status),
      publicError.status,
      publicError.code,
    );
  }
}
