import { expect, test } from "@playwright/test";
import {
  MOCK_MAIL_FROM,
  MOCK_MAIL_TO,
  resolveContactConfig,
  type ContactConfig,
  type ResolvedContactConfig,
} from "../../src/lib/env";

const productionEnv = {
  SITE_URL: "https://portfolio.example",
  VERCEL_ENV: "production",
  RESEND_API_KEY: "re_test_key",
  CONTACT_TO: "owner@example.com",
  CONTACT_FROM: "Portfolio <contact@portfolio.example>",
  UPSTASH_REDIS_REST_URL: "https://redis.example.upstash.io",
  UPSTASH_REDIS_REST_TOKEN: "redis-token",
} as const;

type RawEnv = Record<string, string | undefined>;

function without(env: RawEnv, ...keys: string[]): RawEnv {
  const copy: RawEnv = { ...env };
  for (const key of keys) delete copy[key];
  return copy;
}

function expectInvalid(config: ContactConfig): string {
  expect(config.ok).toBe(false);
  if (config.ok) throw new Error("expected invalid contact config");
  return config.reason;
}

function expectValid(config: ContactConfig): ResolvedContactConfig {
  if (!config.ok) {
    throw new Error(`expected valid contact config, got ${config.reason}`);
  }
  return config;
}

test("mock mode is allowed in development and uses .invalid defaults", () => {
  const config = expectValid(
    resolveContactConfig({ SITE_URL: "https://portfolio.example", CONTACT_MOCK: "1" }),
  );
  expect(config).toEqual({
    ok: true,
    mode: "development",
    mock: true,
    trustProxy: true,
    siteOrigin: "https://portfolio.example",
    mail: { provider: "mock", from: MOCK_MAIL_FROM, to: MOCK_MAIL_TO },
    rateLimit: { provider: "memory" },
  });
  expect(config.mail.from).toContain(".invalid");
  expect(config.mail.to).toContain(".invalid");

  const explicit = expectValid(
    resolveContactConfig({
      SITE_URL: "http://127.0.0.1:3100/",
      VERCEL_ENV: "development",
      VERCEL: "1",
      CONTACT_MOCK: "1",
      CONTACT_FROM: "Test <contact@example.invalid>",
      CONTACT_TO: "owner@example.invalid",
      UPSTASH_REDIS_REST_URL: "https://ignored.example",
      UPSTASH_REDIS_REST_TOKEN: "ignored",
      RESEND_API_KEY: "ignored",
    }),
  );
  expect(explicit.mode).toBe("development");
  expect(explicit.siteOrigin).toBe("http://127.0.0.1:3100");
  expect(explicit.mail).toEqual({
    provider: "mock",
    from: "Test <contact@example.invalid>",
    to: "owner@example.invalid",
  });
  expect(explicit.rateLimit).toEqual({ provider: "memory" });
  expect(explicit.trustProxy).toBe(true);
});

test("mock mode is impossible in production and preview", () => {
  expect(
    expectInvalid(
      resolveContactConfig({
        ...productionEnv,
        CONTACT_MOCK: "1",
      }),
    ),
  ).toBe("mock_forbidden");
  expect(
    expectInvalid(
      resolveContactConfig({
        ...productionEnv,
        VERCEL_ENV: "preview",
        CONTACT_MOCK: "1",
      }),
    ),
  ).toBe("mock_forbidden");
  // Even without real credentials, asking for mock in production fails closed.
  expect(
    expectInvalid(
      resolveContactConfig({
        SITE_URL: productionEnv.SITE_URL,
        VERCEL_ENV: "production",
        CONTACT_MOCK: "1",
      }),
    ),
  ).toBe("mock_forbidden");
  expect(
    expectInvalid(
      resolveContactConfig({
        SITE_URL: productionEnv.SITE_URL,
        VERCEL_ENV: "staging",
      }),
    ),
  ).toBe("unknown_vercel_env");
});

test("SITE_URL is required and must be an http(s) URL in every mode", () => {
  for (const SITE_URL of [undefined, "", "not a url", "ftp://example.com"]) {
    expect(
      expectInvalid(
        resolveContactConfig({
          SITE_URL,
          CONTACT_MOCK: "1",
        }),
      ),
    ).toBe("invalid_site_url");
    expect(
      expectInvalid(
        resolveContactConfig({
          ...productionEnv,
          SITE_URL,
        }),
      ),
    ).toBe("invalid_site_url");
  }
});

test("production requires mail and Upstash credentials and fails closed", () => {
  const config = expectValid(resolveContactConfig(productionEnv));
  expect(config).toEqual({
    ok: true,
    mode: "production",
    mock: false,
    trustProxy: true,
    siteOrigin: "https://portfolio.example",
    mail: {
      provider: "resend",
      apiKey: "re_test_key",
      from: "Portfolio <contact@portfolio.example>",
      to: "owner@example.com",
    },
    rateLimit: {
      provider: "upstash",
      url: "https://redis.example.upstash.io",
      token: "redis-token",
    },
  });

  for (const key of [
    "SITE_URL",
    "RESEND_API_KEY",
    "CONTACT_TO",
    "CONTACT_FROM",
    "UPSTASH_REDIS_REST_URL",
    "UPSTASH_REDIS_REST_TOKEN",
  ]) {
    const env = without(productionEnv, key);
    const invalid = expectInvalid(resolveContactConfig(env));
    expect([
      "invalid_site_url",
      "missing_mail_config",
      "incomplete_redis_config",
      "missing_redis_config",
    ]).toContain(invalid);
  }
});

test("preview requires Redis and rejects mock mode", () => {
  const previewEnv = { ...productionEnv, VERCEL_ENV: "preview" };
  const config = expectValid(resolveContactConfig(previewEnv));
  expect(config.mode).toBe("preview");
  expect(config.rateLimit.provider).toBe("upstash");

  expect(
    expectInvalid(resolveContactConfig(without(previewEnv, "UPSTASH_REDIS_REST_TOKEN"))),
  ).toBe("incomplete_redis_config");
  expect(
    expectInvalid(resolveContactConfig({ ...previewEnv, CONTACT_MOCK: "1" })),
  ).toBe("mock_forbidden");
});

test("development without mock requires mail, allows memory Redis, and marks proxy trust", () => {
  const devEnv = without(productionEnv, "VERCEL_ENV");
  const noRedis = without(devEnv, "UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN");

  const memoryConfig = expectValid(resolveContactConfig(noRedis));
  expect(memoryConfig.ok).toBe(true);
  expect(memoryConfig.mock).toBe(false);
  expect(memoryConfig.trustProxy).toBe(false);
  expect(memoryConfig.rateLimit).toEqual({ provider: "memory" });
  expect(memoryConfig.mail.provider).toBe("resend");

  const onVercel = expectValid(resolveContactConfig({ ...noRedis, VERCEL: "1" }));
  expect(onVercel.trustProxy).toBe(true);

  const withRedis = expectValid(resolveContactConfig(devEnv));
  expect(withRedis.rateLimit.provider).toBe("upstash");

  expect(
    expectInvalid(
      resolveContactConfig({ ...noRedis, UPSTASH_REDIS_REST_URL: "https://redis.example" }),
    ),
  ).toBe("incomplete_redis_config");
  expect(
    expectInvalid(resolveContactConfig(without(noRedis, "RESEND_API_KEY"))),
  ).toBe("missing_mail_config");

  const mockDisabled = expectValid(
    resolveContactConfig({ ...noRedis, CONTACT_MOCK: "0" }),
  );
  expect(mockDisabled.mock).toBe(false);
});

test("rejects newlines or invalid addresses in CONTACT_FROM and CONTACT_TO", () => {
  expect(
    expectInvalid(
      resolveContactConfig({
        ...productionEnv,
        CONTACT_TO: "not-an-email",
      }),
    ),
  ).toBe("missing_mail_config");
  expect(
    expectInvalid(
      resolveContactConfig({
        ...productionEnv,
        CONTACT_FROM: "Portfolio <contact@portfolio.example>\r\nBcc: attacker@example.com",
      }),
    ),
  ).toBe("missing_mail_config");
  expect(
    expectInvalid(
      resolveContactConfig({
        SITE_URL: productionEnv.SITE_URL,
        CONTACT_MOCK: "1",
        CONTACT_TO: "not-an-email",
      }),
    ),
  ).toBe("invalid_contact_to");
  expect(
    expectInvalid(
      resolveContactConfig({
        SITE_URL: productionEnv.SITE_URL,
        CONTACT_MOCK: "1",
        CONTACT_FROM: "Portfolio\nBcc: attacker@example.com",
      }),
    ),
  ).toBe("invalid_contact_from");
});
