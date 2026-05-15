import OpenAI from "openai";
import { hashValue } from "@/lib/security/env";

export type ApiKeySource = "authorization" | "environment" | "none";

export function createOpenAIClient(apiKey: string) {
  return new OpenAI({ apiKey });
}

export function resolveOpenAIKey(request: Request): {
  apiKey?: string;
  source: ApiKeySource;
  keyHash?: string;
} {
  const authorization = request.headers.get("authorization") ?? "";
  const match = authorization.match(/^Bearer\s+(.+)$/i);
  const byoKey = match?.[1]?.trim();

  if (byoKey) {
    return {
      apiKey: byoKey,
      source: "authorization",
      keyHash: hashValue(byoKey).slice(0, 32),
    };
  }

  const ownerKey = process.env.OPENAI_API_KEY?.trim();
  if (ownerKey) {
    return {
      apiKey: ownerKey,
      source: "environment",
      keyHash: hashValue(ownerKey).slice(0, 32),
    };
  }

  return { source: "none" };
}
