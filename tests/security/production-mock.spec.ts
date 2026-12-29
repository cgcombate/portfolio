import { expect, test } from "@playwright/test";
import { spawn, type ChildProcess } from "node:child_process";
import { createServer } from "node:net";
import { join } from "node:path";

const NEXT_BIN = join(
  process.cwd(),
  "node_modules",
  "next",
  "dist",
  "bin",
  "next",
);

function getFreePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const server = createServer();
    server.unref();
    server.on("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      if (address === null || typeof address === "string") {
        server.close();
        reject(new Error("expected a TCP port"));
        return;
      }
      const { port } = address;
      server.close((error) => {
        if (error) reject(error);
        else resolve(port);
      });
    });
  });
}

async function waitForServer(
  url: string,
  child: ChildProcess,
  logs: string[],
  getSpawnError: () => Error | null,
): Promise<void> {
  const deadline = Date.now() + 30_000;
  while (Date.now() < deadline) {
    const spawnError = getSpawnError();
    if (spawnError) throw spawnError;
    if (child.exitCode !== null) {
      throw new Error(
        `next start exited early (${child.exitCode}): ${logs.join("")}`,
      );
    }
    try {
      const response = await fetch(url);
      if (response.status === 200) return;
    } catch {
      // Server is still starting.
    }
    await new Promise((resolve) => setTimeout(resolve, 150));
  }
  throw new Error(`next start did not become ready: ${logs.join("")}`);
}

async function stopServer(child: ChildProcess): Promise<void> {
  if (child.exitCode !== null) return;
  await new Promise<void>((resolve) => {
    const timer = setTimeout(() => {
      if (child.exitCode === null) child.kill("SIGKILL");
      resolve();
    }, 3000);
    child.once("exit", () => {
      clearTimeout(timer);
      resolve();
    });
    child.kill();
  });
}

test.describe("production mock guard", () => {
  test.skip(
    ({ browserName }) => browserName !== "chromium",
    "spawns a second built production server once in Chromium",
  );

  test("CONTACT_MOCK cannot activate when VERCEL_ENV=production", async ({
    request,
  }) => {
    test.setTimeout(60_000);

    const port = await getFreePort();
    const origin = `http://127.0.0.1:${port}`;
    const logs: string[] = [];
    let spawnError: Error | null = null;

    const child = spawn(
      process.execPath,
      [NEXT_BIN, "start", "-p", String(port), "-H", "127.0.0.1"],
      {
        cwd: process.cwd(),
        env: {
          ...process.env,
          NODE_ENV: "production",
          VERCEL_ENV: "production",
          VERCEL: "1",
          CONTACT_MOCK: "1",
          SITE_URL: origin,
          RESEND_API_KEY: "re_test_key",
          CONTACT_FROM: "Portfolio <contact@portfolio.example>",
          CONTACT_TO: "owner@example.com",
          UPSTASH_REDIS_REST_URL: "https://redis.example.upstash.io",
          UPSTASH_REDIS_REST_TOKEN: "redis-token",
        },
        stdio: ["ignore", "pipe", "pipe"],
        windowsHide: true,
      },
    );
    child.once("error", (error) => {
      spawnError = error;
    });
    child.stdout?.on("data", (chunk) => logs.push(String(chunk)));
    child.stderr?.on("data", (chunk) => logs.push(String(chunk)));

    try {
      await waitForServer(`${origin}/robots.txt`, child, logs, () => spawnError);

      for (const method of ["GET", "POST", "PUT", "PATCH", "DELETE"]) {
        const state = await request.fetch(`${origin}/api/mock/state`, {
          method,
        });
        expect(state.status(), method).toBe(404);
        expect(state.headers()["cache-control"]).toBe("no-store");
        expect(await state.json()).toEqual({
          ok: false,
          code: "not_found",
          fields: [],
        });
      }

      const contact = await request.post(`${origin}/api/contact`, {
        headers: {
          "Content-Type": "application/json",
          Origin: origin,
          "X-Real-IP": "203.0.113.50",
        },
        data: {
          name: "Production Mock",
          email: "prod@example.com",
          message: "This must never use mock mode in production.",
        },
      });
      expect(contact.status()).toBe(503);
      expect(contact.headers()["cache-control"]).toBe("no-store");
      expect(await contact.json()).toEqual({
        ok: false,
        code: "unavailable",
        fields: [],
      });
    } finally {
      await stopServer(child);
    }
  });
});
