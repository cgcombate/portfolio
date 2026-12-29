import { CONTACT_LIMITS, EMAIL_PATTERN } from "./contact-rules";

export type AppMode = "development" | "preview" | "production";

export interface MockMailConfig {
  provider: "mock";
  from: string;
  to: string;
}

export interface ResendMailConfig {
  provider: "resend";
  apiKey: string;
  from: string;
  to: string;
}

export type MailConfig = MockMailConfig | ResendMailConfig;

export interface MemoryRateLimitConfig {
  provider: "memory";
}

export interface UpstashRateLimitConfig {
  provider: "upstash";
  url: string;
  token: string;
}

export type RateLimitConfig = MemoryRateLimitConfig | UpstashRateLimitConfig;

export interface ResolvedContactConfig {
  ok: true;
  mode: AppMode;
  mock: boolean;
  trustProxy: boolean;
  siteOrigin: string;
  mail: MailConfig;
  rateLimit: RateLimitConfig;
}

export interface InvalidContactConfig {
  ok: false;
  reason: string;
}

export type ContactConfig = ResolvedContactConfig | InvalidContactConfig;

type EnvRecord = Readonly<Record<string, string | undefined>>;

export const MOCK_MAIL_FROM = "Portfolio <contact@example.invalid>";
export const MOCK_MAIL_TO = "owner@example.invalid";

function invalid(reason: string): InvalidContactConfig {
  return { ok: false, reason };
}

function read(raw: EnvRecord, key: string): string {
  return raw[key]?.trim() ?? "";
}

function hasNoNewlines(value: string): boolean {
  return !/[\r\n]/.test(value);
}

function parseSiteOrigin(value: string): string | null {
  if (value === "") return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.origin;
  } catch {
    return null;
  }
}

function isValidFromAddress(value: string): boolean {
  return (
    value.length > 0 &&
    value.length <= 320 &&
    hasNoNewlines(value) &&
    value.includes("@")
  );
}

function isValidToAddress(value: string): boolean {
  return value.length <= CONTACT_LIMITS.email.max && EMAIL_PATTERN.test(value);
}

/**
 * Resolves the server-only contact configuration from raw environment values.
 * Pure and fail-closed: production and preview refuse CONTACT_MOCK=1 and require
 * mail and Upstash Redis credentials. Development may use the memory limiter,
 * but still needs mail credentials unless mock mode is on.
 */
export function resolveContactConfig(raw: EnvRecord): ContactConfig {
  const vercelEnv = read(raw, "VERCEL_ENV");

  let mode: AppMode;
  if (vercelEnv === "" || vercelEnv === "development") {
    mode = "development";
  } else if (vercelEnv === "preview") {
    mode = "preview";
  } else if (vercelEnv === "production") {
    mode = "production";
  } else {
    return invalid("unknown_vercel_env");
  }

  const siteOrigin = parseSiteOrigin(read(raw, "SITE_URL"));
  if (siteOrigin === null) return invalid("invalid_site_url");

  const mockRequested = read(raw, "CONTACT_MOCK") === "1";
  const mockAllowed = vercelEnv === "" || vercelEnv === "development";
  if (mockRequested && !mockAllowed) return invalid("mock_forbidden");

  const trustProxy =
    mockRequested || read(raw, "VERCEL") === "1" || vercelEnv !== "";

  if (mockRequested) {
    const from = read(raw, "CONTACT_FROM");
    const to = read(raw, "CONTACT_TO");
    if (from !== "" && !isValidFromAddress(from)) {
      return invalid("invalid_contact_from");
    }
    if (to !== "" && !isValidToAddress(to)) {
      return invalid("invalid_contact_to");
    }
    return {
      ok: true,
      mode,
      mock: true,
      trustProxy: true,
      siteOrigin,
      mail: {
        provider: "mock",
        from: from === "" ? MOCK_MAIL_FROM : from,
        to: to === "" ? MOCK_MAIL_TO : to,
      },
      rateLimit: { provider: "memory" },
    };
  }

  const apiKey = read(raw, "RESEND_API_KEY");
  const from = read(raw, "CONTACT_FROM");
  const to = read(raw, "CONTACT_TO");
  if (apiKey === "" || !isValidFromAddress(from) || !isValidToAddress(to)) {
    return invalid("missing_mail_config");
  }

  const redisUrl = read(raw, "UPSTASH_REDIS_REST_URL");
  const redisToken = read(raw, "UPSTASH_REDIS_REST_TOKEN");

  let rateLimit: RateLimitConfig;
  if (redisUrl !== "" && redisToken !== "") {
    rateLimit = { provider: "upstash", url: redisUrl, token: redisToken };
  } else if (redisUrl !== "" || redisToken !== "") {
    return invalid("incomplete_redis_config");
  } else if (mode === "development") {
    rateLimit = { provider: "memory" };
  } else {
    return invalid("missing_redis_config");
  }

  return {
    ok: true,
    mode,
    mock: false,
    trustProxy,
    siteOrigin,
    mail: { provider: "resend", apiKey, from, to },
    rateLimit,
  };
}

/** Reads only the known server env keys; call per request so changes are honored. */
export function getContactConfig(): ContactConfig {
  return resolveContactConfig({
    SITE_URL: process.env.SITE_URL,
    VERCEL_ENV: process.env.VERCEL_ENV,
    VERCEL: process.env.VERCEL,
    CONTACT_MOCK: process.env.CONTACT_MOCK,
    CONTACT_FROM: process.env.CONTACT_FROM,
    CONTACT_TO: process.env.CONTACT_TO,
    RESEND_API_KEY: process.env.RESEND_API_KEY,
    UPSTASH_REDIS_REST_URL: process.env.UPSTASH_REDIS_REST_URL,
    UPSTASH_REDIS_REST_TOKEN: process.env.UPSTASH_REDIS_REST_TOKEN,
  });
}
