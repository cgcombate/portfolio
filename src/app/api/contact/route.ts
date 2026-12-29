import {
  contactMethodNotAllowed,
  handleContactPost,
} from "@/lib/contact-handler";

export const dynamic = "force-dynamic";

export async function POST(request: Request): Promise<Response> {
  return handleContactPost(request);
}

export function GET(): Response {
  return contactMethodNotAllowed();
}

export function HEAD(): Response {
  return contactMethodNotAllowed();
}

export function PUT(): Response {
  return contactMethodNotAllowed();
}

export function PATCH(): Response {
  return contactMethodNotAllowed();
}

export function DELETE(): Response {
  return contactMethodNotAllowed();
}

export function OPTIONS(): Response {
  return contactMethodNotAllowed();
}
