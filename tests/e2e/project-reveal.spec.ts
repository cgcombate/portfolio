import { expect, test, type Page } from "@playwright/test";
import { portfolio } from "../../src/data/portfolio";
import { isProjectVisible } from "../../src/lib/content";

const visibleProjects = portfolio.projects.filter(isProjectVisible);

async function navigateHomeClientSide(page: Page) {
  await page.goto("/");
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("link", { name: "about", exact: true })
    .click();
  await expect(page).toHaveURL("/about");
  await page.locator('header a[href="/"]').click();
  await expect(page).toHaveURL("/");
  await expect(page.locator("table.project-table")).toHaveAttribute(
    "data-reveal",
    "true",
  );
}

async function rowAnimationInfo(page: Page) {
  return page.locator("tr.project-row").evaluateAll((rows) =>
    rows.map((row) => {
      const style = getComputedStyle(row);
      const animations = row.getAnimations();
      return {
        animationName: style.animationName,
        duration: style.animationDuration,
        delay: style.animationDelay,
        opacity: style.opacity,
        animations: animations.map((animation) => {
          const effect = animation.effect;
          if (!(effect instanceof KeyframeEffect)) return null;
          return {
            timing: effect.getTiming(),
            keyframes: effect.getKeyframes().map((frame) => ({
              offset: frame.offset,
              opacity: frame.opacity,
              transform: frame.transform,
            })),
          };
        }),
      };
    }),
  );
}

function toMilliseconds(value: string): number {
  const numeric = Number.parseFloat(value);
  return value.trim().endsWith("ms") ? numeric : numeric * 1000;
}

test.describe("home project row reveal", () => {
  test("does not animate on initial load", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 2, name: "Work" })).toBeAttached();
    await expect(page.locator("table.project-table")).not.toHaveAttribute(
      "data-reveal",
      "true",
    );

    const rows = await rowAnimationInfo(page);
    expect(rows.length).toBeGreaterThan(1);
    for (const row of rows) {
      expect(row.animationName).toBe("none");
      expect(row.animations).toHaveLength(0);
      expect(row.opacity).toBe("1");
    }
  });

  test("reveals rows one after another in under 300 ms on client navigation home", async ({
    page,
  }) => {
    await navigateHomeClientSide(page);

    const rows = await rowAnimationInfo(page);
    expect(rows.length).toBe(visibleProjects.length);

    let previousDelay = -1;
    let totalDuration = 0;
    for (const row of rows) {
      expect(row.animationName).toBe("project-row-reveal");
      const duration = toMilliseconds(row.duration);
      const delay = toMilliseconds(row.delay);
      expect(duration).toBeGreaterThan(0);
      expect(delay).toBeGreaterThan(previousDelay);
      previousDelay = delay;
      totalDuration = Math.max(totalDuration, duration + delay);

      expect(row.animations.length).toBe(1);
      const animation = row.animations[0];
      expect(animation).not.toBeNull();
      const keyframes = animation!.keyframes;
      expect(keyframes).toHaveLength(2);
      expect(keyframes[0]!.offset).toBe(0);
      expect(Number(keyframes[0]!.opacity)).toBe(0);
      expect(keyframes[1]!.offset).toBe(1);
      expect(Number(keyframes[1]!.opacity)).toBe(1);
      for (const frame of keyframes) {
        expect(frame.transform).toBeUndefined();
      }
    }

    expect(totalDuration).toBeLessThan(300);

    // Every row finishes fully visible, and the table remains visible afterwards.
    await expect
      .poll(async () =>
        (await rowAnimationInfo(page)).every((row) => row.opacity === "1"),
      )
      .toBe(true);
    await expect(page.locator("table.project-table")).toBeVisible();
  });

  test("reveals rows when returning home from a case study", async ({ page }) => {
    const first = visibleProjects[0]!;
    await page.goto("/");
    await page.getByRole("link", { name: first.title }).click();
    await expect(page).toHaveURL(`/work/${first.slug}`);

    const close = page.getByRole("link", { name: "[close]", exact: true });
    await expect(close).toBeVisible();
    await close.click();
    await expect(page).toHaveURL("/");
    await expect(page.locator("table.project-table")).toHaveAttribute(
      "data-reveal",
      "true",
    );
    const rows = await rowAnimationInfo(page);
    expect(rows.length).toBe(visibleProjects.length);
    for (const row of rows) {
      expect(row.animationName).toBe("project-row-reveal");
    }
  });

  test("skips the row reveal under prefers-reduced-motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await navigateHomeClientSide(page);

    const rows = await rowAnimationInfo(page);
    expect(rows.length).toBe(visibleProjects.length);
    for (const row of rows) {
      expect(row.animationName).toBe("none");
      expect(row.animations).toHaveLength(0);
      expect(row.opacity).toBe("1");
    }
  });
});
