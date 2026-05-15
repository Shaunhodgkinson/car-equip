import { NextResponse } from "next/server";
import { createMockBriefing } from "@/lib/briefing/mock";
import { briefingOutputSchema, briefingTextRequestSchema } from "@/lib/briefing/schema";
import { mockBriefingsEnabled, validateShortcutSecret } from "@/lib/security/env";
import { jsonError } from "@/lib/security/errors";
import { logRequest } from "@/lib/security/logging";
import { readJsonWithLimit } from "@/lib/security/request";
import { generateBriefing } from "@/lib/openai/generateBriefing";
import { resolveOpenAIKey } from "@/lib/openai/client";
import { normalizeOpenAIError } from "@/lib/openai/errors";
import { checkRateLimit } from "@/lib/security/rateLimit";

export const runtime = "nodejs";
export const maxDuration = 30;

const MAX_BODY_BYTES = 32 * 1024;
const ENDPOINT = "/api/briefing/text";

export async function POST(request: Request) {
  const startedAt = performance.now();
  let mode: "mock" | "owner" | "byo" | "none" = "none";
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

  const format = new URL(request.url).searchParams.get("format") === "text" ? "text" : "json";

  const rateLimit = await checkRateLimit(request, {
    endpoint: ENDPOINT,
    limit: 10,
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
          : "Too many briefing requests. Try again shortly.",
        status,
        { headers: { "Retry-After": String(rateLimit.retryAfterSeconds) } },
      ),
      status,
      code,
    );
  }

  const body = await readJsonWithLimit(request, briefingTextRequestSchema, MAX_BODY_BYTES);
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
    if (!mockBriefingsEnabled()) {
      return finish(
        jsonError(
          "openai_key_missing",
          "No OpenAI key is configured and mock briefings are disabled.",
          503,
        ),
        503,
        "openai_key_missing",
      );
    }

    mode = "mock";
    const mockBriefing = briefingOutputSchema.parse(
      createMockBriefing(body.data.profile, body.data.context),
    );
    if (format === "text") {
      return finish(
        new Response(mockBriefing.briefingText, {
          headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "Cache-Control": "no-store",
          },
        }),
        200,
      );
    }

    return finish(NextResponse.json(mockBriefing), 200);
  }

  try {
    const briefing = await generateBriefing({
      apiKey: keyResolution.apiKey,
      profile: body.data.profile,
      context: body.data.context,
    });

    const finalBriefing = briefingOutputSchema.parse(briefing);
    if (format === "text") {
      return finish(
        new Response(finalBriefing.briefingText, {
          headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "Cache-Control": "no-store",
          },
        }),
        200,
      );
    }

    return finish(NextResponse.json(finalBriefing), 200);
  } catch (error) {
    const publicError = normalizeOpenAIError(error);
    return finish(
      jsonError(publicError.code, publicError.message, publicError.status),
      publicError.status,
      publicError.code,
    );
  }
}
