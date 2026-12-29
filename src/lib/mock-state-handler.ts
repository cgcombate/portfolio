import { getContactConfig, type ContactConfig } from "./env";
import { resetContactState, snapshotContactState } from "./mock-state";

const NO_STORE = { "Cache-Control": "no-store" } as const;

function notFound(): Response {
  return Response.json(
    { ok: false, code: "not_found", fields: [] },
    { status: 404, headers: NO_STORE },
  );
}

/**
 * /api/mock/state is visible only while mock mode is active (never in
 * production or preview). Otherwise every method returns 404.
 */
export function handleMockState(
  method: string,
  getConfig: () => ContactConfig = getContactConfig,
): Response {
  const config = getConfig();
  if (!config.ok || !config.mock) return notFound();

  if (method === "GET" || method === "HEAD") {
    const body = method === "HEAD" ? null : snapshotContactState();
    return new Response(body === null ? null : JSON.stringify(body), {
      status: 200,
      headers: { ...NO_STORE, "Content-Type": "application/json" },
    });
  }

  if (method === "DELETE") {
    resetContactState();
    return Response.json({ ok: true }, { headers: NO_STORE });
  }

  return Response.json(
    { ok: false, code: "method_not_allowed", fields: [] },
    { status: 405, headers: { ...NO_STORE, Allow: "GET, DELETE" } },
  );
}
