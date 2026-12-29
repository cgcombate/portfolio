import type { MetadataRoute } from "next";
import { portfolio } from "@/data/portfolio";
import { isProjectVisible } from "@/lib/content";

const FALLBACK_SITE_ORIGIN = "http://localhost:3000";

// Read SITE_URL per request so the sitemap matches the deployed origin.
export const dynamic = "force-dynamic";

function siteOrigin(): string {
  const raw = process.env.SITE_URL?.trim() ?? "";
  try {
    const url = new URL(raw);
    if (url.protocol === "http:" || url.protocol === "https:") {
      return url.origin;
    }
  } catch {
    return FALLBACK_SITE_ORIGIN;
  }
  return FALLBACK_SITE_ORIGIN;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = siteOrigin();
  const paths = [
    "/",
    "/about",
    ...portfolio.projects.filter(isProjectVisible).map((project) => `/work/${project.slug}`),
  ];
  return paths.map((path) => ({ url: `${origin}${path}` }));
}
