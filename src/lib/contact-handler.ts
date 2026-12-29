import { MAX_BODY_BYTES, type ContactField } from "./contact-rules";
import { parseContactMessage, type ContactMessage } from "./contact-schema";
import {
  getContactConfig,
  type ContactConfig,
  type ResolvedContactConfig,
} from "./env";
import { sendContactMail } from "./mail";
import {
  checkRateLimit,
  resolveClientId,
  type RateLimitOutcome,
} from "./rate-limit";

const NO_STORE = { "Cache-Control": "no-store" } as const;

export type ContactErrorCode =
  | "invalid_body"
  | "unsupported_media_type"
  | "forbidden_origin"
  | "rate_limited"
  | "payload_too_large"
  | "unavailable"
  | "send_failed"
  | "method_not_allowed";

export interface ContactDeps {
  resolveConfig: () => ContactConfig;
  rateLimit: (
    config: ResolvedContactConfig,
    clientId: string,
  ) => Promise<RateLimitOutcome>;
  deliver: (
    config: ResolvedContactConfig,
    message: ContactMessage,
  ) => Promise<void>;
}

const defaultDeps: ContactDeps = {
  resolveConfig: getContactConfig,
  rateLimit: checkRateLimit,
  deliver: sendContactMail,
};

function errorResponse(
  code: ContactErrorCode,
  status: number,
  fields: ContactField[] = [],
  extraHeaders: Readonly<Record<string, string>> = {},
): Response {
  return Response.json(
    { ok: false, code, fields },
    { status, headers: { ...NO_STORE, ...extraHeaders } },
  );
}

function successResponse(): Response {
  return Response.json({ ok: true }, { headers: NO_STORE });
}

export function contactMethodNotAllowed(): Response {
  return errorResponse("method_not_allowed", 405, [], { Allow: "POST" });
}

type BodyResult =
  | { kind: "ok"; bytes: Uint8Array }
  | { kind: "too_large" }
  | { kind: "error" };

/** Reads the request body while counting bytes, stopping once past the limit. */
async function readBodyLimited(request: Request): Promise<BodyResult> {
  const declared = request.headers.get("content-length");
  if (declared !== null) {
    const length = Number(declared);
    if (Number.isFinite(length) && length > MAX_BODY_BYTES) {
      return { kind: "too_large" };
    }
  }

  if (request.body === null) {
    return { kind: "ok", bytes: new Uint8Array(0) };
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value === undefined) continue;
      total += value.byteLength;
      if (total > MAX_BODY_BYTES) {
        try {
          await reader.cancel();
        } catch {
          // The client may already have closed the stream.
        }
        return { kind: "too_large" };
      }
      chunks.push(value);
    }
  } catch {
    return { kind: "error" };
  } finally {
    try {
      reader.releaseLock();
    } catch {
      // Lock already released after cancel.
    }
  }

  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return { kind: "ok", bytes };
}

function decodeJson(
  bytes: Uint8Array,
): { ok: true; value: unknown } | { ok: false } {
  if (bytes.byteLength === 0) return { ok: false };
  try {
    const text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    const value: unknown = JSON.parse(text);
    return { ok: true, value };
  } catch {
    return { ok: false };
  }
}

/**
 * POST /api/contact handler. Order: config, content type, origin, rate limit,
 * byte-limited body read, strict JSON schema, honeypot, plain-text mail.
 * Responses never include stack traces, provider messages, or visitor values.
 */
export async function handleContactPost(
  request: Request,
  deps: ContactDeps = defaultDeps,
): Promise<Response> {
  const config = deps.resolveConfig();
  if (!config.ok) return errorResponse("unavailable", 503);

  const contentType = request.headers.get("content-type");
  const mediaType = contentType?.split(";")[0]?.trim().toLowerCase() ?? "";
  if (mediaType !== "application/json") {
    return errorResponse("unsupported_media_type", 415);
  }

  if (request.headers.get("origin") !== config.siteOrigin) {
    return errorResponse("forbidden_origin", 403);
  }

  const clientId = resolveClientId(request.headers, config.trustProxy);
  let rate: RateLimitOutcome;
  try {
    rate = await deps.rateLimit(config, clientId);
  } catch {
    rate = { status: "unavailable" };
  }
  if (rate.status === "unavailable") return errorResponse("unavailable", 503);
  if (rate.status === "limited") {
    return errorResponse("rate_limited", 429, [], {
      "Retry-After": String(rate.retryAfterSeconds),
    });
  }

  const body = await readBodyLimited(request);
  if (body.kind === "too_large") {
    return errorResponse("payload_too_large", 413);
  }
  if (body.kind === "error") {
    return errorResponse("invalid_body", 400);
  }

  const decoded = decodeJson(body.bytes);
  if (!decoded.ok) return errorResponse("invalid_body", 400);

  const parsed = parseContactMessage(decoded.value);
  if (!parsed.ok) return errorResponse("invalid_body", 400, parsed.fields);

  if (parsed.message.website.trim() !== "") {
    return successResponse();
  }

  try {
    await deps.deliver(config, parsed.message);
  } catch {
    return errorResponse("send_failed", 502);
  }

  return successResponse();
}
