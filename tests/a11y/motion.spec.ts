import { expect, test } from "@playwright/test";

test.describe("reduced motion", () => {
  test("disables hover movement and blinking while keeping state fills instant", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    const firstRow = page.locator("tr.project-row").first();
    const firstLink = firstRow.locator("a.project-link");
    await expect.poll(() => firstLink.getAttribute("tabindex")).toBe("0");

    // Non-hovered row has no fill transform/transition under reduced motion.
    const idle = await firstRow.evaluate((row) => {
      const link = row.querySelector("a.project-link")!;
      const before = getComputedStyle(link, "::before");
      const cursor = document.querySelector(".terminal-cursor");
      const slot = document.querySelector(".slot-primary")!;
      return {
        beforeTransform: before.transform,
        beforeTransition: before.transitionDuration,
        cursorAnimation: cursor ? getComputedStyle(cursor).animationName : "none",
        slotTransition: getComputedStyle(slot).transitionDuration,
        cloneDisplay: getComputedStyle(
          document.querySelector(".slot-clone")!,
        ).display,
      };
    });

    expect(idle.beforeTransform).toBe("matrix(1, 0, 0, 0, 0, 0)");
    expect(idle.beforeTransition).toBe("0s");
    expect(idle.cursorAnimation).toBe("none");
    expect(idle.slotTransition).toBe("0s");
    expect(idle.cloneDisplay).toBe("none");

    // Hover still shows the fill instantly, without animating.
    await firstRow.hover();
    const hovered = await firstRow.evaluate((row) => {
      const link = row.querySelector("a.project-link")!;
      const before = getComputedStyle(link, "::before");
      return {
        transform: before.transform,
        transition: before.transitionDuration,
        color: getComputedStyle(row.querySelector("td")!).color,
      };
    });

    expect(hovered.transform).toBe("matrix(1, 0, 0, 1, 0, 0)");
    expect(hovered.transition).toBe("0s");
    expect(hovered.color).toBe("rgb(13, 14, 16)");
  });
});
