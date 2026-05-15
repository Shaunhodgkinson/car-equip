import { hashValue, shortcutTokenHash } from "./env";

type Bucket = {
  count: number;
  resetAt: number;
};

const buckets = new Map<string, Bucket>();

type RateLimitOptions = {
  limit: number;
  windowMs: number;
  endpoint: string;
};

export type RateLimitResult = {
  ok: boolean;
  remaining: number;
  retryAfterSeconds: number;
  mode: "redis" | "memory" | "disabled";
  errorCode?: "rate_limit_unavailable";
};

export function getClientIp(request: Request) {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) return forwardedFor.split(",")[0]?.trim() || "unknown";
  return request.headers.get("x-real-ip") || "local";
}

function getBearerHash(request: Request) {
  const authorization = request.headers.get("authorization") ?? "";
  const match = authorization.match(/^Bearer\s+(.+)$/i);
  return match?.[1] ? hashValue(match[1].trim()).slice(0, 32) : undefined;
}

export function createRateLimitIdentity(request: Request, endpoint: string) {
  const ipHash = hashValue(getClientIp(request)).slice(0, 32);
  const credentialHash = shortcutTokenHash(request) ?? getBearerHash(request) ?? "anonymous";
  return `${endpoint}:${ipHash}:${credentialHash}`;
}

function memoryRateLimit(key: string, options: RateLimitOptions): RateLimitResult {
  const now = Date.now();
  const existing = buckets.get(key);

  if (!existing || existing.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + options.windowMs });
    return {
      ok: true,
      remaining: options.limit - 1,
      retryAfterSeconds: 0,
      mode: "memory",
    };
  }

  if (existing.count >= options.limit) {
    return {
      ok: false,
      remaining: 0,
      retryAfterSeconds: Math.ceil((existing.resetAt - now) / 1000),
      mode: "memory",
    };
  }

  existing.count += 1;
  return {
    ok: true,
    remaining: Math.max(0, options.limit - existing.count),
    retryAfterSeconds: 0,
    mode: "memory",
  };
}

async function redisRateLimit(
  key: string,
  options: RateLimitOptions,
  restUrl: string,
  token: string,
): Promise<RateLimitResult> {
  const now = Date.now();
  const windowStart = Math.floor(now / options.windowMs);
  const redisKey = `drive-oracle:rl:${key}:${windowStart}`;
  const windowSeconds = Math.ceil(options.windowMs / 1000);
  const retryAfterSeconds = Math.max(
    1,
    Math.ceil((options.windowMs - (now % options.windowMs)) / 1000),
  );

  const response = await fetch(`${restUrl.replace(/\/$/, "")}/pipeline`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify([
      ["INCR", redisKey],
      ["EXPIRE", redisKey, windowSeconds],
    ]),
    cache: "no-store",
  });

  if (!response.ok) {
    return {
      ok: false,
      remaining: 0,
      retryAfterSeconds: 10,
      mode: "redis",
      errorCode: "rate_limit_unavailable",
    };
  }

  const result = (await response.json()) as Array<{ result?: number }>;
  const count = Number(result[0]?.result ?? 0);

  if (count > options.limit) {
    return {
      ok: false,
      remaining: 0,
      retryAfterSeconds,
      mode: "redis",
    };
  }

  return {
    ok: true,
    remaining: Math.max(0, options.limit - count),
    retryAfterSeconds: 0,
    mode: "redis",
  };
}

export async function checkRateLimit(
  request: Request,
  options: RateLimitOptions,
): Promise<RateLimitResult> {
  const identity = createRateLimitIdentity(request, options.endpoint);
  const restUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();

  if (restUrl && token) {
    try {
      return await redisRateLimit(identity, options, restUrl, token);
    } catch {
      return {
        ok: false,
        remaining: 0,
        retryAfterSeconds: 10,
        mode: "redis",
        errorCode: "rate_limit_unavailable",
      };
    }
  }

  if (process.env.NODE_ENV !== "production") {
    return memoryRateLimit(identity, options);
  }

  return {
    ok: true,
    remaining: options.limit,
    retryAfterSeconds: 0,
    mode: "disabled",
  };
}
