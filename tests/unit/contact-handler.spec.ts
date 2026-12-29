import { expect, test } from "@playwright/test";
import { createHash } from "node:crypto";
import {
  contactMethodNotAllowed,
  handleContactPost,
  type ContactDeps,
} from "../../src/lib/contact-handler";
import type { ContactMessage } from "../../src/lib/contact-schema";
import type {
  ContactConfig,
  ResolvedContactConfig,
} from "../../src/lib/env";
import {
  getContactState,
  recordMockMail,
  resetContactState,
  type MockMail,
} from "../../src/lib/mock-state";
import { handleMockState } from "../../src/lib/mock-state-handler";
import type { RateLimitOutcome } from "../../src/lib/rate-limit";

const SITE_ORIGIN = "https://portfolio.example";

const mockConfig: ResolvedContactConfig = {
  ok: true,
  mode: "development",
  mock: true,
  trustProxy: true,
  siteOrigin: SITE_ORIGIN,
  mail: {
    provider: "mock",
    from: "Portfolio <contact@example.invalid>",
    to: "owner@example.invalid",
  },
  rateLimit: { provider: "memory" },
};

const realDevConfig: ResolvedContactConfig = {
  ...mockConfig,
  mock: false,
  mail: {
    provider: "resend",
    apiKey: "re_test_key",
    from: "Portfolio <contact@portfolio.example>",
    to: "owner@example.com",
  },
};

interface Harness {
  deps: ContactDeps;
  rateCalls: Array<{ config: ResolvedContactConfig; clientId: string }>;
  delivered: Array<{ config: ResolvedContactConfig; message: ContactMessage }>;
}

function makeHarness(
  options: {
    config?: ContactConfig;
    rate?: RateLimitOutcome | (() => Promise<RateLimitOutcome>);
    deliver?: () => Promise<void>;
  } = {},
): Harness {
  const rateCalls: Harness["rateCalls"] = [];
  const delivered: Harness["delivered"] = [];
  const deps: ContactDeps = {
    resolveConfig: () => options.config ?? mockConfig,
    rateLimit: async (config, clientId) => {
      rateCalls.push({ config, clientId });
      const rate = options.rate ?? { status: "allowed" };
      return typeof rate === "function" ? rate() : rate;
    },
    deliver: async (config, message) => {
      delivered.push({ config, message });
      if (options.deliver) await options.deliver();
    },
  };
  return { deps, rateCalls, delivered };
}

function makeRequest(
  body: string,
  headers: Record<string, string> = {},
): Request {
  return new Request(`${SITE_ORIGIN}/api/contact`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Origin: SITE_ORIGIN,
      "X-Real-IP": "203.0.113.7",
      ...headers,
    },
    body,
  });
}

function validBody(overrides: Record<string, unknown> = {}): string {
  return JSON.stringify({
    name: "Ada Lovelace",
    email: "ada@example.com",
    message: "Hello from the test suite.",
    ...overrides,
  });
}

test("returns 503 unavailable when config is invalid, before any rate limit or delivery", async () => {
  const harness = makeHarness({
    config: { ok: false, reason: "mock_forbidden" },
  });
  const response = await handleContactPost(
    makeRequest(validBody()),
    harness.deps,
  );

  expect(response.status).toBe(503);
  expect(response.headers.get("cache-control")).toBe("no-store");
  expect(await response.json()).toEqual({
    ok: false,
    code: "unavailable",
    fields: [],
  });
  expect(harness.rateCalls).toEqual([]);
  expect(harness.delivered).toEqual([]);
});

test("delivers a trimmed message, hashes the client key, and returns only ok", async () => {
  const harness = makeHarness();
  const response = await handleContactPost(
    makeRequest(
      JSON.stringify({
        name: "  Ada Lovelace  ",
        email: " ada@example.com ",
        message: "  Hello from the test suite.  ",
      }),
      { "Content-Type": "application/json; charset=utf-8" },
    ),
    harness.deps,
  );

  expect(response.status).toBe(200);
  expect(response.headers.get("cache-control")).toBe("no-store");
  expect(await response.json()).toEqual({ ok: true });

  expect(harness.delivered).toHaveLength(1);
  const delivered = harness.delivered[0];
  expect(delivered?.config).toBe(mockConfig);
  expect(delivered?.message).toEqual({
    name: "Ada Lovelace",
    email: "ada@example.com",
    message: "Hello from the test suite.",
    website: "",
  });

  expect(harness.rateCalls).toHaveLength(1);
  const expectedId = createHash("sha256").update("203.0.113.7").digest("hex");
  expect(harness.rateCalls[0]?.clientId).toBe(expectedId);
  expect(harness.rateCalls[0]?.clientId).not.toContain("203.0.113.7");
});

test("rejects wrong content type and origin before rate limiting or delivery", async () => {
  const harness = makeHarness();

  for (const contentType of [
    undefined,
    "",
    "text/plain",
    "application/x-www-form-urlencoded",
    "application/json-patch+json",
  ]) {
    const headers: Record<string, string> = {};
    if (contentType !== undefined) headers["Content-Type"] = contentType;
    const response = await handleContactPost(
      new Request(`${SITE_ORIGIN}/api/contact`, {
        method: "POST",
        headers: { Origin: SITE_ORIGIN, ...headers },
        body: validBody(),
      }),
      harness.deps,
    );
    expect(response.status).toBe(415);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(await response.json()).toEqual({
      ok: false,
      code: "unsupported_media_type",
      fields: [],
    });
  }

  for (const origin of [undefined, "", "https://evil.example", `${SITE_ORIGIN}/`]) {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (origin !== undefined) headers["Origin"] = origin;
    const response = await handleContactPost(
      new Request(`${SITE_ORIGIN}/api/contact`, {
        method: "POST",
        headers,
        body: validBody(),
      }),
      harness.deps,
    );
    expect(response.status).toBe(403);
    expect(await response.json()).toEqual({
      ok: false,
      code: "forbidden_origin",
      fields: [],
    });
  }

  expect(harness.rateCalls).toEqual([]);
  expect(harness.delivered).toEqual([]);
});

test("returns 503 when the limiter is unavailable and 429 with Retry-After when limited", async () => {
  const unavailable = makeHarness({ rate: { status: "unavailable" } });
  const unavailableResponse = await handleContactPost(
    makeRequest(validBody()),
    unavailable.deps,
  );
  expect(unavailableResponse.status).toBe(503);
  expect(await unavailableResponse.json()).toEqual({
    ok: false,
    code: "unavailable",
    fields: [],
  });
  expect(unavailable.delivered).toEqual([]);

  const throwing = makeHarness({
    rate: async () => {
      throw new Error("limiter crashed");
    },
  });
  const throwingResponse = await handleContactPost(
    makeRequest(validBody()),
    throwing.deps,
  );
  expect(throwingResponse.status).toBe(503);
  expect(throwing.delivered).toEqual([]);

  const limited = makeHarness({
    rate: { status: "limited", retryAfterSeconds: 77 },
  });
  const limitedResponse = await handleContactPost(
    makeRequest(validBody()),
    limited.deps,
  );
  expect(limitedResponse.status).toBe(429);
  expect(limitedResponse.headers.get("cache-control")).toBe("no-store");
  expect(limitedResponse.headers.get("retry-after")).toBe("77");
  expect(await limitedResponse.json()).toEqual({
    ok: false,
    code: "rate_limited",
    fields: [],
  });
  expect(limited.delivered).toEqual([]);
});

test("returns 502 send_failed without provider details when delivery throws", async () => {
  const harness = makeHarness({
    deliver: async () => {
      throw new Error("provider exploded: secret detail");
    },
  });
  const response = await handleContactPost(
    makeRequest(validBody()),
    harness.deps,
  );

  expect(response.status).toBe(502);
  expect(response.headers.get("cache-control")).toBe("no-store");
  const text = await response.text();
  expect(text).not.toContain("provider");
  expect(text).not.toContain("secret");
  expect(JSON.parse(text)).toEqual({
    ok: false,
    code: "send_failed",
    fields: [],
  });
});

test("honeypot submissions return success and are not delivered", async () => {
  const harness = makeHarness();
  const response = await handleContactPost(
    makeRequest(validBody({ website: "https://spam.example" })),
    harness.deps,
  );

  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ ok: true });
  expect(harness.rateCalls).toHaveLength(1);
  expect(harness.delivered).toEqual([]);
});

test("validation failures return only field names and never deliver", async () => {
  const harness = makeHarness();

  const malformed = await handleContactPost(
    makeRequest("{not json"),
    harness.deps,
  );
  expect(malformed.status).toBe(400);
  expect(await malformed.json()).toEqual({
    ok: false,
    code: "invalid_body",
    fields: [],
  });

  const unknownKey = await handleContactPost(
    makeRequest(validBody({ extra: "secret-value" })),
    harness.deps,
  );
  expect(unknownKey.status).toBe(400);
  const unknownText = await unknownKey.text();
  expect(unknownText).not.toContain("secret-value");
  expect(JSON.parse(unknownText)).toEqual({
    ok: false,
    code: "invalid_body",
    fields: [],
  });

  const badFields = await handleContactPost(
    makeRequest(JSON.stringify({ name: 1, email: "nope", message: "short" })),
    harness.deps,
  );
  expect(badFields.status).toBe(400);
  const badText = await badFields.text();
  expect(badText).not.toContain("nope");
  expect(JSON.parse(badText)).toEqual({
    ok: false,
    code: "invalid_body",
    fields: ["name", "email", "message"],
  });

  expect(harness.delivered).toEqual([]);
});

test("contactMethodNotAllowed returns 405 with Allow: POST", async () => {
  const response = contactMethodNotAllowed();
  expect(response.status).toBe(405);
  expect(response.headers.get("allow")).toBe("POST");
  expect(response.headers.get("cache-control")).toBe("no-store");
  expect(await response.json()).toEqual({
    ok: false,
    code: "method_not_allowed",
    fields: [],
  });
});

test("mock state route is 404 unless mock mode is active", async () => {
  for (const method of ["GET", "DELETE", "POST"]) {
    for (const config of [
      { ok: false, reason: "mock_forbidden" } as ContactConfig,
      realDevConfig,
    ]) {
      const response = handleMockState(method, () => config);
      expect(response.status).toBe(404);
      expect(response.headers.get("cache-control")).toBe("no-store");
      expect(await response.json()).toEqual({
        ok: false,
        code: "not_found",
        fields: [],
      });
    }
  }
});

test("mock state route exposes mails and counts, rejects other methods, and resets", async () => {
  resetContactState();
  const mail: MockMail = {
    from: "Portfolio <contact@example.invalid>",
    to: "owner@example.invalid",
    replyTo: "ada@example.com",
    subject: "Portfolio contact: Ada Lovelace",
    text: "Name: Ada Lovelace\nEmail: ada@example.com\n\nHello from the test suite.\n",
  };
  recordMockMail(mail);
  getContactState().rate.clients["abc123"] = [Date.now()];
  getContactState().rate.global = [Date.now()];

  const getResponse = handleMockState("GET", () => mockConfig);
  expect(getResponse.status).toBe(200);
  expect(getResponse.headers.get("cache-control")).toBe("no-store");
  expect(getResponse.headers.get("content-type")).toBe("application/json");
  expect(await getResponse.json()).toEqual({
    mails: [mail],
    rateLimit: { clients: { abc123: 1 }, global: 1 },
  });

  for (const method of ["POST", "PUT", "PATCH", "OPTIONS"]) {
    const response = handleMockState(method, () => mockConfig);
    expect(response.status).toBe(405);
    expect(response.headers.get("allow")).toBe("GET, DELETE");
    expect(await response.json()).toEqual({
      ok: false,
      code: "method_not_allowed",
      fields: [],
    });
  }

  const head = handleMockState("HEAD", () => mockConfig);
  expect(head.status).toBe(200);
  expect(await head.text()).toBe("");

  const deleteResponse = handleMockState("DELETE", () => mockConfig);
  expect(deleteResponse.status).toBe(200);
  expect(deleteResponse.headers.get("cache-control")).toBe("no-store");
  expect(await deleteResponse.json()).toEqual({ ok: true });

  const afterReset = handleMockState("GET", () => mockConfig);
  expect(await afterReset.json()).toEqual({
    mails: [],
    rateLimit: { clients: {}, global: 0 },
  });
});
