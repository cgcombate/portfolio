import { expect, test, type Page } from "@playwright/test";

interface Probe {
  drawCalls: number;
  uniforms: Record<string, number[]>;
  lostDefaultPrevented: boolean | null;
}

interface ProbeWindow extends Window {
  __webglProbe?: Probe;
  __loseContext?: { loseContext(): void; restoreContext(): void };
}

async function installWebGLProbe(page: Page) {
  await page.addInitScript(() => {
    const probe: {
      drawCalls: number;
      uniforms: Record<string, number[]>;
      lostDefaultPrevented: boolean | null;
    } = { drawCalls: 0, uniforms: {}, lostDefaultPrevented: null };
    (window as unknown as { __webglProbe: typeof probe }).__webglProbe = probe;

    if (typeof WebGLRenderingContext === "undefined") return;
    const proto = WebGLRenderingContext.prototype;
    const locNames = new Map<object, string>();

    const originalDrawArrays = proto.drawArrays;
    proto.drawArrays = function (
      mode: number,
      first: number,
      count: number,
    ) {
      probe.drawCalls += 1;
      originalDrawArrays.call(this, mode, first, count);
    };

    const originalGetUniformLocation = proto.getUniformLocation;
    proto.getUniformLocation = function (
      program: WebGLProgram,
      name: string,
    ) {
      const location = originalGetUniformLocation.call(this, program, name);
      if (location) locNames.set(location, name);
      return location;
    };

    const originalUniform1f = proto.uniform1f;
    proto.uniform1f = function (
      location: WebGLUniformLocation | null,
      x: number,
    ) {
      if (location) {
        const name = locNames.get(location);
        if (name) probe.uniforms[name] = [x];
      }
      originalUniform1f.call(this, location, x);
    };

    const originalUniform2f = proto.uniform2f;
    proto.uniform2f = function (
      location: WebGLUniformLocation | null,
      x: number,
      y: number,
    ) {
      if (location) {
        const name = locNames.get(location);
        if (name) probe.uniforms[name] = [x, y];
      }
      originalUniform2f.call(this, location, x, y);
    };

    const originalUniform3f = proto.uniform3f;
    proto.uniform3f = function (
      location: WebGLUniformLocation | null,
      x: number,
      y: number,
      z: number,
    ) {
      if (location) {
        const name = locNames.get(location);
        if (name) probe.uniforms[name] = [x, y, z];
      }
      originalUniform3f.call(this, location, x, y, z);
    };
  });
}

async function readProbe(page: Page): Promise<Probe> {
  return page.evaluate(() => {
    const w = window as unknown as ProbeWindow;
    return (
      w.__webglProbe ?? {
        drawCalls: 0,
        uniforms: {},
        lostDefaultPrevented: null,
      }
    );
  });
}

async function waitForPortrait(page: Page): Promise<boolean> {
  await expect(page.locator("figure canvas")).toBeAttached();
  await expect
    .poll(
      async () =>
        page.evaluate(() => {
          const canvas = document.querySelector("figure canvas");
          if (!canvas) return "missing";
          if (canvas.classList.contains("invisible")) return "fallback";
          const w = window as unknown as { __webglProbe?: Probe };
          return w.__webglProbe && w.__webglProbe.drawCalls > 0
            ? "ready"
            : "loading";
        }),
      { timeout: 20_000 },
    )
    .not.toBe("loading");
  return page.evaluate(() => {
    const canvas = document.querySelector("figure canvas");
    return Boolean(canvas && !canvas.classList.contains("invisible"));
  });
}

async function waitForIdle(page: Page): Promise<number> {
  let last = -1;
  let stablePolls = 0;
  for (let i = 0; i < 80; i++) {
    const calls = (await readProbe(page)).drawCalls;
    if (calls === last) {
      stablePolls += 1;
      if (stablePolls >= 3) return calls;
    } else {
      stablePolls = 0;
      last = calls;
    }
    await page.waitForTimeout(50);
  }
  return last;
}

test.describe("dot portrait interaction", () => {
  test.beforeEach(async ({ page }) => {
    await installWebGLProbe(page);
    await page.setViewportSize({ width: 1366, height: 768 });
  });

  test("scatters dots near the pointer, eases back, stops rendering, and follows the theme", async ({
    page,
  }) => {
    await page.goto("/about");
    const ready = await waitForPortrait(page);
    test.skip(!ready, "WebGL portrait not available in this browser");

    await waitForIdle(page);
    const canvas = page.locator("figure canvas");
    const initial = await canvas.screenshot();
    const initialProbe = await readProbe(page);
    expect(initialProbe.uniforms.uColor).toBeDefined();
    expect(initialProbe.uniforms.uBg).toBeDefined();
    const darkColor = initialProbe.uniforms.uColor;
    const darkBg = initialProbe.uniforms.uBg;

    // Idle: nothing moves, so the portrait stops rendering.
    const idleCalls = initialProbe.drawCalls;
    await page.waitForTimeout(300);
    expect((await readProbe(page)).drawCalls).toBe(idleCalls);

    // Move the mouse over the portrait; dots near the pointer scatter.
    const box = await canvas.boundingBox();
    expect(box).not.toBeNull();
    const px = box!.x + box!.width * 0.5;
    const py = box!.y + box!.height * 0.42;
    await page.mouse.move(px - 30, py - 30);
    await page.mouse.move(px, py, { steps: 5 });
    await waitForIdle(page);
    const afterMove = await readProbe(page);
    expect(afterMove.drawCalls).toBeGreaterThan(idleCalls);
    expect(afterMove.uniforms.uPointerActive?.[0] ?? 0).toBeGreaterThan(0.9);
    const scattered = await canvas.screenshot();
    expect(scattered.equals(initial)).toBe(false);

    // Move away / deactivate: dots ease back to rest, then rendering stops.
    await page.evaluate(() => {
      document.documentElement.dispatchEvent(new Event("pointerleave"));
    });
    await expect
      .poll(async () => (await readProbe(page)).drawCalls)
      .toBeGreaterThan(afterMove.drawCalls);
    const settledCalls = await waitForIdle(page);
    const afterLeave = await readProbe(page);
    expect(settledCalls).toBeGreaterThan(afterMove.drawCalls);
    expect(afterLeave.uniforms.uPointerActive?.[0] ?? 1).toBeLessThan(0.01);
    expect(Math.abs(afterLeave.uniforms.uRotation?.[0] ?? 1)).toBeLessThan(0.001);
    expect(Math.abs(afterLeave.uniforms.uRotation?.[1] ?? 1)).toBeLessThan(0.001);
    const returned = await canvas.screenshot();
    expect(returned.equals(initial)).toBe(true);

    const quietCalls = (await readProbe(page)).drawCalls;
    await page.waitForTimeout(300);
    expect((await readProbe(page)).drawCalls).toBe(quietCalls);

    // Theme change re-reads the --fg / --bg tokens and redraws in the new colors.
    await page.getByRole("button", { name: "Switch to light theme" }).click();
    await expect
      .poll(async () => (await readProbe(page)).uniforms.uColor?.[0] ?? 1)
      .toBeLessThan(0.2);
    const lightProbe = await readProbe(page);
    expect(lightProbe.uniforms.uBg?.[0] ?? 0).toBeGreaterThan(0.9);
    expect(lightProbe.uniforms.uColor).not.toEqual(darkColor);
    expect(lightProbe.uniforms.uBg).not.toEqual(darkBg);
    const lightShot = await canvas.screenshot();
    expect(lightShot.equals(returned)).toBe(false);
  });

  test("recovers after webglcontextlost and rebuilds buffers on restore", async ({
    page,
  }) => {
    await page.goto("/about");
    const ready = await waitForPortrait(page);
    test.skip(!ready, "WebGL portrait not available in this browser");

    await waitForIdle(page);
    const canvas = page.locator("figure canvas");
    const before = await canvas.screenshot();
    const beforeCalls = (await readProbe(page)).drawCalls;

    const support = await page.evaluate(() => {
      const c = document.querySelector("figure canvas");
      if (!(c instanceof HTMLCanvasElement)) return "no-canvas";
      const gl = c.getContext("webgl");
      if (!gl) return "no-gl";
      const ext = gl.getExtension("WEBGL_lose_context");
      if (!ext) return "no-ext";
      const w = window as unknown as ProbeWindow;
      if (!w.__webglProbe) return "no-probe";
      c.addEventListener("webglcontextlost", (event) => {
        w.__webglProbe!.lostDefaultPrevented = event.defaultPrevented;
      });
      w.__loseContext = ext;
      ext.loseContext();
      return "ok";
    });
    test.skip(support !== "ok", `WEBGL_lose_context unavailable: ${support}`);

    await expect
      .poll(async () => (await readProbe(page)).lostDefaultPrevented)
      .toBe(true);

    await page.waitForTimeout(100);
    await page.evaluate(() => {
      const w = window as unknown as ProbeWindow;
      w.__loseContext?.restoreContext();
    });

    await expect
      .poll(
        async () =>
          page.evaluate(() => {
            const canvas = document.querySelector("figure canvas");
            const w = window as unknown as ProbeWindow;
            return Boolean(
              canvas &&
                !canvas.classList.contains("invisible") &&
                w.__webglProbe &&
                w.__webglProbe.drawCalls > 0,
            );
          }),
        { timeout: 5_000 },
      )
      .toBe(true);

    await waitForIdle(page);
    const after = await readProbe(page);
    expect(after.drawCalls).toBeGreaterThan(beforeCalls);
    const restored = await canvas.screenshot();
    expect(restored.equals(before)).toBe(true);

    // The loss fallback timer must be cleared by a successful restore.
    await page.waitForTimeout(1_700);
    await expect(canvas).not.toHaveClass(/invisible/);
  });

  test("does not scatter or turn under prefers-reduced-motion", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/about");
    const ready = await waitForPortrait(page);
    test.skip(!ready, "WebGL portrait not available in this browser");

    const canvas = page.locator("figure canvas");
    await page.waitForTimeout(200);
    const before = await readProbe(page);
    const beforeShot = await canvas.screenshot();

    const box = await canvas.boundingBox();
    expect(box).not.toBeNull();
    await page.mouse.move(
      box!.x + box!.width * 0.5,
      box!.y + box!.height * 0.42,
      { steps: 5 },
    );
    await page.waitForTimeout(400);

    const after = await readProbe(page);
    const afterShot = await canvas.screenshot();
    expect(after.drawCalls).toBe(before.drawCalls);
    expect(after.uniforms.uPointerActive?.[0] ?? 0).toBe(0);
    expect(after.uniforms.uRotation ?? [0, 0]).toEqual([0, 0]);
    expect(afterShot.equals(beforeShot)).toBe(true);
  });
});
