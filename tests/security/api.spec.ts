import { expect, test, type APIRequestContext, type APIResponse } from "@playwright/test";
import { createHash } from "node:crypto";

const ORIGIN = "http://127.0.0.1:3100";
const ENDPOINT = `${ORIGIN}/api/contact`;
const STATE_ENDPOINT = `${ORIGIN}/api/mock/state`;
const MOCK_FROM = "Portfolio <contact@example.invalid>";
const MOCK_TO = "owner@example.invalid";
const DEFAULT_IP = "203.0.113.10";

interface MockMail {
  from: string;
  to: string;
  replyTo: string;
  subject: string;
  text: string;
}

interface MockState {
  mails: MockMail[];
  rateLimit: {
    clients: Record<string, number>;
    global: number;
  };
}

interface ErrorBody {
  ok: false;
  code: string;
  fields: string[];
}

interface PostOptions {
  payload?: unknown;
  rawBody?: string;
  headers?: Record<string, string>;
  ip?: string | null;
  omitContentType?: boolean;
  omitOrigin?: boolean;
}

function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

function validPayload(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    name: "Ada Lovelace",
    email: "ada@example.com",
    message: "Hello from the test suite.",
    ...overrides,
  };
}

async function postContact(
  request: APIRequestContext,
  options: PostOptions = {},
): Promise<APIResponse> {
  const headers: Record<string, string> = {};
  if (!options.omitContentType) headers["Content-Type"] = "application/json";
  if (!options.omitOrigin) headers["Origin"] = ORIGIN;
  if (options.ip !== null) headers["X-Real-IP"] = options.ip ?? DEFAULT_IP;
  if (options.headers) Object.assign(headers, options.headers);

  const data =
    options.rawBody !== undefined
      ? options.rawBody
      : JSON.stringify("payload" in options ? options.payload : validPayload());

  return request.post(ENDPOINT, { headers, data });
}

async function getState(request: APIRequestContext): Promise<MockState> {
  const response = await request.get(STATE_ENDPOINT);
  expect(response.status()).toBe(200);
  return (await response.json()) as MockState;
}

async function resetState(request: APIRequestContext): Promise<void> {
  const response = await request.delete(STATE_ENDPOINT);
  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual({ ok: true });
}

async function expectErrorResponse(
  response: APIResponse,
  status: number,
  code: string,
  fields: string[] = [],
): Promise<{ text: string; body: ErrorBody }> {
  expect(response.status()).toBe(status);
  expect(response.headers()["cache-control"]).toBe("no-store");
  const text = await response.text();
  const body = JSON.parse(text) as ErrorBody;
  expect(Object.keys(body).sort()).toEqual(["code", "fields", "ok"]);
  expect(body.ok).toBe(false);
  expect(body.code).toBe(code);
  expect(Array.isArray(body.fields)).toBe(true);
  expect([...body.fields].sort()).toEqual([...fields].sort());
  return { text, body };
}

test.describe("contact API abuse and security", () => {
  test.describe.configure({ mode: "serial" });
  test.skip(
    ({ browserName }) => browserName !== "chromium",
    "stateful contact API mock state is exercised once in Chromium",
  );

  test.beforeEach(async ({ request }) => {
    await resetState(request);
  });

  test("stores one plain-text mail with fixed from/to, visitor reply-to, and hashed client key", async ({
    request,
  }) => {
    const response = await postContact(request);
    expect(response.status()).toBe(200);
    expect(response.headers()["cache-control"]).toBe("no-store");
    expect(await response.json()).toEqual({ ok: true });

    const state = await getState(request);
    expect(state.mails).toEqual([
      {
        from: MOCK_FROM,
        to: MOCK_TO,
        replyTo: "ada@example.com",
        subject: "Portfolio contact: Ada Lovelace",
        text: "Name: Ada Lovelace\nEmail: ada@example.com\n\nHello from the test suite.\n",
      },
    ]);
    expect(Object.keys(state.mails[0] ?? {})).toEqual([
      "from",
      "to",
      "replyTo",
      "subject",
      "text",
    ]);

    const hashes = Object.keys(state.rateLimit.clients);
    expect(hashes).toEqual([sha256(DEFAULT_IP)]);
    expect(hashes[0]).toMatch(/^[0-9a-f]{64}$/);
    expect(state.rateLimit.clients[hashes[0] ?? ""]).toBe(1);
    expect(state.rateLimit.global).toBe(1);

    const serialized = JSON.stringify(state);
    expect(serialized).not.toContain(DEFAULT_IP);
    expect(serialized).not.toContain("203.0.113");
  });

  test("trims text fields before formatting the mail", async ({ request }) => {
    const response = await postContact(request, {
      payload: {
        name: "  Ada Lovelace  ",
        email: "  ada@example.com ",
        message: "  Hello from the suite.  ",
      },
    });
    expect(response.status()).toBe(200);

    const state = await getState(request);
    expect(state.mails).toEqual([
      {
        from: MOCK_FROM,
        to: MOCK_TO,
        replyTo: "ada@example.com",
        subject: "Portfolio contact: Ada Lovelace",
        text: "Name: Ada Lovelace\nEmail: ada@example.com\n\nHello from the suite.\n",
      },
    ]);
  });

  test("honeypot filled returns normal success and sends nothing; non-string honeypot is rejected", async ({
    request,
  }) => {
    const response = await postContact(request, {
      payload: validPayload({ website: "https://spam.example" }),
    });
    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual({ ok: true });

    let state = await getState(request);
    expect(state.mails).toEqual([]);
    expect(state.rateLimit.global).toBe(1);

    const bad = await postContact(request, {
      ip: "203.0.113.11",
      payload: validPayload({ website: 42 }),
    });
    await expectErrorResponse(bad, 400, "invalid_body", ["website"]);

    state = await getState(request);
    expect(state.mails).toEqual([]);
  });

  test("XSS payloads are kept as plain text and never reflected in the response", async ({
    request,
  }) => {
    const script = "<script>window.__xss=1</script>";
    const img = "<img src=x onerror=\"window.__xss=1\">";

    const named = await postContact(request, {
      payload: validPayload({ name: script, message: `${img} hello there` }),
    });
    expect(named.status()).toBe(200);
    const namedText = await named.text();
    expect(namedText).not.toContain("__xss");
    expect(JSON.parse(namedText)).toEqual({ ok: true });

    const badEmail = await postContact(request, {
      ip: "203.0.113.12",
      payload: validPayload({ email: `${script}@example.com` }),
    });
    const badEmailResult = await expectErrorResponse(badEmail, 400, "invalid_body", [
      "email",
    ]);
    expect(badEmailResult.text).not.toContain("__xss");

    const messaged = await postContact(request, {
      ip: "203.0.113.13",
      payload: validPayload({ message: script }),
    });
    expect(messaged.status()).toBe(200);

    const state = await getState(request);
    expect(state.mails).toHaveLength(2);
    const first = state.mails[0];
    expect(first?.subject).toBe(`Portfolio contact: ${script}`);
    expect(first?.text).toBe(
      `Name: ${script}\nEmail: ada@example.com\n\n${img} hello there\n`,
    );
    const second = state.mails[1];
    expect(second?.text).toBe(
      `Name: Ada Lovelace\nEmail: ada@example.com\n\n${script}\n`,
    );
    for (const mail of state.mails) {
      expect(Object.keys(mail)).toEqual(["from", "to", "replyTo", "subject", "text"]);
      expect("html" in mail).toBe(false);
    }
  });

  test("strips CR/LF from header values and rejects CRLF in email", async ({
    request,
  }) => {
    const response = await postContact(request, {
      payload: validPayload({ name: "Ada\r\nBcc: attacker@example.com" }),
    });
    expect(response.status()).toBe(200);

    let state = await getState(request);
    expect(state.mails).toHaveLength(1);
    const mail = state.mails[0];
    expect(mail?.subject).toBe("Portfolio contact: AdaBcc: attacker@example.com");
    expect(mail?.subject).not.toMatch(/[\r\n]/);
    expect(mail?.from).toBe(MOCK_FROM);
    expect(mail?.to).toBe(MOCK_TO);
    expect(mail?.replyTo).toBe("ada@example.com");

    const bad = await postContact(request, {
      ip: "203.0.113.14",
      payload: validPayload({ email: "ada@example.com\r\nBcc: attacker@example.com" }),
    });
    const result = await expectErrorResponse(bad, 400, "invalid_body", ["email"]);
    expect(result.text).not.toContain("attacker@example.com");

    state = await getState(request);
    expect(state.mails).toHaveLength(1);
  });

  test("rejects bodies over 8 KB with 413, including chunked streams without Content-Length", async ({
    request,
  }) => {
    const big = await postContact(request, {
      payload: validPayload({ message: "a".repeat(9000) }),
    });
    await expectErrorResponse(big, 413, "payload_too_large");

    let state = await getState(request);
    expect(state.mails).toEqual([]);
    expect(state.rateLimit.global).toBe(1);

    const encoder = new TextEncoder();
    const bytes = encoder.encode(
      JSON.stringify(
        validPayload({ name: "Chunked", message: "b".repeat(9000) }),
      ),
    );
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        for (let offset = 0; offset < bytes.length; offset += 1024) {
          controller.enqueue(bytes.slice(offset, offset + 1024));
        }
        controller.close();
      },
    });
    const chunked = await fetch(ENDPOINT, {
      method: "POST",
      headers: {
        Origin: ORIGIN,
        "Content-Type": "application/json",
        "X-Real-IP": "203.0.113.15",
      },
      body: stream,
      duplex: "half",
    } as RequestInit & { duplex: "half" });
    expect(chunked.status).toBe(413);
    expect(chunked.headers.get("cache-control")).toBe("no-store");
    expect(await chunked.json()).toEqual({
      ok: false,
      code: "payload_too_large",
      fields: [],
    });

    state = await getState(request);
    expect(state.mails).toEqual([]);
    expect(state.rateLimit.global).toBe(2);

    // Exactly 8 KB is still accepted (padding whitespace after valid JSON).
    const boundaryBase = JSON.stringify(
      validPayload({ name: "Boundary", message: "boundary check" }),
    );
    const boundaryBody = boundaryBase + " ".repeat(8192 - Buffer.byteLength(boundaryBase));
    expect(Buffer.byteLength(boundaryBody)).toBe(8192);
    const boundary = await postContact(request, {
      ip: "203.0.113.16",
      rawBody: boundaryBody,
    });
    expect(boundary.status()).toBe(200);

    const overBoundary = await postContact(request, {
      ip: "203.0.113.16",
      rawBody: `${boundaryBody} `,
    });
    await expectErrorResponse(overBoundary, 413, "payload_too_large");
  });

  test("rejects malformed JSON, unknown keys, wrong shapes, and invalid fields with field names only", async ({
    request,
  }) => {
    const malformed = await postContact(request, {
      ip: "203.0.113.99",
      rawBody: "{not json",
    });
    const malformedResult = await expectErrorResponse(malformed, 400, "invalid_body");
    expect(malformedResult.text).not.toContain("not json");

    const cases: Array<{
      label: string;
      payload?: unknown;
      fields: string[];
      secret?: string;
    }> = [
      {
        label: "unknown key",
        payload: { ...validPayload(), extra: "secret-value" },
        fields: [],
        secret: "secret-value",
      },
      { label: "array body", payload: [], fields: [] },
      { label: "string body", payload: "hello", fields: [] },
      { label: "null body", payload: null, fields: [] },
      { label: "empty object", payload: {}, fields: ["name", "email", "message"] },
      {
        label: "wrong types",
        payload: { name: 42, email: ["a@b.co"], message: {} },
        fields: ["name", "email", "message"],
      },
      {
        label: "name too long",
        payload: validPayload({ name: "n".repeat(81) }),
        fields: ["name"],
      },
      {
        label: "name only whitespace",
        payload: validPayload({ name: "   " }),
        fields: ["name"],
      },
      {
        label: "invalid email",
        payload: validPayload({ email: "not-an-email" }),
        fields: ["email"],
        secret: "not-an-email",
      },
      {
        label: "email too long",
        payload: validPayload({ email: `${"a".repeat(250)}@example.com` }),
        fields: ["email"],
      },
      {
        label: "message too short",
        payload: validPayload({ message: "123456789" }),
        fields: ["message"],
        secret: "123456789",
      },
      {
        label: "message too long",
        payload: validPayload({ message: "m".repeat(2001) }),
        fields: ["message"],
      },
    ];

    for (const [index, item] of cases.entries()) {
      const response = await postContact(request, {
        ip: `203.0.113.${100 + index}`,
        payload: item.payload,
      });
      const result = await expectErrorResponse(
        response,
        400,
        "invalid_body",
        item.fields,
      );
      if (item.secret) {
        expect(result.text, item.label).not.toContain(item.secret);
      }
    }

    const state = await getState(request);
    expect(state.mails).toEqual([]);
    expect(state.rateLimit.global).toBe(cases.length + 1);
  });

  test("accepts the documented boundary lengths", async ({ request }) => {
    const cases: Array<{ payload: Record<string, unknown>; ip: string }> = [
      {
        payload: validPayload({ name: "N".repeat(80), message: "0123456789" }),
        ip: "203.0.113.20",
      },
      {
        payload: validPayload({ message: "m".repeat(2000) }),
        ip: "203.0.113.21",
      },
      {
        payload: validPayload({ email: `${"a".repeat(242)}@example.com` }),
        ip: "203.0.113.22",
      },
    ];

    for (const item of cases) {
      const response = await postContact(request, {
        ip: item.ip,
        payload: item.payload,
      });
      expect(response.status()).toBe(200);
      expect(await response.json()).toEqual({ ok: true });
    }

    expect((await getState(request)).mails).toHaveLength(cases.length);
  });

  test("returns 405, 415, and 403 for wrong method, content type, and origin without consuming rate limit", async ({
    request,
  }) => {
    for (const method of ["GET", "PUT", "PATCH", "DELETE", "OPTIONS"] as const) {
      const response = await request.fetch(ENDPOINT, {
        method,
        headers: { Origin: ORIGIN, "X-Real-IP": DEFAULT_IP },
      });
      expect(response.status(), method).toBe(405);
      expect(response.headers()["allow"]).toBe("POST");
      await expectErrorResponse(response, 405, "method_not_allowed");
    }

    for (const contentType of [
      "text/plain",
      "application/x-www-form-urlencoded",
      "application/json-patch+json",
      "",
    ]) {
      const response = await postContact(request, {
        headers: { "Content-Type": contentType },
      });
      await expectErrorResponse(response, 415, "unsupported_media_type");
    }

    // A body without any Content-Type header is also rejected.
    const missingType = await fetch(ENDPOINT, {
      method: "POST",
      headers: { Origin: ORIGIN, "X-Real-IP": "203.0.113.30" },
      body: new TextEncoder().encode(JSON.stringify(validPayload())),
    });
    expect(missingType.status).toBe(415);
    expect(await missingType.json()).toEqual({
      ok: false,
      code: "unsupported_media_type",
      fields: [],
    });

    for (const origin of [
      "https://evil.example",
      "http://localhost:3100",
      `${ORIGIN}.evil.example`,
      `${ORIGIN}/`,
      "",
    ]) {
      const response = await postContact(request, { headers: { Origin: origin } });
      await expectErrorResponse(response, 403, "forbidden_origin");
    }
    const missingOrigin = await postContact(request, { omitOrigin: true });
    await expectErrorResponse(missingOrigin, 403, "forbidden_origin");

    let state = await getState(request);
    expect(state.mails).toEqual([]);
    expect(state.rateLimit.global).toBe(0);
    expect(state.rateLimit.clients).toEqual({});

    // The same payload with a charset parameter and the exact origin succeeds and counts.
    const accepted = await postContact(request, {
      headers: { "Content-Type": "application/json; charset=utf-8" },
    });
    expect(accepted.status()).toBe(200);
    state = await getState(request);
    expect(state.rateLimit.global).toBe(1);
  });

  test("allows 5 requests per client per 10 minutes, then returns 429 with Retry-After and isolates clients", async ({
    request,
  }) => {
    for (let i = 0; i < 5; i++) {
      const response = await postContact(request, { ip: DEFAULT_IP });
      expect(response.status()).toBe(200);
    }

    const hash = sha256(DEFAULT_IP);
    let state = await getState(request);
    expect(state.mails).toHaveLength(5);
    expect(state.rateLimit).toEqual({ clients: { [hash]: 5 }, global: 5 });

    const sixth = await postContact(request, { ip: DEFAULT_IP });
    const sixthResult = await expectErrorResponse(sixth, 429, "rate_limited");
    expect(sixthResult.text).not.toContain("ada@example.com");
    const retryAfter = sixth.headers()["retry-after"];
    expect(retryAfter).toMatch(/^\d+$/);
    const retrySeconds = Number(retryAfter);
    expect(retrySeconds).toBeGreaterThanOrEqual(1);
    expect(retrySeconds).toBeLessThanOrEqual(600);

    state = await getState(request);
    expect(state.mails).toHaveLength(5);
    expect(state.rateLimit.clients[hash]).toBe(5);
    expect(state.rateLimit.global).toBe(5);

    const seventh = await postContact(request, { ip: DEFAULT_IP });
    await expectErrorResponse(seventh, 429, "rate_limited");

    const otherClient = await postContact(request, { ip: "203.0.113.99" });
    expect(otherClient.status()).toBe(200);
    expect((await getState(request)).mails).toHaveLength(6);

    // Without x-real-ip, the first x-forwarded-for entry is used.
    const forwarded = await postContact(request, {
      ip: null,
      headers: { "X-Forwarded-For": "198.51.100.7, 10.0.0.1" },
    });
    expect(forwarded.status()).toBe(200);
    const forwardedHash = sha256("198.51.100.7");
    const forwardedAgain = await postContact(request, {
      ip: null,
      headers: { "X-Forwarded-For": "198.51.100.7, 10.0.0.99" },
    });
    expect(forwardedAgain.status()).toBe(200);
    state = await getState(request);
    expect(state.rateLimit.clients[forwardedHash]).toBe(2);

    // The same IP through x-forwarded-for shares the bucket that x-real-ip filled.
    const blockedViaForwarded = await postContact(request, {
      ip: null,
      headers: { "X-Forwarded-For": `${DEFAULT_IP}, 10.0.0.1` },
    });
    await expectErrorResponse(blockedViaForwarded, 429, "rate_limited");

    state = await getState(request);
    const serialized = JSON.stringify(state);
    expect(serialized).not.toContain(DEFAULT_IP);
    expect(serialized).not.toContain("198.51.100.7");
  });

  test("caps all clients at 50 requests per day across IPs and resets cleanly", async ({
    request,
  }) => {
    for (let i = 0; i < 50; i++) {
      const response = await postContact(request, {
        ip: `198.51.100.${i + 1}`,
        payload: validPayload({ website: "bot" }),
      });
      expect(response.status(), `request ${i + 1}`).toBe(200);
    }

    let state = await getState(request);
    expect(state.mails).toEqual([]);
    expect(state.rateLimit.global).toBe(50);
    expect(Object.keys(state.rateLimit.clients)).toHaveLength(50);

    const blocked = await postContact(request, {
      ip: "198.51.100.250",
      payload: validPayload({ website: "bot" }),
    });
    await expectErrorResponse(blocked, 429, "rate_limited");
    const retryAfter = Number(blocked.headers()["retry-after"]);
    expect(retryAfter).toBeGreaterThanOrEqual(1);
    expect(retryAfter).toBeLessThanOrEqual(86400);

    state = await getState(request);
    expect(state.rateLimit.global).toBe(50);
    expect(state.mails).toEqual([]);

    await resetState(request);
    state = await getState(request);
    expect(state).toEqual({ mails: [], rateLimit: { clients: {}, global: 0 } });
  });

  test("mock state endpoint reports state, rejects other methods, and disables caching", async ({
    request,
  }) => {
    const initial = await request.get(STATE_ENDPOINT);
    expect(initial.status()).toBe(200);
    expect(initial.headers()["cache-control"]).toBe("no-store");
    expect(await initial.json()).toEqual({
      mails: [],
      rateLimit: { clients: {}, global: 0 },
    });

    await postContact(request);
    const afterPost = (await (await request.get(STATE_ENDPOINT)).json()) as MockState;
    expect(afterPost.mails).toHaveLength(1);

    for (const method of ["POST", "PUT", "PATCH"] as const) {
      const response = await request.fetch(STATE_ENDPOINT, { method });
      expect(response.status(), method).toBe(405);
      expect(response.headers()["allow"]).toBe("GET, DELETE");
      expect(response.headers()["cache-control"]).toBe("no-store");
      expect(await response.json()).toEqual({
        ok: false,
        code: "method_not_allowed",
        fields: [],
      });
    }

    const deleted = await request.delete(STATE_ENDPOINT);
    expect(deleted.status()).toBe(200);
    expect(deleted.headers()["cache-control"]).toBe("no-store");
    expect(await deleted.json()).toEqual({ ok: true });

    const afterDelete = await request.get(STATE_ENDPOINT);
    expect(await afterDelete.json()).toEqual({
      mails: [],
      rateLimit: { clients: {}, global: 0 },
    });
  });
});
