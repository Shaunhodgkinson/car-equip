import type { z, ZodError, ZodTypeAny } from "zod";
import { errorPayload, type PublicError, type PublicErrorCode } from "./errors";

type ReadJsonResult<T> =
  | { ok: true; data: T }
  | { ok: false; status: number; payload: PublicError; zodError?: ZodError };

function byteLength(value: string) {
  return Buffer.byteLength(value, "utf8");
}

export async function readJsonWithLimit<TSchema extends ZodTypeAny>(
  request: Request,
  schema: TSchema,
  maxBytes: number,
): Promise<ReadJsonResult<z.infer<TSchema>>> {
  const contentLength = request.headers.get("content-length");
  if (contentLength && Number(contentLength) > maxBytes) {
    return {
      ok: false,
      status: 413,
      payload: errorPayload("payload_too_large", "Payload is too large."),
    };
  }

  let text: string;
  try {
    text = await request.text();
  } catch {
    return {
      ok: false,
      status: 400,
      payload: errorPayload("invalid_json", "Request body could not be read."),
    };
  }

  if (byteLength(text) > maxBytes) {
    return {
      ok: false,
      status: 413,
      payload: errorPayload("payload_too_large", "Payload is too large."),
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return {
      ok: false,
      status: 400,
      payload: errorPayload("invalid_json", "Request body must be valid JSON."),
    };
  }

  const result = schema.safeParse(parsed);
  if (!result.success) {
    return {
      ok: false,
      status: 400,
      payload: errorPayload(
        "invalid_request",
        "Request shape is invalid. Check required fields and field lengths.",
      ),
      zodError: result.error,
    };
  }

  return { ok: true, data: result.data };
}

export function safeErrorCodeFromStatus(status: number): PublicErrorCode {
  if (status === 413) return "payload_too_large";
  if (status === 429) return "rate_limited";
  return "invalid_request";
}
