import { isProduction } from "./env";

type SafeLogEvent = {
  endpoint: string;
  status: number;
  durationMs: number;
  mode?: "mock" | "owner" | "byo" | "none";
  errorCode?: string;
  rateLimitMode?: string;
};

export function logRequest(event: SafeLogEvent) {
  const safeEvent = {
    endpoint: event.endpoint,
    status: event.status,
    durationMs: Math.round(event.durationMs),
    mode: event.mode,
    errorCode: event.errorCode,
    rateLimitMode: event.rateLimitMode,
  };

  if (isProduction()) {
    console.info("drive-oracle.request", safeEvent);
    return;
  }

  console.info("drive-oracle.request", safeEvent);
}
