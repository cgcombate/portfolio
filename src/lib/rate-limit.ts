import { createHash } from "node:crypto";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import {
  CLIENT_LIMIT,
  CLIENT_WINDOW_MS,
  GLOBAL_LIMIT,
  GLOBAL_WINDOW_MS,
} from "./contact-rules";
import type { ResolvedContactConfig } from "./env";
import { getContactState } from "./mock-state";

export type RateLimitOutcome =
  | { status: "allowed" }
  | { status: "limited"; retryAfterSeconds: number }
  | { status: "unavailable" };

/**
 * Derives the rate-limit client key as SHA-256 of the client IP. Forwarding
 * headers are trusted only when the deployment sets them (Vercel) or in mock
 * mode; elsewhere every local request shares one constant bucket.
 */
export function resolveClientId(headers: Headers, trustProxy: boolean): string {
  let ip = "local";
  if (trustProxy) {
    const realIp = headers.get("x-real-ip")?.trim() ?? "";
    const forwarded =
      headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "";
    ip = realIp !== "" ? realIp : forwarded !== "" ? forwarded : "unknown";
  }
  return createHash("sha256").update(ip).digest("hex");
}

export function retryAfterSeconds(
  resetAtMs: number,
  now: number = Date.now(),
): number {
  return Math.max(1, Math.ceil((resetAtMs - now) / 1000));
}

/**
 * Local sliding-window limiter backed by in-process timestamp logs. Used in
 * mock mode and in development without Redis; not shared across instances.
 */
export function checkMemoryRateLimit(
  clientId: string,
  now: number = Date.now(),
): RateLimitOutcome {
  const { rate } = getContactState();

  const clientLog = (rate.clients[clientId] ?? []).filter(
    (timestamp) => timestamp > now - CLIENT_WINDOW_MS,
  );
  rate.clients[clientId] = clientLog;
  if (clientLog.length >= CLIENT_LIMIT) {
    const oldest = clientLog[0];
    if (oldest !== undefined) {
      return {
        status: "limited",
        retryAfterSeconds: retryAfterSeconds(oldest + CLIENT_WINDOW_MS, now),
      };
    }
  }
  clientLog.push(now);

  const globalLog = rate.global.filter(
    (timestamp) => timestamp > now - GLOBAL_WINDOW_MS,
  );
  rate.global = globalLog;
  if (globalLog.length >= GLOBAL_LIMIT) {
    const oldest = globalLog[0];
    if (oldest !== undefined) {
      return {
        status: "limited",
        retryAfterSeconds: retryAfterSeconds(oldest + GLOBAL_WINDOW_MS, now),
      };
    }
  }
  globalLog.push(now);

  return { status: "allowed" };
}

export interface RateLimiterLike {
  limit(identifier: string): Promise<{
    success: boolean;
    reset: number;
    reason?: string | undefined;
  }>;
}

export interface RateLimiterPair {
  client: RateLimiterLike;
  global: RateLimiterLike;
}

/**
 * Applies the per-client limit first, then the global limit. A timeout reason
 * or thrown error means the limiter is unavailable and the request fails closed.
 */
export async function runRateLimitPair(
  limiters: RateLimiterPair,
  clientId: string,
): Promise<RateLimitOutcome> {
  try {
    const clientResult = await limiters.client.limit(clientId);
    if (clientResult.reason === "timeout") return { status: "unavailable" };
    if (!clientResult.success) {
      return {
        status: "limited",
        retryAfterSeconds: retryAfterSeconds(clientResult.reset),
      };
    }

    const globalResult = await limiters.global.limit("global");
    if (globalResult.reason === "timeout") return { status: "unavailable" };
    if (!globalResult.success) {
      return {
        status: "limited",
        retryAfterSeconds: retryAfterSeconds(globalResult.reset),
      };
    }

    return { status: "allowed" };
  } catch {
    return { status: "unavailable" };
  }
}

interface UpstashLimiters extends RateLimiterPair {
  cacheKey: string;
  client: Ratelimit;
  global: Ratelimit;
}

type GlobalWithLimiters = typeof globalThis & {
  __portfolio_contact_limiters__?: UpstashLimiters;
};

function getUpstashLimiters(url: string, token: string): UpstashLimiters {
  const store = globalThis as GlobalWithLimiters;
  const cacheKey = createHash("sha256")
    .update(`${url}\n${token}`)
    .digest("hex");
  const existing = store.__portfolio_contact_limiters__;
  if (existing !== undefined && existing.cacheKey === cacheKey) {
    return existing;
  }

  const redis = new Redis({ url, token });
  const limiters: UpstashLimiters = {
    cacheKey,
    client: new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(CLIENT_LIMIT, "10 m"),
      prefix: "portfolio:contact:client",
      timeout: 3000,
    }),
    global: new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(GLOBAL_LIMIT, "1 d"),
      prefix: "portfolio:contact:global",
      timeout: 3000,
    }),
  };
  store.__portfolio_contact_limiters__ = limiters;
  return limiters;
}

export async function checkRateLimit(
  config: ResolvedContactConfig,
  clientId: string,
): Promise<RateLimitOutcome> {
  if (config.rateLimit.provider === "memory") {
    return checkMemoryRateLimit(clientId);
  }
  return runRateLimitPair(
    getUpstashLimiters(config.rateLimit.url, config.rateLimit.token),
    clientId,
  );
}
