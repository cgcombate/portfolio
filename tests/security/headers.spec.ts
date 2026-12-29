import { expect, test } from "@playwright/test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { portfolio } from "../../src/data/portfolio";
import { isProjectVisible } from "../../src/lib/content";

const SITE_ORIGIN = "http://127.0.0.1:3100";
const visibleProjects = portfolio.projects.filter(isProjectVisible);

const SECRET_NAMES = [
  "RESEND_API_KEY",
  "CONTACT_TO",
  "CONTACT_FROM",
  "UPSTASH_REDIS_REST_URL",
  "UPSTASH_REDIS_REST_TOKEN",
  "SITE_URL",
] as const;

function parseCsp(header: string): Map<string, string> {
  const directives = new Map<string, string>();
  for (const part of header.split(";")) {
    const trimmed = part.trim();
    if (trimmed === "") continue;
    const space = trimmed.indexOf(" ");
    const name = space === -1 ? trimmed : trimmed.slice(0, space);
    const value = space === -1 ? "" : trimmed.slice(space + 1).trim();
    directives.set(name, value);
  }
  return directives;
}

function walk(dir: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walk(full));
    } else if (entry.name.endsWith(".js")) {
      files.push(full);
    }
  }
  return files;
}

test.describe("security headers, sitemap, and client bundle secrets", () => {
  test("sets the required security headers on pages, API routes, sitemap, robots, and 404s", async ({
    request,
  }) => {
    const cases: Array<{ path: string; status: number }> = [
      { path: "/", status: 200 },
      { path: "/about", status: 200 },
      ...visibleProjects.map((project) => ({
        path: `/work/${project.slug}`,
        status: 200,
      })),
      { path: "/work/not-a-real-project", status: 404 },
      { path: "/sitemap.xml", status: 200 },
      { path: "/robots.txt", status: 200 },
      { path: "/api/contact", status: 405 },
      { path: "/api/mock/state", status: 200 },
    ];

    for (const { path, status } of cases) {
      const response = await request.get(path);
      expect(response.status(), path).toBe(status);
      const headers = response.headers();

      expect(headers["x-powered-by"], path).toBeUndefined();
      expect(headers["x-content-type-options"], path).toBe("nosniff");
      expect(headers["x-frame-options"], path).toBe("DENY");
      expect(headers["referrer-policy"], path).toBe(
        "strict-origin-when-cross-origin",
      );
      expect(headers["strict-transport-security"], path).toBe(
        "max-age=63072000; includeSubDomains; preload",
      );

      const permissions = headers["permissions-policy"] ?? "";
      for (const feature of [
        "accelerometer=()",
        "camera=()",
        "geolocation=()",
        "gyroscope=()",
        "magnetometer=()",
        "microphone=()",
        "payment=()",
        "usb=()",
      ]) {
        expect(permissions, `${path} permissions-policy`).toContain(feature);
      }

      const cspHeader = headers["content-security-policy"];
      expect(cspHeader, path).toBeTruthy();
      const csp = parseCsp(cspHeader ?? "");
      expect(csp.get("default-src"), path).toBe("'self'");
      expect(csp.get("script-src"), path).toBe("'self' 'unsafe-inline'");
      expect(csp.get("style-src"), path).toBe("'self' 'unsafe-inline'");
      expect(csp.get("img-src"), path).toBe("'self' data:");
      expect(csp.get("font-src"), path).toBe("'self'");
      expect(csp.get("connect-src"), path).toBe("'self'");
      expect(csp.get("object-src"), path).toBe("'none'");
      expect(csp.get("base-uri"), path).toBe("'self'");
      expect(csp.get("form-action"), path).toBe("'self'");
      expect(csp.get("frame-ancestors"), path).toBe("'none'");
      expect(cspHeader, path).not.toContain("'unsafe-eval'");
    }
  });

  test("serves a sitemap with the home page, about page, and every project page", async ({
    request,
  }) => {
    const response = await request.get("/sitemap.xml");
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"] ?? "").toContain("xml");

    const xml = await response.text();
    expect(xml).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"');

    const locs = Array.from(
      xml.matchAll(/<loc>([^<]+)<\/loc>/g),
      (m) => m[1] ?? "",
    );
    const expected = [
      `${SITE_ORIGIN}/`,
      `${SITE_ORIGIN}/about`,
      ...visibleProjects.map(
        (project) => `${SITE_ORIGIN}/work/${project.slug}`,
      ),
    ];
    expect(locs).toEqual(expected);

    for (const loc of locs) {
      expect(loc.startsWith(SITE_ORIGIN), loc).toBe(true);
    }

    for (const path of [
      "/",
      "/about",
      ...visibleProjects.map((project) => `/work/${project.slug}`),
    ]) {
      const page = await request.get(path);
      expect(page.status(), path).toBe(200);
    }
  });

  test("keeps server-only environment names and values out of HTML and client chunks", async ({
    request,
  }) => {
    const forbidden = new Set<string>([...SECRET_NAMES]);
    const secretValues = [
      "owner@example.invalid",
      "contact@example.invalid",
      SITE_ORIGIN,
      process.env.RESEND_API_KEY,
      process.env.CONTACT_TO,
      process.env.CONTACT_FROM,
      process.env.UPSTASH_REDIS_REST_URL,
      process.env.UPSTASH_REDIS_REST_TOKEN,
      process.env.SITE_URL,
    ];
    for (const value of secretValues) {
      if (typeof value === "string" && value.length >= 4) {
        forbidden.add(value);
      }
    }

    const leaks: string[] = [];
    const scan = (label: string, text: string) => {
      for (const needle of forbidden) {
        if (text.includes(needle)) {
          leaks.push(`${label} contains ${JSON.stringify(needle)}`);
        }
      }
    };

    const pages = [
      "/",
      "/about",
      ...visibleProjects.map((project) => `/work/${project.slug}`),
    ];
    for (const path of pages) {
      const response = await request.get(path);
      expect(response.status(), path).toBe(200);
      scan(`HTML ${path}`, await response.text());
    }

    const chunksDir = join(process.cwd(), ".next", "static");
    const chunkFiles = walk(chunksDir);
    expect(chunkFiles.length, "client chunks found in .next/static").toBeGreaterThan(0);
    for (const file of chunkFiles) {
      scan(`chunk ${file.slice(process.cwd().length + 1)}`, readFileSync(file, "utf8"));
    }

    expect(leaks).toEqual([]);
  });
});
