import { NextResponse } from "next/server";

export type PublicErrorCode =
  | "invalid_json"
  | "invalid_request"
  | "payload_too_large"
  | "rate_limited"
  | "rate_limit_unavailable"
  | "shortcut_secret_required"
  | "openai_key_missing"
  | "openai_auth_failed"
  | "openai_rate_limited"
  | "openai_unavailable"
  | "openai_timeout"
  | "generation_failed";

export type PublicError = {
  error: {
    code: PublicErrorCode;
    message: string;
  };
};

export function errorPayload(code: PublicErrorCode, message: string): PublicError {
  return { error: { code, message } };
}

export function jsonError(
  code: PublicErrorCode,
  message: string,
  status: number,
  init?: ResponseInit,
) {
  return NextResponse.json(errorPayload(code, message), {
    ...init,
    status,
  });
}
