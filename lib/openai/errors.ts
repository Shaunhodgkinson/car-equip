import type { PublicErrorCode } from "@/lib/security/errors";

export class PublicOpenAIError extends Error {
  code: PublicErrorCode;
  status: number;

  constructor(code: PublicErrorCode, message: string, status: number) {
    super(message);
    this.name = "PublicOpenAIError";
    this.code = code;
    this.status = status;
  }
}

function statusFromError(error: unknown) {
  if (typeof error === "object" && error !== null && "status" in error) {
    const status = (error as { status?: unknown }).status;
    if (typeof status === "number") return status;
  }
  return undefined;
}

function isAbortError(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "name" in error &&
    (error as { name?: unknown }).name === "AbortError"
  );
}

export function isTransientOpenAIError(error: unknown) {
  const status = statusFromError(error);
  return status === 429 || (typeof status === "number" && status >= 500);
}

export function normalizeOpenAIError(error: unknown) {
  if (error instanceof PublicOpenAIError) return error;

  if (isAbortError(error)) {
    return new PublicOpenAIError(
      "openai_timeout",
      "The model request timed out. Try again in a moment.",
      504,
    );
  }

  const status = statusFromError(error);
  if (status === 401 || status === 403) {
    return new PublicOpenAIError(
      "openai_auth_failed",
      "The OpenAI key was rejected. Check the key and try again.",
      401,
    );
  }

  if (status === 429) {
    return new PublicOpenAIError(
      "openai_rate_limited",
      "The model provider is rate limiting this key. Try again shortly.",
      429,
    );
  }

  if (typeof status === "number" && status >= 500) {
    return new PublicOpenAIError(
      "openai_unavailable",
      "The model provider is temporarily unavailable. Try again shortly.",
      502,
    );
  }

  return new PublicOpenAIError(
    "generation_failed",
    "Briefing generation failed. Check configuration and try again.",
    502,
  );
}

export async function withOpenAIRetry<T>(
  operation: (signal: AbortSignal) => Promise<T>,
  options: { timeoutMs: number },
) {
  let lastError: unknown;

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), options.timeoutMs);

    try {
      return await operation(controller.signal);
    } catch (error) {
      lastError = error;
      if (attempt === 0 && isTransientOpenAIError(error)) {
        continue;
      }
      throw normalizeOpenAIError(error);
    } finally {
      clearTimeout(timeout);
    }
  }

  throw normalizeOpenAIError(lastError);
}
