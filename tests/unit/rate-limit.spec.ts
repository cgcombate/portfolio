import { expect, test } from "@playwright/test";
import { createHash } from "node:crypto";
import {
  CLIENT_LIMIT,
  CLIENT_WINDOW_MS,
  GLOBAL_LIMIT,
  GLOBAL_WINDOW_MS,
} from "../../src/lib/contact-rules";
import { getContactState, resetContactState } from "../../src/lib/mock-state";
import {
  checkMemoryRateLimit,
  resolveClientId,
  retryAfterSeconds,
  runRateLimitPair,
  type RateLimiterLike,
  type RateLimitOutcome,
} from "../../src/lib/rate-limit";

function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

interface FakeLimiter {
  limiter: RateLimiterLike;
  calls: string[];
}

function fakeLimiter(
  handler: (identifier: string) =>
    | Promise<{ success: boolean; reset: number; reason?: string | undefined }>
    | { success: boolean; reset: number; reason?: string | undefined },
): FakeLimiter {
  const calls: string[] = [];
  return {
    calls,
    limiter: {
      async limit(identifier: string) {
        calls.push(identifier);
        return handler(identifier);
      },
    },
  };
}

test.beforeEach(() => {
  resetContactState();
});

test("resolveClientId trusts forwarding headers only when allowed and hashes the IP", () => {
  const headers = new Headers({
    "x-real-ip": " 203.0.113.10 ",
    "x-forwarded-for": "198.51.100.1, 10.0.0.1",
  });

  expect(resolveClientId(headers, false)).toBe(sha256("local"));
  expect(resolveClientId(new Headers(), false)).toBe(sha256("local"));
  expect(resolveClientId(headers, true)).toBe(sha256("203.0.113.10"));

  const forwardedOnly = new Headers({
    "x-forwarded-for": " 198.51.100.1 , 10.0.0.1",
  });
  expect(resolveClientId(forwardedOnly, true)).toBe(sha256("198.51.100.1"));
  expect(resolveClientId(new Headers(), true)).toBe(sha256("unknown"));
});

test("memory limiter allows 5 per client per 10 minutes and slides", () => {
  const t0 = 1_700_000_000_000;
  for (let i = 0; i < CLIENT_LIMIT; i++) {
    expect(checkMemoryRateLimit("client-a", t0 + i * 1000)).toEqual({
      status: "allowed",
    });
  }

  const blocked = checkMemoryRateLimit("client-a", t0 + 5000);
  expect(blocked).toEqual({ status: "limited", retryAfterSeconds: 595 });

  const stillBlocked = checkMemoryRateLimit("client-a", t0 + CLIENT_WINDOW_MS - 1);
  expect(stillBlocked).toEqual({ status: "limited", retryAfterSeconds: 1 });

  // At exactly one window after the oldest request, that slot frees up.
  expect(checkMemoryRateLimit("client-a", t0 + CLIENT_WINDOW_MS)).toEqual({
    status: "allowed",
  });

  // A different client has its own bucket.
  expect(checkMemoryRateLimit("client-b", t0 + CLIENT_WINDOW_MS)).toEqual({
    status: "allowed",
  });

  const state = getContactState();
  expect(state.rate.clients["client-a"]).toHaveLength(CLIENT_LIMIT);
  expect(state.rate.clients["client-b"]).toHaveLength(1);
});

test("memory limiter caps all clients at 50 per day and recovers after a day", () => {
  const t0 = 1_700_000_000_000;
  for (let i = 0; i < GLOBAL_LIMIT; i++) {
    expect(checkMemoryRateLimit(`client-${i}`, t0)).toEqual({ status: "allowed" });
  }

  const blocked = checkMemoryRateLimit("client-50", t0);
  expect(blocked).toEqual({ status: "limited", retryAfterSeconds: 86400 });

  // The per-client check passed before the global one rejected, matching Upstash.
  const state = getContactState();
  expect(state.rate.global).toHaveLength(GLOBAL_LIMIT);
  expect(state.rate.clients["client-50"]).toHaveLength(1);

  expect(checkMemoryRateLimit("client-51", t0 + GLOBAL_WINDOW_MS - 1)).toEqual({
    status: "limited",
    retryAfterSeconds: 1,
  });
  expect(checkMemoryRateLimit("client-51", t0 + GLOBAL_WINDOW_MS)).toEqual({
    status: "allowed",
  });
});

test("runRateLimitPair allows when both limits pass and names the global bucket", async () => {
  const client = fakeLimiter(() => ({ success: true, reset: Date.now() + 1000 }));
  const global = fakeLimiter(() => ({ success: true, reset: Date.now() + 1000 }));

  const result = await runRateLimitPair(
    { client: client.limiter, global: global.limiter },
    "client-hash",
  );

  expect(result).toEqual({ status: "allowed" });
  expect(client.calls).toEqual(["client-hash"]);
  expect(global.calls).toEqual(["global"]);
});

test("runRateLimitPair returns retryAfterSeconds from the failing client limit", async () => {
  const now = Date.now();
  const client = fakeLimiter(() => ({ success: false, reset: now + 3000 }));
  const global = fakeLimiter(() => ({ success: true, reset: now + 1000 }));

  const result: RateLimitOutcome = await runRateLimitPair(
    { client: client.limiter, global: global.limiter },
    "client-hash",
  );

  expect(result.status).toBe("limited");
  if (result.status === "limited") {
    expect(result.retryAfterSeconds).toBeGreaterThanOrEqual(1);
    expect(result.retryAfterSeconds).toBeLessThanOrEqual(3);
  }
  expect(global.calls).toEqual([]);
});

test("runRateLimitPair treats timeout reasons and thrown errors as unavailable", async () => {
  const timeoutClient = fakeLimiter(() => ({
    success: true,
    reset: 0,
    reason: "timeout",
  }));
  const unusedGlobal = fakeLimiter(() => ({ success: true, reset: 0 }));

  expect(
    await runRateLimitPair(
      { client: timeoutClient.limiter, global: unusedGlobal.limiter },
      "client-hash",
    ),
  ).toEqual({ status: "unavailable" });
  expect(unusedGlobal.calls).toEqual([]);

  const okClient = fakeLimiter(() => ({ success: true, reset: Date.now() + 1000 }));
  const timeoutGlobal = fakeLimiter(() => ({
    success: true,
    reset: 0,
    reason: "timeout",
  }));
  expect(
    await runRateLimitPair(
      { client: okClient.limiter, global: timeoutGlobal.limiter },
      "client-hash",
    ),
  ).toEqual({ status: "unavailable" });

  const throwingClient = fakeLimiter(() => {
    throw new Error("redis down");
  });
  expect(
    await runRateLimitPair(
      { client: throwingClient.limiter, global: unusedGlobal.limiter },
      "client-hash",
    ),
  ).toEqual({ status: "unavailable" });

  const throwingGlobal = fakeLimiter(() => {
    throw new Error("redis down");
  });
  expect(
    await runRateLimitPair(
      { client: okClient.limiter, global: throwingGlobal.limiter },
      "client-hash",
    ),
  ).toEqual({ status: "unavailable" });
});

test("runRateLimitPair reports the global retry and never returns under one second", async () => {
  const now = Date.now();
  const client = fakeLimiter(() => ({ success: true, reset: now + 1000 }));
  const global = fakeLimiter(() => ({ success: false, reset: now + 60_000 }));

  const result = await runRateLimitPair(
    { client: client.limiter, global: global.limiter },
    "client-hash",
  );
  expect(result.status).toBe("limited");
  if (result.status === "limited") {
    expect(result.retryAfterSeconds).toBeGreaterThanOrEqual(59);
    expect(result.retryAfterSeconds).toBeLessThanOrEqual(60);
  }

  expect(retryAfterSeconds(now - 5000, now)).toBe(1);
});
