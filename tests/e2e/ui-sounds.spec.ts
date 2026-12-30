import { expect, test, type Page } from "@playwright/test";
import { portfolio } from "../../src/data/portfolio";
import { isProjectVisible } from "../../src/lib/content";

const visibleProjects = portfolio.projects.filter(isProjectVisible);

type ParamEvent = { kind: "set" | "ramp"; value: number; time: number };

interface SoundRecord {
  wave: string;
  frequency: ParamEvent[];
  envelope: ParamEvent[];
  start: number;
  stop: number;
  duration: number;
  masterGain: number | null;
}

interface AudioProbe {
  contexts: number;
  resumes: number;
  neverResume: boolean;
  sounds: SoundRecord[];
}

interface ProbeWindow extends Window {
  __audioProbe?: AudioProbe;
}

async function installFakeAudio() {
  const probe: AudioProbe = {
    contexts: 0,
    resumes: 0,
    neverResume: false,
    sounds: [],
  };
  (window as ProbeWindow).__audioProbe = probe;

  class FakeParam {
    value = 0;
    events: ParamEvent[] = [];

    setValueAtTime(value: number, time: number) {
      this.events.push({ kind: "set", value, time });
    }

    exponentialRampToValueAtTime(value: number, time: number) {
      this.events.push({ kind: "ramp", value, time });
    }
  }

  class FakeNode {
    destination: FakeNode | null = null;

    connect<T extends FakeNode>(destination: T): T {
      this.destination = destination;
      return destination;
    }

    disconnect() {
      this.destination = null;
    }
  }

  class FakeGain extends FakeNode {
    gain = new FakeParam();
  }

  class FakeOscillator extends FakeNode {
    type = "sine";
    frequency = new FakeParam();
    startedAt = 0;

    start(time: number) {
      this.startedAt = time;
    }

    stop(time: number) {
      const gainNode = this.destination;
      const envelope =
        gainNode instanceof FakeGain
          ? gainNode.gain.events.map((event) => ({ ...event }))
          : [];
      const master = gainNode?.destination;
      const masterGain =
        master instanceof FakeGain ? master.gain.value : null;
      probe.sounds.push({
        wave: this.type,
        frequency: this.frequency.events.map((event) => ({ ...event })),
        envelope,
        start: this.startedAt,
        stop: time,
        duration: time - this.startedAt,
        masterGain,
      });
    }
  }

  class FakeAudioContext {
    state = "suspended";
    currentTime = 10;
    destination = new FakeNode();

    constructor() {
      probe.contexts += 1;
    }

    createGain() {
      return new FakeGain();
    }

    createOscillator() {
      return new FakeOscillator();
    }

    resume() {
      probe.resumes += 1;
      if (probe.neverResume) return new Promise<void>(() => {});
      this.state = "running";
      return Promise.resolve();
    }

    close() {
      this.state = "closed";
      return Promise.resolve();
    }
  }

  Object.defineProperty(window, "AudioContext", {
    value: FakeAudioContext,
    configurable: true,
    writable: true,
  });
  Object.defineProperty(window, "webkitAudioContext", {
    value: FakeAudioContext,
    configurable: true,
    writable: true,
  });
}

async function readProbe(page: Page): Promise<AudioProbe> {
  return page.evaluate(() => {
    const probe = (window as ProbeWindow).__audioProbe;
    return (
      probe ?? { contexts: 0, resumes: 0, neverResume: false, sounds: [] }
    );
  });
}

async function resetSounds(page: Page) {
  await page.evaluate(() => {
    const probe = (window as ProbeWindow).__audioProbe;
    if (probe) probe.sounds.length = 0;
  });
}

function effectivePeak(sound: SoundRecord): number {
  const envelopePeak = Math.max(
    ...sound.envelope.map((event) => event.value),
  );
  return envelopePeak * (sound.masterGain ?? 1);
}

async function waitForHomeReady(page: Page) {
  await expect(
    page.locator("table.project-table a.project-link").first(),
  ).toHaveAttribute("tabindex", "0");
}

test.describe("UI sounds (desktop only)", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(installFakeAudio);
  });

  test("skips sounds silently until the first click or key press", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await waitForHomeReady(page);

    expect(await readProbe(page)).toEqual({
      contexts: 0,
      resumes: 0,
      neverResume: false,
      sounds: [],
    });

    // Hover before any gesture: no context, no sound.
    await page
      .getByRole("navigation", { name: "Primary" })
      .getByRole("link", { name: "work", exact: true })
      .hover();
    const afterHover = await readProbe(page);
    expect(afterHover.contexts).toBe(0);
    expect(afterHover.sounds).toEqual([]);

    // First click creates/resumes the context; body text stays silent.
    await page.locator("main p").first().click();
    const afterBodyClick = await readProbe(page);
    expect(afterBodyClick.contexts).toBe(1);
    expect(afterBodyClick.resumes).toBe(1);
    expect(afterBodyClick.sounds).toEqual([]);

    // Once unlocked, entering a navbar item plays one soft ~40 ms tick.
    await page
      .getByRole("navigation", { name: "Primary" })
      .getByRole("link", { name: "work", exact: true })
      .hover();
    await expect
      .poll(async () => (await readProbe(page)).sounds.length)
      .toBe(1);
    const probe = await readProbe(page);
    const tick = probe.sounds[0]!;
    expect(tick.wave).toBe("triangle");
    expect(tick.duration).toBeCloseTo(0.04, 5);
    expect(tick.envelope.length).toBeGreaterThan(0);
    expect(tick.masterGain).toBeLessThanOrEqual(0.25);
    expect(effectivePeak(tick)).toBeLessThan(0.1);
  });

  test("first key press unlocks AudioContext and keyboard focus plays hover ticks", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await waitForHomeReady(page);

    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to main content" });
    await expect(skip).toBeFocused();
    const afterFirstKey = await readProbe(page);
    expect(afterFirstKey.contexts).toBe(1);
    expect(afterFirstKey.sounds).toEqual([]);

    // Move focus to a header link while in keyboard modality (WebKit's Tab
    // order skips links by default, so focus it directly after the keypress).
    const brand = page.locator("header a").first();
    await brand.focus();
    await expect(brand).toBeFocused();
    await expect
      .poll(async () => (await readProbe(page)).sounds.length)
      .toBe(1);
    expect((await readProbe(page)).sounds[0]!.wave).toBe("triangle");
    expect((await readProbe(page)).sounds[0]!.duration).toBeCloseTo(0.04, 5);
  });

  test("clicks on project rows, navbar, footer, and Contents play an 80 ms square blip", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await waitForHomeReady(page);

    // Body text click unlocks audio but makes no sound.
    await page.locator("main p").first().click();
    expect((await readProbe(page)).sounds).toEqual([]);

    // Project row click (square blip) and navigation.
    const first = visibleProjects[0]!;
    await page.locator("tr.project-row a.project-link").first().click();
    await expect(page).toHaveURL(`/work/${first.slug}`);
    const afterRow = await readProbe(page);
    const rowClicks = afterRow.sounds.filter((s) => s.wave === "square");
    expect(rowClicks).toHaveLength(1);
    expect(rowClicks[0]!.duration).toBeCloseTo(0.08, 5);
    expect(rowClicks[0]!.masterGain).toBeLessThanOrEqual(0.25);
    expect(effectivePeak(rowClicks[0]!)).toBeLessThan(0.1);

    // Navbar click.
    await page
      .getByRole("navigation", { name: "Primary" })
      .getByRole("link", { name: "about", exact: true })
      .click();
    await expect(page).toHaveURL("/about");
    let clicks = (await readProbe(page)).sounds.filter(
      (s) => s.wave === "square",
    );
    expect(clicks).toHaveLength(2);

    // Contents click (Bio stays on /about).
    await page
      .getByRole("navigation", { name: "About sections" })
      .getByRole("link", { name: "Bio", exact: true })
      .click();
    await expect(page).toHaveURL("/about#bio");
    clicks = (await readProbe(page)).sounds.filter(
      (s) => s.wave === "square",
    );
    expect(clicks).toHaveLength(3);

    // Footer click.
    await page.getByRole("button", { name: "[copy email]" }).click();
    clicks = (await readProbe(page)).sounds.filter(
      (s) => s.wave === "square",
    );
    expect(clicks).toHaveLength(4);
    for (const click of clicks) {
      expect(click.duration).toBeCloseTo(0.08, 5);
      expect(click.wave).toBe("square");
    }
  });

  test("hover tick plays once per item entry and at most once every 50 ms", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await waitForHomeReady(page);
    // Unlock via a non-item click so no tick has played yet.
    await page.locator("main p").first().click();
    await resetSounds(page);

    const result = await page.evaluate(() => {
      const probe = (window as ProbeWindow).__audioProbe!;
      const rows = Array.from(document.querySelectorAll("tr.project-row"));
      const fire = (element: Element) => {
        element.dispatchEvent(
          new PointerEvent("pointerover", {
            bubbles: true,
            cancelable: true,
            pointerType: "mouse",
          }),
        );
      };
      const firstRow = rows[0]!;
      fire(firstRow.querySelector("a.project-link")!);
      fire(firstRow.querySelectorAll("td")[1]!);
      const afterWithin = probe.sounds.length;

      // Entering the next item within 50 ms is throttled.
      fire(rows[1]!.querySelector("a.project-link")!);
      const afterRapid = probe.sounds.length;
      return { afterWithin, afterRapid, count: rows.length };
    });

    expect(result.afterWithin).toBe(1);
    expect(result.afterRapid).toBe(1);

    await page.waitForTimeout(70);
    const afterNewRow = await page.evaluate(() => {
      const probe = (window as ProbeWindow).__audioProbe!;
      const rows = Array.from(document.querySelectorAll("tr.project-row"));
      const fire = (element: Element) => {
        element.dispatchEvent(
          new PointerEvent("pointerover", {
            bubbles: true,
            cancelable: true,
            pointerType: "mouse",
          }),
        );
      };
      fire(document.querySelector("main p")!);
      fire(rows[rows.length - 1]!.querySelector("a.project-link")!);
      return probe.sounds.length;
    });
    expect(afterNewRow).toBe(2);

    // Leaving and re-entering a row after the throttle window ticks again.
    await page.waitForTimeout(70);
    const afterReentry = await page.evaluate(() => {
      const probe = (window as ProbeWindow).__audioProbe!;
      const rows = Array.from(document.querySelectorAll("tr.project-row"));
      const fire = (element: Element) => {
        element.dispatchEvent(
          new PointerEvent("pointerover", {
            bubbles: true,
            cancelable: true,
            pointerType: "mouse",
          }),
        );
      };
      fire(document.querySelector("main p")!);
      fire(rows[0]!.querySelector("a.project-link")!);
      return probe.sounds.length;
    });
    expect(afterReentry).toBe(3);
    const probe = await readProbe(page);
    for (const sound of probe.sounds) {
      expect(sound.wave).toBe("triangle");
      expect(sound.duration).toBeCloseTo(0.04, 5);
    }
  });

  test("arrow and j/k movement plays hover ticks on the newly focused row", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await waitForHomeReady(page);

    const links = page.locator("table.project-table a.project-link");
    await links.first().focus();

    await page.keyboard.press("j");
    await expect(links.nth(1)).toBeFocused();
    await expect
      .poll(async () => (await readProbe(page)).sounds.length)
      .toBe(1);
    const probeAfterJ = await readProbe(page);
    expect(probeAfterJ.contexts).toBe(1);
    expect(probeAfterJ.sounds[0]!.wave).toBe("triangle");
    expect(probeAfterJ.sounds[0]!.duration).toBeCloseTo(0.04, 5);

    await page.waitForTimeout(70);
    await page.keyboard.press("ArrowDown");
    await expect(links.nth(2)).toBeFocused();

    await page.waitForTimeout(70);
    await page.keyboard.press("k");
    await expect(links.nth(1)).toBeFocused();

    await page.waitForTimeout(70);
    await page.keyboard.press("ArrowUp");
    await expect(links.nth(0)).toBeFocused();

    const probe = await readProbe(page);
    expect(probe.sounds).toHaveLength(4);
    for (const sound of probe.sounds) {
      expect(sound.wave).toBe("triangle");
      expect(sound.duration).toBeCloseTo(0.04, 5);
    }
  });

  test("ignores body text and case-study links outside the sound zones", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`/work/${visibleProjects[0]!.slug}`);
    await expect(
      page.locator("table.project-table a.project-link").first(),
    ).toHaveAttribute("tabindex", "0");

    // Unlock via body text click.
    await page.locator("article dl dd").first().click();
    await resetSounds(page);

    const close = page.getByRole("link", { name: "[close]", exact: true });
    await close.hover();
    await close.click();
    await expect(page).toHaveURL("/");

    // Body text on home does not tick or blip either.
    await page.locator("main p").first().click();
    const probe = await readProbe(page);
    expect(probe.sounds).toEqual([]);
  });

  test("sound toggle mutes, persists across reload, and keyboard reactivation plays a blip", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await waitForHomeReady(page);

    const toggleOn = page.getByRole("button", { name: "[sound on]", exact: true });
    await expect(toggleOn).toBeVisible();

    // Turning sound off plays the click blip while still enabled.
    await toggleOn.click();
    const toggleOff = page.getByRole("button", {
      name: "[sound off]",
      exact: true,
    });
    await expect(toggleOff).toBeVisible();
    await expect
      .poll(async () => (await readProbe(page)).sounds.filter((s) => s.wave === "square").length)
      .toBe(1);
    expect(await page.evaluate(() => localStorage.getItem("portfolio-sound"))).toBe(
      "off",
    );

    // Muted: no hover tick or click blip.
    await resetSounds(page);
    await page
      .getByRole("navigation", { name: "Primary" })
      .getByRole("link", { name: "work", exact: true })
      .hover();
    await page.getByRole("button", { name: "[copy email]" }).click();
    await page.waitForTimeout(80);
    expect((await readProbe(page)).sounds).toEqual([]);

    // Persists muted after reload; no AudioContext on load.
    await page.reload();
    await waitForHomeReady(page);
    const reloadedToggle = page.getByRole("button", {
      name: "[sound off]",
      exact: true,
    });
    await expect(reloadedToggle).toBeVisible();
    expect((await readProbe(page)).contexts).toBe(0);
    expect((await readProbe(page)).sounds).toEqual([]);

    // Keyboard activation turns sound back on and plays a click blip.
    await reloadedToggle.focus();
    await page.keyboard.press("Enter");
    await expect(
      page.getByRole("button", { name: "[sound on]", exact: true }),
    ).toBeVisible();
    const probe = await readProbe(page);
    expect(probe.contexts).toBe(1);
    const clicks = probe.sounds.filter((sound) => sound.wave === "square");
    expect(clicks).toHaveLength(1);
    expect(clicks[0]!.duration).toBeCloseTo(0.08, 5);
    expect(await page.evaluate(() => localStorage.getItem("portfolio-sound"))).toBe(
      "on",
    );

    // Sounds work again after re-enabling.
    await resetSounds(page);
    await page.waitForTimeout(70);
    await page
      .getByRole("navigation", { name: "Primary" })
      .getByRole("link", { name: "about", exact: true })
      .hover();
    await expect
      .poll(async () => (await readProbe(page)).sounds.length)
      .toBe(1);
  });

  test("toggle is hidden and sounds stay off on mobile and short viewports", async ({
    page,
  }) => {
    for (const viewport of [
      { width: 375, height: 812 },
      { width: 1280, height: 500 },
    ]) {
      await page.setViewportSize(viewport);
      await page.goto("/");
      await expect(page.locator(".desktop-sound-toggle")).toBeHidden();

      await page.locator("main p").first().click();
      await page.keyboard.press("Tab");
      await page
        .getByRole("navigation", { name: "Primary" })
        .getByRole("link", { name: "work", exact: true })
        .hover();

      const probe = await readProbe(page);
      expect(probe.contexts).toBe(0);
      expect(probe.sounds).toEqual([]);
    }
  });

  test("navigation is not blocked while audio resume is still pending", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await waitForHomeReady(page);

    await page.evaluate(() => {
      const probe = (window as ProbeWindow).__audioProbe;
      if (probe) probe.neverResume = true;
    });

    const first = visibleProjects[0]!;
    await page.locator("tr.project-row a.project-link").first().click();
    await expect(page).toHaveURL(`/work/${first.slug}`);

    const probe = await readProbe(page);
    expect(probe.resumes).toBeGreaterThanOrEqual(1);
    const clicks = probe.sounds.filter((sound) => sound.wave === "square");
    expect(clicks).toHaveLength(1);
  });
});
