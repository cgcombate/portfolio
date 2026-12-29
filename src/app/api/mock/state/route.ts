import { handleMockState } from "@/lib/mock-state-handler";

export const dynamic = "force-dynamic";

export function GET(): Response {
  return handleMockState("GET");
}

export function DELETE(): Response {
  return handleMockState("DELETE");
}

export function POST(): Response {
  return handleMockState("POST");
}

export function PUT(): Response {
  return handleMockState("PUT");
}

export function PATCH(): Response {
  return handleMockState("PATCH");
}

export function HEAD(): Response {
  return handleMockState("HEAD");
}

export function OPTIONS(): Response {
  return handleMockState("OPTIONS");
}
